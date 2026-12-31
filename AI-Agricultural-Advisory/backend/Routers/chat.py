
from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from database.postgre import get_db

from models.user import User
from models.chat import Chat
from models.message import Message
from models.advisory import Advisory

from dependencies import get_current_user

from Schemas.chat import (
    CreateSessionRequest,
    MessageRequest,
    MessageResponse
)
from Services.sarvam_service import (
    detect_language,
    translate_to_english,
    translate_from_english
)

from Services.rag_services import generate_advisory
from Services.chat_history import generate_chat_history

router = APIRouter(
    prefix="/api/v1/chat",
    tags=["Chat"]
)


@router.post("/sessions")
def create_session(
    request: CreateSessionRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    chat = Chat(
        user_id=user.id,
        title=request.title
    )

    db.add(chat)
    db.commit()
    db.refresh(chat)

    return {
        "id": chat.id,
        "title": chat.title
    }


@router.get("/sessions")
def get_sessions(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    sessions = (
        db.query(Chat)
        .filter(
            Chat.user_id == user.id
        )
        .order_by(
            Chat.created_at.desc()
        )
        .all()
    )

    return [
        {
            "id": session.id,
            "title": session.title or "Conversation"
        }
        for session in sessions
    ]


@router.post(
    "/sessions/{session_id}/messages",
    response_model=MessageResponse
)
async def send_message(
    session_id: int,
    request: MessageRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):


    session = (
        db.query(Chat)
        .filter(
            Chat.id == session_id,
            Chat.user_id == user.id
        )
        .first()
    )

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Session not found"
        )


    detected_language = await detect_language(
        request.content
    )



    english_query = await translate_to_english(
        text=request.content,
        source_language=detected_language
    )



    user_message = Message(
        user_id=user.id,
        chat_id=session.id,
        role="user",

        # Store original-language user query
        content=request.content,

        language=detected_language
    )

    db.add(user_message)
    db.commit()
    db.refresh(user_message)


    messages = (
        db.query(
            Advisory.query,
            Advisory.answer
        )
        .filter(
            Advisory.chat_id == session.id,
            Advisory.user_id == user.id
        )
        .order_by(
            Advisory.created_at.desc()
        )
        .limit(5)
        .all()
    )

    messages.reverse()



    user_context = {
        "user_id": user.id,
        "name": user.name,
        "preferred_language": user.preferred_language,
        "state": user.state,
        "district": user.district,

        # Advisory records are stored in English
        "conversation": generate_chat_history(messages)
    }




    english_answer, sources, context = await generate_advisory(
        query=english_query,
        language="en-IN",
        user_context=user_context
    )


    
    answer = await translate_from_english(
        text=english_answer,
        target_language=detected_language
    )


    
    assistant_message = Message(
        user_id=user.id,
        chat_id=session.id,
        role="assistant",

        # Store translated answer for chat display
        content=answer,

        language=detected_language,
        sources=sources
    )

    db.add(assistant_message)

    db.commit()
    db.refresh(assistant_message)


    advisory = Advisory(
        user_id=user.id,
        chat_id=session.id,
        query=english_query,
        answer=english_answer,

        language=detected_language,

        sources=sources
    )

    db.add(advisory)
    db.commit()


    return {
    
        "message_id": user_message.id,
        "assistant_message_id": assistant_message.id,
        "answer": answer,
        "sources": sources
    }
@router.delete("/sessions/{session_id}")
def delete_chat(
    session_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    session = (
        db.query(Chat)
        .filter(
            Chat.id == session_id,
            Chat.user_id == user.id
        )
        .first()
    )

    if not session:

        raise HTTPException(
            status_code=404,
            detail="Chat session not found"
        )

    db.query(Message).filter(
        Message.chat_id == session_id,
        Message.user_id == user.id
    ).delete(
        synchronize_session=False
    )


    db.query(Advisory).filter(
        Advisory.chat_id == session_id,
        Advisory.user_id == user.id
    ).delete(
        synchronize_session=False
    )

    db.delete(session)

    db.commit()

    return {
        "message": "Chat deleted successfully",
        "session_id": session_id
    }


@router.get("/sessions/{session_id}/advisories")
def get_session_advisories(
    session_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    session = (
        db.query(Chat)
        .filter(
            Chat.id == session_id,
            Chat.user_id == user.id
        )
        .first()
    )

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Chat session not found"
        )

   
    messages = (
        db.query(Message)
        .filter(
            Message.chat_id == session_id,
            Message.user_id == user.id
        )
        .order_by(
            Message.created_at.asc()
        )
        .all()
    )

    return [
        {
            "id": message.id,
            "role": message.role,
            "content": message.content,
            "language": message.language,
            "sources": message.sources,
            "created_at": message.created_at
        }
        for message in messages
    ]



