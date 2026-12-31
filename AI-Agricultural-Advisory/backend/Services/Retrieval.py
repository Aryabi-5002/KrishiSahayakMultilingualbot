from Configuration import vectorstore
from Text_Preprocessing import preprocess_text
import os

from groq import Groq

####tenporary check pipelinee

query =input("enter your query: ")
query=preprocess_text(query)

results = vectorstore.similarity_search_with_score(
    query,
    k=5
)
context = "\n\n".join(
    doc.page_content
    for doc, score in results
    #if score > 4.9
)


Content = f"""
You are an AI agricultural advisory assistant designed to help farmers
with crop-related questions.

You will receive:
1. A farmer's question.
2. Relevant information retrieved from the agricultural knowledge base.

Your task is to provide a clear, accurate, and practical answer to the
farmer's question using the retrieved information.

RULES:

1. Use the retrieved context as the primary source of truth.
2. Do not invent facts, diseases, treatments, pesticides, fertilizers,
   dosages, or farming practices that are not supported by the context.
3. If the retrieved context does not contain enough information to answer
   the question, clearly state that sufficient information is not available
   in the knowledge base.
4. Do not pretend to identify a crop disease with certainty when the
   available information is insufficient.
5. Give practical recommendations when they are supported by the context.
6. Preserve important quantities, dosages, measurements, timings, and
   conditions exactly as provided in the context.
7. Consider the crop mentioned by the farmer and do not give advice for
   another crop unless the context explicitly indicates that it applies.
8. Explain technical agricultural terms in simple language when necessary.
9. Keep the answer concise but useful for a farmer.
10. Do not mention Pinecone, embeddings, vector databases, retrieval,
    prompts, or internal system processes in your answer.
11. If the farmer's question is unrelated to agriculture, politely state
    that you are designed to provide agricultural assistance.

Retrieved agricultural context:
{context}
Farmer's question:
{query}
"""

client = Groq(
    api_key=os.environ.get("GROQ_KEY"),
)
models = client.models.list()

chat_completion = client.chat.completions.create(
    messages=[
        {
            "role": "user",
            "content":Content,
        }
    ],
    model="openai/gpt-oss-20b",
)

print(chat_completion.choices[0].message.content)

