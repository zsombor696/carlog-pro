from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from database import supabase

router = APIRouter(prefix="/auth", tags=["Auth"])


class AuthCredentials(BaseModel):
    email: EmailStr
    password: str


@router.post("/register")
def register(creds: AuthCredentials):
    try:
        res = supabase.auth.sign_up({"email": creds.email, "password": creds.password})
        return {"message": "Sikeres regisztráció!", "user": res.user}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login")
def login(creds: AuthCredentials):
    try:
        res = supabase.auth.sign_in_with_password(
            {"email": creds.email, "password": creds.password}
        )
        return {
            "access_token": res.session.access_token,
            "token_type": "bearer",
            "user_id": res.user.id,
        }
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))