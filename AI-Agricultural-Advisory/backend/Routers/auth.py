
from datetime import datetime, timezone, timedelta
import random
import httpx
import os
import os

from twilio.rest import Client
from twilio.base.exceptions import TwilioRestException
from Configuration import verify_service

from dotenv import load_dotenv

load_dotenv(r"D:\Infosys_Springboard\AI-Driven-Smart-Farming-Assistant-with-Multilingual-Agricultural-Guidance-and-Farmer-Supp-AUG-2026\AI-Agricultural-Advisory\backend\.env")

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from database.postgre import get_db

from models.user import User
from models.session import Session as UserSession
from models.verification_otp import VerificationOTP

from Schemas.auth import (
    SendOTPRequest,
    VerifyOTPRequest,
    TokenResponse,
    LoginRequest
)

from Services.auth_services import create_access_token

from dependencies import get_current_user


router = APIRouter(
    prefix="/api/v1/auth",
    tags=["Authentication"]
)



@router.post("/logout")
def logout(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Find the active session for this user
    session = (
        db.query(UserSession)
        .filter(
            UserSession.user_id == user.id,
            UserSession.revoked == False
        )
        .order_by(
            UserSession.created_at.desc()
        )
        .first()
    )

    if session:

        session.revoked = True

        session.revoked_at = datetime.now(
            timezone.utc
        )

        db.commit()

    return {
        "message": "Logged out successfully"
    }




@router.post("/verification/send-otp")
def send_verification_otp(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    user = (
        db.query(User)
        .filter(User.id == current_user.id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Already verified
    if user.is_verified:
        return {
            "message": "User already verified"
        }

    if not user.phone:
        raise HTTPException(
            status_code=400,
            detail="Phone number not found"
        )

    try:
        verification = verify_service.verifications.create(
            to="+91" + user.phone,
            channel="sms"
        )

        return {
            "message": "Verification OTP sent",
            "status": verification.status
        }

    except TwilioRestException as e:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to send OTP: {e.msg}"
        )
    
@router.post("/verification/verify")
def verify_user(
    request: VerifyOTPRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    user = (
        db.query(User)
        .filter(User.id == current_user.id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if user.is_verified:
        return {
            "message": "User already verified"
        }

    try:
        verification_check = (
            verify_service.verification_checks.create(
                to="+91" + user.phone,
                code=request.otp
            )
        )

        if verification_check.status != "approved":
            raise HTTPException(
                status_code=401,
                detail="Invalid or expired OTP"
            )

        user.is_verified = True

        user.updated_at = datetime.now(
            timezone.utc
        )

        db.commit()

        return {
            "message": "User verified successfully"
        }

    except TwilioRestException as e:
        raise HTTPException(
            status_code=400,
            detail=f"OTP verification failed: {e.msg}"
        )


@router.post("/forgot-password/verify-otp")
def verify_reset_otp(
    request: dict,
    db: Session = Depends(get_db)
):

    phone = request.get("phone")
    otp = request.get("otp")

    if not phone or not otp:
        raise HTTPException(
            status_code=400,
            detail="Phone number and OTP are required"
        )

    user = (
        db.query(User)
        .filter(User.phone == phone)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    try:
            verification_check = (
                verify_service.verification_checks.create(
                    to="+91" + user.phone,
                    code=otp
                )
            )
    
            if verification_check.status != "approved":
                raise HTTPException(
                    status_code=401,
                    detail="Invalid or expired OTP"
                )
    
            
            db.commit()
            return {
                        "message": "User verified successfully",
                        "user_id": user.id
                    }
            
    except TwilioRestException as e:
                    raise HTTPException(
                        status_code=400,
                        detail=f"OTP verification failed: {e.msg}"
                    )

    
@router.post("/forgot-password")
def forgot_password(
    request: dict,
    db: Session = Depends(get_db)
):

    phone = request.get("phone")

    if not phone:
        raise HTTPException(
            status_code=400,
            detail="Phone number is required"
        )

    user = (
        db.query(User)
        .filter(User.phone == phone)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    try:
        verification = verify_service.verifications.create(
            to="+91" + user.phone,
            channel="sms"
        )

        return {
            "message": "Password reset OTP sent",
            "status": verification.status
        }

    except TwilioRestException as e:
        raise HTTPException(
            status_code=400,
            detail=f"Unable to send OTP: {e.msg}"
        )
    
@router.post("/reset-password")
def reset_password(
    request: dict,
    db: Session = Depends(get_db)
):

    user_id = request.get("user_id")
    new_password = request.get("new_password")

    if not user_id or not new_password:
        raise HTTPException(
            status_code=400,
            detail="User ID and new password are required"
        )

    if len(new_password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 8 characters"
        )

    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

#    user.password_hash = pwd_context.hash(new_password)
    user.password_hash = new_password


    user.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(user)

    return {
        "message": "Password reset successfully"
    }