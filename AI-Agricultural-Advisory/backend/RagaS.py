
import os
import json
import time
import asyncio
import pandas as pd

from pathlib import Path
from dotenv import load_dotenv
from groq import Groq

from pydantic import BaseModel
from deepeval.models import DeepEvalBaseLLM

from deepeval.test_case import LLMTestCase
from deepeval.metrics import (
    FaithfulnessMetric,
    AnswerRelevancyMetric,
    ContextualPrecisionMetric,
    ContextualRecallMetric
)


BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")

GROQ_API_KEY = os.getenv("GROQ_KEY")
GROQ_MODEL = "openai/gpt-oss-20b"

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY not found in .env")


INPUT_FILE = BASE_DIR / "backend"/"DataSet" / "Evaluation_data.csv"

OUTPUT_DIR = BASE_DIR / "backend"/"DataSet" / "DeepEval_Results"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

OUTPUT_FILE = OUTPUT_DIR / "deepeval_scores.csv"

CHECKPOINT_FILE = OUTPUT_DIR / "deepeval_checkpoint.csv"

EVALUATION_LIMIT = 100
START = 75

DELAY_SECONDS = 2

class GroqEvaluator(DeepEvalBaseLLM):

    def __init__(self, model_name, api_key):
        self.model_name = model_name

        self.client = Groq(api_key=api_key)

    def load_model(self):
        return self.client

    def get_model_name(self):
        return self.model_name

    def generate(self, prompt: str, schema=None):

        response = self.client.chat.completions.create(
            model=self.model_name,
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0
        )

        result = response.choices[0].message.content

        if schema is not None:

            try:
                if hasattr(schema, "model_validate_json"):
                    return schema.model_validate_json(result)

                return schema.parse_raw(result)

            except Exception as error:
                raise ValueError(
                    f"Could not parse evaluator response: {error}"
                )

        return result

    async def a_generate(self, prompt: str, schema=None):

        return await asyncio.to_thread(
            self.generate,
            prompt,
            schema
        )


evaluator = GroqEvaluator(
    model_name=GROQ_MODEL,
    api_key=GROQ_API_KEY
)



metrics = {

    "faithfulness": FaithfulnessMetric(
        threshold=0.7,
        model=evaluator,
        include_reason=True
    ),

    "answer_relevancy": AnswerRelevancyMetric(
        threshold=0.7,
        model=evaluator,
        include_reason=True
    ),

    "contextual_precision": ContextualPrecisionMetric(
        threshold=0.7,
        model=evaluator,
        include_reason=True
    ),

    "contextual_recall": ContextualRecallMetric(
        threshold=0.7,
        model=evaluator,
        include_reason=True
    )
}

def get_column(df, possible_names):

    for name in possible_names:

        if name in df.columns:
            return name

    raise ValueError(
        f"Missing column. Expected one of: {possible_names}"
    )

def parse_contexts(value):

    if isinstance(value, list):
        return [str(x) for x in value if x]

    if pd.isna(value):
        return []

    if isinstance(value, str):

        try:
            parsed = json.loads(value)

            if isinstance(parsed, list):
                return [str(x) for x in parsed if x]

            if isinstance(parsed, str):
                return [parsed] if parsed.strip() else []

        except json.JSONDecodeError:
            pass

        return [value] if value.strip() else []

    return []

def load_dataset():

    if not INPUT_FILE.exists():

        raise FileNotFoundError(
            f"Evaluation CSV not found: {INPUT_FILE}\n"
            "Update INPUT_FILE to your existing RAG output CSV."
        )

    try:
        df = pd.read_csv(INPUT_FILE, encoding="utf-8-sig")

    except UnicodeDecodeError:
        df = pd.read_csv(INPUT_FILE, encoding="cp1252")

    question_col = get_column(
        df,
        ["original_prompt", "Question"]
    )

    reference_col = get_column(
        df,
        ["original_completion", "ground_truth", "expected_answer"]
    )

    answer_col = get_column(
        df,
        ["generated_answer", "answer", "actual_output"]
    )

    context_col = get_column(
        df,
        ["retrieved_contexts", "contexts", "retrieved_context"]
    )

    records = []

    for _, row in df.iterrows():

        question = row[question_col]
        reference = row[reference_col]
        answer = row[answer_col]

        contexts = parse_contexts(row[context_col])

        if (
            pd.isna(question)
            or pd.isna(reference)
            or pd.isna(answer)
            or not contexts
        ):
            continue

        records.append({
            "question": str(question),
            "reference_answer": str(reference),
            "generated_answer": str(answer),
            "retrieved_contexts": contexts,
            "latency": row.get("latency", None)
        })

    return records


def evaluate_dataset():

    records = load_dataset()

    records = records[START:EVALUATION_LIMIT]

   

    print(f"Total questions: {len(records)}")

    if not records:
        print("No valid evaluation records found.")
        return

    # Resume from checkpoint if available.
    if CHECKPOINT_FILE.exists():

        results_df = pd.read_csv(CHECKPOINT_FILE)

        completed = set(
            results_df["question_id"].astype(int)
        )

        results = results_df.to_dict("records")

    else:

        completed = set()
        results = []

    for index, record in enumerate(records):

        question_id = index + 1

        if question_id in completed:
            print(f"\nSkipping completed question {question_id}")
            continue

        print("\n------------------------------------")
        print(f"Evaluating question {question_id}/{len(records)}")

        print("Question:", record["question"][:100])

        test_case = LLMTestCase(

            input=record["question"],

            actual_output=record["generated_answer"],

            expected_output=record["reference_answer"],

            retrieval_context=record["retrieved_contexts"]
        )

        result = {
            "question_id": question_id,
            "question": record["question"],
            "reference_answer": record["reference_answer"],
            "generated_answer": record["generated_answer"],
            "retrieved_contexts": json.dumps(
                record["retrieved_contexts"],
                ensure_ascii=False
            ),
            "latency": record["latency"]
        }

        # Evaluate each metric independently.
        for metric_name, metric in metrics.items():

            try:

                metric.measure(test_case)

                score = metric.score
                reason = metric.reason

                result[f"{metric_name}_score"] = score
                result[f"{metric_name}_reason"] = reason

                print(
                    f"{metric_name}: {score:.4f}"
                    if score is not None
                    else f"{metric_name}: No score"
                )

            except Exception as error:

                result[f"{metric_name}_score"] = None
                result[f"{metric_name}_reason"] = str(error)

                print(f"{metric_name} FAILED: {error}")

            # Small delay to reduce API request pressure.
            time.sleep(DELAY_SECONDS)

        results.append(result)

        # Save after every question.
        pd.DataFrame(results).to_csv(
            CHECKPOINT_FILE,
            index=False,
            encoding="utf-8-sig"
        )

    # Final results.
    final_df = pd.DataFrame(results)

    final_df.to_csv(
        OUTPUT_FILE,
        index=False,
        encoding="utf-8-sig"
    )

    metric_columns = [
        "faithfulness_score",
        "answer_relevancy_score",
        "contextual_precision_score",
        "contextual_recall_score"
    ]

    for column in metric_columns:

        if column in final_df.columns:

            scores = pd.to_numeric(
                final_df[column],
                errors="coerce"
            )

            print(
                f"{column}: {scores.mean():.4f}"
                if scores.notna().any()
                else f"{column}: No valid evaluations"
            )

    print("\nTotal questions:", len(final_df))

    print("Results saved at:")
    print(OUTPUT_FILE)


if __name__ == "__main__":

    evaluate_dataset()