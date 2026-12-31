from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from database import supabase

security = HTTPBearer()


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        user_response = supabase.auth.get_user(token)
        if not user_response or not user_response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Érvénytelen vagy lejárt token.",
            )
        return user_response.user
    except HTTPException:
        raise
    except Exception as e:
        print("AUTH HIBA:", repr(e))
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Sikertelen hitelesítés: {str(e)}",
        )


def require_admin(current_user=Depends(get_current_user)):
    response = (
        supabase.table("profiles")
        .select("role")
        .eq("id", current_user.id)
        .execute()
    )
    if not response.data or response.data[0].get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Nincs admin jogosultságod ehhez a művelethez.",
        )
    return current_user
