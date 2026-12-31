
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.postgre import get_db
from dependencies import get_current_user

from models.user import User
from models.message import Message
from models.feedback import Feedback

from Schemas.feedback import FeedbackRequest


router = APIRouter(
    prefix="/api/v1/feedback",
    tags=["Feedback"]
)


@router.get("/message/{assistant_message_id}")
def get_message_feedback(
    assistant_message_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    feedback = (
        db.query(Feedback)
        .filter(
            Feedback.assistant_message_id == assistant_message_id,
            Feedback.user_id == user.id
        )
        .first()
    )

    # No feedback submitted yet
    if not feedback:
        return {
            "feedback_given": False,
            "rating": None,
            "flagged": False,
            "issue_type": None,
            "comment": None
        }

    return {
        "feedback_given": True,
        "rating": feedback.rating,
        "flagged": feedback.flagged,
        "issue_type": feedback.issue_type,
        "comment": feedback.comment
    }



@router.post("/submit")
def submit_feedback(
    request: FeedbackRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Verify assistant message belongs to current user
    assistant_message = (
        db.query(Message)
        .filter(
            Message.id == request.assistant_message_id,
            Message.user_id == user.id,
            Message.role == "assistant"
        )
        .first()
    )

    if not assistant_message:
        raise HTTPException(
            status_code=404,
            detail="Assistant message not found"
        )

    existing_feedback = (
        db.query(Feedback)
        .filter(
            Feedback.user_id == user.id,
            Feedback.assistant_message_id ==
            request.assistant_message_id
        )
        .first()
    )

    if existing_feedback:
        raise HTTPException(
            status_code=409,
            detail="Feedback already submitted for this message"
        )

    feedback = Feedback(
        user_id=user.id,
        assistant_message_id=assistant_message.id,
        rating=request.rating,
        issue_type=request.issue_type,
        flagged=request.flagged,
        comment=request.comment
    )

    db.add(feedback)
    db.commit()
    db.refresh(feedback)

    return {
        "message": "Feedback submitted",
        "feedback_id": feedback.id
    }


@router.post("/flag")
def flag_advisory(
    request: FeedbackRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Verify assistant message belongs to current user
    assistant_message = (
        db.query(Message)
        .filter(
            Message.id == request.assistant_message_id,
            Message.user_id == user.id,
            Message.role == "assistant"
        )
        .first()
    )

    if not assistant_message:
        raise HTTPException(
            status_code=404,
            detail="Assistant message not found"
        )


    existing_feedback = (
        db.query(Feedback)
        .filter(
            Feedback.user_id == user.id,
            Feedback.assistant_message_id ==
            request.assistant_message_id
        )
        .first()
    )

    if existing_feedback:
        raise HTTPException(
            status_code=409,
            detail="Feedback already submitted for this message"
        )

    feedback = Feedback(
        user_id=user.id,
        assistant_message_id=assistant_message.id,
        rating=request.rating,
        issue_type=request.issue_type,
        flagged=True,
        comment=request.comment
    )

    db.add(feedback)
    db.commit()
    db.refresh(feedback)

    return {
        "message": "Feedback submitted",
        "feedback_id": feedback.id
    }
