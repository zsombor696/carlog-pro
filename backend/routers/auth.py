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
        
        # Ha sikeres a regisztráció, automatikusan létrehozzuk a profilját is!
        if res.user:
            supabase.table("profiles").insert({
                "id": res.user.id,
                "full_name": creds.email.split("@")[0],  # alapértelmezett név az email elejéből
                "is_pro": False
            }).execute()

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