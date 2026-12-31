from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session
import base64

from database.postgre import get_db

from models.user import User
from models.chat import Chat
from models.message import Message
from models.advisory import Advisory

from dependencies import get_current_user

from Schemas.voice import VoiceQueryResponse

from Services.sarvam_service import (
    transcribe_audio,
    translate_to_english,
    translate_from_english,
    synthesize_speech,
)

from Services.rag_services import generate_advisory
from Services.chat_history import generate_chat_history


router = APIRouter(
    prefix="/api/v1/voice",
    tags=["Voice"]
)


@router.post(
    "/sessions/{session_id}",
    response_model=VoiceQueryResponse
)
async def voice_query(
    session_id: int,
    audio: UploadFile = File(...),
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


    audio_bytes = await audio.read()

    if not audio_bytes:
        raise HTTPException(
            status_code=400,
            detail="Empty audio file"
        )

    try:

        transcript, detected_language = (
            await transcribe_audio(
                audio_bytes
            )
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"Speech recognition failed: {str(e)}"
        )

    if not transcript.strip():

        raise HTTPException(
            status_code=400,
            detail="Could not detect any speech in the audio"
        )


    try:

        english_query = await translate_to_english(
            text=transcript,
            source_language=detected_language
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"Query translation failed: {str(e)}"
        )


    user_message = Message(
        user_id=user.id,
        chat_id=session.id,
        role="user",
        content=transcript,
        language=detected_language
    )

    db.add(user_message)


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
        "conversation": generate_chat_history(messages)
    }

    try:

        english_answer, sources,context = await generate_advisory(
            query=english_query,
            language="en-IN",
            user_context=user_context
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"Advisory generation failed: {str(e)}"
        )


    try:

        translated_answer = (
            await translate_from_english(
                text=english_answer,
                target_language=detected_language
            )
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"Answer translation failed: {str(e)}"
        )

    try:

        audio_bytes_response = (
            await synthesize_speech(
                text=translated_answer,
                language=detected_language
            )
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"Text-to-speech failed: {str(e)}"
        )

    assistant_message = Message(
        user_id=user.id,
        chat_id=session.id,
        role="assistant",
        content=translated_answer,
        language=detected_language,
        sources=sources
    )

    db.add(assistant_message)

    advisory = Advisory(
        user_id=user.id,
        chat_id=session.id,
        query=english_query,
        answer=english_answer,
        language=detected_language,
        sources=sources
    )

    db.add(advisory)

    db.flush()

    audio_base64 = base64.b64encode(
        audio_bytes_response
    ).decode("utf-8")


    db.commit()

    return {
        "message_id": user_message.id,
        "assistant_message_id": assistant_message.id,
        "transcript": transcript,
        "answer": translated_answer,
        "language": detected_language,
        "sources": sources,
        "audio_base64": audio_base64,
    
    }