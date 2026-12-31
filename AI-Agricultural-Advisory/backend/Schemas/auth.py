from pydantic import BaseModel


class SendOTPRequest(BaseModel):

    phone: str


class VerifyOTPRequest(BaseModel):


    otp: str


class TokenResponse(BaseModel):

    access_token: str
    token_type: str = "bearer"


# app/schemas/auth.py

from pydantic import BaseModel


class RegisterRequest(BaseModel):
    phone: str
    email:str
    name: str
    preferred_language: str = "en"
    state: str | None = None
    district: str | None = None
    password:str
    


class LoginRequest(BaseModel):
    phone: str
    password:str




class ResetPasswordRequest(BaseModel):
    phone: str
    new_password: str 
    confirm_password: str