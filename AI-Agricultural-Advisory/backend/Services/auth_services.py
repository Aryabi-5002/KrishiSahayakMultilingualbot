from datetime import datetime, timedelta, timezone

import jwt

from Configuration import settings


def create_access_token(
    user_id: int,
    session_id: int
):
    expiration = datetime.now(timezone.utc) + timedelta(
        minutes=settings.JWT_EXPIRATION_MINUTES
    )

    payload = {
        "sub": str(user_id),
        "session_id": str(session_id),
        "exp": expiration
    }

    token = jwt.encode(
        payload,
        settings.JWT_SECRET,
        algorithm=settings.JWT_ALGORITHM
    )

    return token