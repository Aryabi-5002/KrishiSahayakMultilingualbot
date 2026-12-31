from pathlib import Path
from Text_Preprocessing import preprocess_text
import os
import sys
BACKEND_DIR = os.path.dirname(
    os.path.dirname(os.path.abspath(__file__))
)

if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

BASE_DIR = Path(__file__).resolve().parent
DATA_FOLDER = Path("D:/Infosys_Springboard/AI-Driven-Smart-Farming-Assistant-with-Multilingual-Agricultural-Guidance-and-Farmer-Supp-AUG-2026/AI-Agricultural-Advisory/backend/DataSet")

from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import PyPDFLoader

from Configuration import vectorstore, text_splitter, model
def feed_pinecone(crop):
    pdf_files = list(DATA_FOLDER.rglob("*.pdf"))

    print("Number of PDF files:", len(pdf_files))


    documents = []

    for pdf_file in pdf_files:
        loader = PyPDFLoader(str(pdf_file))
        docs = loader.load()

        for doc in docs:
            doc.metadata["crop"] = crop
            doc.metadata["topic"] = pdf_file.parent.name
            doc.metadata["source_file"] = pdf_file.name

        documents.extend(docs)


    processed_docs = []

    for doc in documents:
        doc.page_content = preprocess_text(doc.page_content)
        processed_docs.append(doc)

    chunks = text_splitter.split_documents(processed_docs)
    vectorstore.add_documents(chunks)
    print("chunks uploaded successfully")

if __name__ =="__main__":
    crop=input("name your crop: ")
    feed_pinecone(crop)


