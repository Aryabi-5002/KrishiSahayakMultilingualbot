
import asyncio
import os
import time
import pandas as pd
import json
from Services.rag_services import generate_advisory
from Services.Text_Preprocessing import preprocess_text


INPUT_FILE = "D:/Infosys_Springboard/AI-Driven-Smart-Farming-Assistant-with-Multilingual-Agricultural-Guidance-and-Farmer-Supp-AUG-2026/AI-Agricultural-Advisory/backend/DataSet/Evaluation_data.csv"
OUTPUT_FILE = "D:/Infosys_Springboard/AI-Driven-Smart-Farming-Assistant-with-Multilingual-Agricultural-Guidance-and-Farmer-Supp-AUG-2026/AI-Agricultural-Advisory/backend/DataSet/Evaluation_data.csv"

QUESTION_COLUMN = "original_prompt"
ANSWER_COLUMN = "generated_answer"
START_ROW = 76
END_ROW = 100


async def get_rag_answer(question):
    
    english_query = preprocess_text(question)

    answer, sources, context = await generate_advisory(
        query=english_query,
        language="en-IN",
        user_context=""
    )

    return answer,context


def run_evaluation():

    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)

    # Load dataset
    df = pd.read_csv(
        INPUT_FILE,
        encoding="utf-8-sig",
    )

    if QUESTION_COLUMN not in df.columns:
        raise ValueError(f"Missing column: {QUESTION_COLUMN}")

    # Create output columns if they don't exist
    if ANSWER_COLUMN not in df.columns:
        df[ANSWER_COLUMN] = ""

    if "retrieved_contexts" not in df.columns:
        df["retrieved_contexts"] = ""

    if "latency" not in df.columns:
        df["latency"] = None

    total = len(df)

    print(" KRISHI SAHAYAK RAG EVALUATION")
    
    print(f"Total questions: {total}")

    successful = 0
    failed = 0

    # Process questions one by one
    for index in range(START_ROW, min(END_ROW, len(df))):

        row = df.iloc[index]
        question = row[QUESTION_COLUMN]

        print(f"\n[{index + 1}/{total}]")
        print("Question:", question)

        try:
            start_time = time.time()

            # Generate answer and retrieve context
            answer, context = asyncio.run(
                get_rag_answer(question)
            )

            latency = round(time.time() - start_time, 2)

            # Handle dictionary responses
            if isinstance(answer, dict):
                answer = answer.get(
                    "answer",
                    answer.get("response", str(answer))
                )

            # Store generated answer
            df.at[index, ANSWER_COLUMN] = str(answer)

            # Store retrieved context for RAGAS
            df.at[index, "retrieved_contexts"] = (
                json.dumps(context, ensure_ascii=False)
                if isinstance(context, (list, dict))
                else str(context)
            )

            # Store latency
            df.at[index, "latency"] = latency

            successful += 1

            print("Generated Answer:", answer)
            print("Latency:", latency, "seconds")

        except Exception as e:

            failed += 1

            print("ERROR:", str(e))

            df.at[index, ANSWER_COLUMN] = ""
            df.at[index, "retrieved_contexts"] = ""
            df.at[index, "latency"] = None

        # Save checkpoint after EVERY question
        try:
            df.to_csv(
                OUTPUT_FILE,
                index=False,
                encoding="utf-8-sig"
            )

            print("Checkpoint saved.")

        except PermissionError:

            backup_file = OUTPUT_FILE.replace(
                ".csv",
                "_backup.csv"
            )

            df.to_csv(
                backup_file,
                index=False,
                encoding="utf-8-sig"
            )

            print(
                "Original CSV locked. Backup saved:",
                backup_file
            )

    print("\n===================================")
    print(" EVALUATION COMPLETED")
    print("===================================")
    print("Total questions:", total)
    print("Successfully processed:", successful)
    print("Failed:", failed)
    print("Output:", OUTPUT_FILE)
if __name__ == "__main__":
    run_evaluation()
