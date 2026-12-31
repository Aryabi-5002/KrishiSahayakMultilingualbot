from pydantic import BaseModel
from typing import Optional

class FeedbackRequest(BaseModel):
    assistant_message_id: int
    rating: int | None = None
    issue_type: str | None = None
    flagged: bool = False
    comment: str | None = None