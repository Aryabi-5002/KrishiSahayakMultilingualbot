from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.postgre import get_db
from dependencies import get_current_user

from models.user import User
from models.chat import Chat
from models.message import Message
from models.advisory import Advisory
from models.feedback import Feedback
from models.session import Session as UserSession
from models.verification_otp import VerificationOTP

from Schemas.user import (
    UserProfileUpdate,
    UserResponse
)

from Schemas.auth import (
    RegisterRequest,
    LoginRequest,
    TokenResponse
)

from Services.auth_services import create_access_token

from passlib.context import CryptContext


router = APIRouter(
    prefix="/api/v1/user",
    tags=["User"]
)


pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


@router.post(
    "/register",
    response_model=TokenResponse
)
def register(
    request: RegisterRequest,
    db: Session = Depends(get_db)
):

    
    existing_phone = (
        db.query(User)
        .filter(User.phone == request.phone)
        .first()
    )

    if existing_phone:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number already registered"
        )

    
    existing_email = (
        db.query(User)
        .filter(User.email == request.email)
        .first()
    )

    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    
    password_hash = request.password

    
    user = User(
        phone=request.phone,
        email=request.email,
        password_hash=password_hash,
        name=request.name,
        preferred_language=request.preferred_language,
        state=request.state,
        district=request.district,
        is_verified=False
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    # Create a session immediately
    session = UserSession(
        user_id=user.id,
        token="pending",
        revoked=False
    )

    db.add(session)
    db.commit()
    db.refresh(session)

    # Create JWT
    token = create_access_token(
        user.id,
        session.id
    )

    # Store token in session
    session.token = token

    db.commit()

    return {
        "access_token": token,
        "token_type": "bearer"
    }


@router.post(
    "/login",
    response_model=TokenResponse
)
def login(
    request: LoginRequest,
    db: Session = Depends(get_db)
):


    user = (
        db.query(User)
        .filter(User.phone == request.phone)
        .first()
    )

    if not user:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid phone number or password"
        )

    if request.password != user.password_hash:
       raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid phone number or password"
    )

    
    session = UserSession(
        user_id=user.id,
        token="pending",
        revoked=False
    )

    db.add(session)
    db.commit()
    db.refresh(session)

    token = create_access_token(
        user.id,
        session.id
    )
    session.token = token

    db.commit()

    return {
        "access_token": token,
        "token_type": "bearer"
    }


@router.get(
    "/profile",
    response_model=UserResponse
)
def get_profile(
    user: User = Depends(get_current_user)
):

    return {
        "id": user.id,
        "phone": user.phone,
        "name": user.name,
        "preferred_language": user.preferred_language,
        "state": user.state,
        "district": user.district
    }



@router.put(
    "/profile",
    response_model=UserResponse
)
def update_profile(
    data: UserProfileUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    update_data = {
        key: value
        for key, value in data.model_dump().items()
        if value is not None
    }

    for key, value in update_data.items():
        setattr(user, key, value)

    db.commit()
    db.refresh(user)

    return {
        "id": user.id,
        "phone": user.phone,
        "name": user.name,
        "preferred_language": user.preferred_language,
        "state": user.state,
        "district": user.district
    }



@router.delete("/profile")
def delete_profile(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    user_id = user.id

    # Delete feedback
    db.query(Feedback).filter(
        Feedback.user_id == user_id
    ).delete(
        synchronize_session=False
    )

    # Delete advisories
    db.query(Advisory).filter(
        Advisory.user_id == user_id
    ).delete(
        synchronize_session=False
    )

    # Delete messages
    db.query(Message).filter(
        Message.user_id == user_id
    ).delete(
        synchronize_session=False
    )

    # Delete chats
    db.query(Chat).filter(
        Chat.user_id == user_id
    ).delete(
        synchronize_session=False
    )

    # Delete OTP records
    db.query(VerificationOTP).filter(
        VerificationOTP.user_id == user_id
    ).delete(
        synchronize_session=False
    )

    # Delete sessions
    db.query(UserSession).filter(
        UserSession.user_id == user_id
    ).delete(
        synchronize_session=False
    )

    # Delete user
    result = (
        db.query(User)
        .filter(User.id == user_id)
        .delete(
            synchronize_session=False
        )
    )

    if result == 0:

        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    db.commit()

    return {
        "message": "User profile and associated data deleted successfully"
    }