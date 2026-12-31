from pydantic import BaseModel
from typing import Optional, List


class CreateSessionRequest(BaseModel):

    title: Optional[str] = "New Conversation"


class SessionResponse(BaseModel):

    id: str
    title: str


class MessageRequest(BaseModel):

    content: str
    language: Optional[str] = None


class MessageResponse(BaseModel):

    message_id: int
    assistant_message_id:int
    answer: str
    sources: List[str] = []


    