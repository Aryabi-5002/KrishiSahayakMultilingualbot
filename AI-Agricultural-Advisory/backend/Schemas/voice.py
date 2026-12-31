from pydantic import BaseModel

from pydantic import BaseModel

class VoiceQueryResponse(BaseModel):

    message_id: int

    assistant_message_id: int

    transcript: str

    answer: str

    language: str

    sources: list[str]

    audio_base64: str

    