from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from database import supabase
from dependencies import get_current_user
from fastapi import UploadFile, File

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

@router.patch("/email")
def update_email(data: dict, current_user=Depends(get_current_user)):
    res = supabase.auth.admin.update_user_by_id(
        current_user.id, {"email": data["email"]}
    )
    return {"message": "Email frissítve", "email": res.user.email}

@router.patch("/password")
def update_password(data: dict, current_user=Depends(get_current_user)):
    supabase.auth.admin.update_user_by_id(
        current_user.id, {"password": data["password"]}
    )
    return {"message": "Jelszó frissítve"}

@router.get("/me")
def get_me(current_user=Depends(get_current_user)):
    profile = (
        supabase.table("profiles")
        .select("avatar_url")
        .eq("id", current_user.id)
        .execute()
    )
    avatar_url = profile.data[0].get("avatar_url") if profile.data else None
    return {
        "id": current_user.id,
        "email": current_user.email,
        "created_at": str(current_user.created_at),
        "avatar_url": avatar_url,
    }


@router.post("/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user=Depends(get_current_user),
):
    ext = file.filename.split(".")[-1].lower() if file.filename and "." in file.filename else "jpg"
    path = f"{current_user.id}/avatar.{ext}"
    content = await file.read()

    supabase.storage.from_("avatars").upload(
        path,
        content,
        file_options={"content-type": file.content_type or "image/jpeg", "upsert": "true"},
    )
    public_url = supabase.storage.from_("avatars").get_public_url(path)

    supabase.table("profiles").update({"avatar_url": public_url}).eq("id", current_user.id).execute()
    return {"avatar_url": public_url}