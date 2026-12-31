from langchain_pinecone import PineconeVectorStore

from dotenv import load_dotenv
load_dotenv()
import os

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
from langchain_text_splitters import RecursiveCharacterTextSplitter

print("API key loaded:", PINECONE_API_KEY is not None)
from langchain_huggingface import HuggingFaceEmbeddings

model = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

vectorstore = PineconeVectorStore(
    index_name="agriculture-advisory0",
    embedding=model,
    pinecone_api_key=PINECONE_API_KEY
)
print("Vector store connected")

text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=150
)

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    MONGO_URI: str
    DB_NAME: str

    JWT_SECRET: str
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRATION_MINUTES: int = 1440

    GROQ_API_KEY: str | None = None
    PINECONE_API_KEY: str | None = None
    SARVAM_API_KEY: str | None = None

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
import os

from twilio.rest import Client
from twilio.base.exceptions import TwilioRestException


TWILIO_API_KEY = os.getenv("TWILIO_API_KEY")
TWILIO_API_SECRET = os.getenv("TWILIO_API_SECRET")
TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_VERIFY_SERVICE_SID = os.getenv("TWILIO_VERIFY_SERVICE_SID")

client = Client(
    TWILIO_API_KEY,
    TWILIO_API_SECRET,
    TWILIO_ACCOUNT_SID
)

verify_service = client.verify.v2.services(
    TWILIO_VERIFY_SERVICE_SID
)