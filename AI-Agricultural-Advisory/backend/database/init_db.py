from database.postgre import Base, engine

from models.user import User
from models.chat import Chat
from models.message import Message
from models.advisory import Advisory
from models.feedback import Feedback
from models.session import Session
from models.verification_otp import VerificationOTP


Base.metadata.create_all(bind=engine)

print("Database tables created successfully.")