from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from database import supabase, supabase_admin
from dependencies import require_admin

# Minden végpont ezen a routeren automatikusan adminhoz van kötve!
router = APIRouter(
    prefix="/admin",
    tags=["Admin"],
    dependencies=[Depends(require_admin)],
)

@router.get("/users")
def get_all_users_with_cars():
    # Lekéri az összes profilt + a hozzájuk tartozó autókat és azok szerviznaplóit
    response = (
        supabase.table("profiles")
        .select("*, cars(*, service_logs(*))")
        .execute()
    )
    return response.data


@router.get("/cars")
def get_all_cars():
    response = (
        supabase.table("cars")
        .select("*, service_logs(*), profiles(full_name)")
        .execute()
    )
    return response.data


@router.delete("/cars/{car_id}")
def admin_delete_car(car_id: int):
    # Adminként user_id szűrés nélkül törölhet bármilyen autót
    response = supabase.table("cars").delete().eq("id", car_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Autó nem található.")
    return {"deleted": True, "car_id": car_id}

class AdminUserUpdate(BaseModel):
    email: str | None = None
    password: str | None = None


@router.patch("/users/{user_id}")
def admin_update_user(user_id: str, payload: AdminUserUpdate):
    attributes = {}
    if payload.email:
        attributes["email"] = payload.email
        attributes["email_confirm"] = True  # ne kelljen újra megerősíteni
    if payload.password:
        attributes["password"] = payload.password

    if not attributes:
        raise HTTPException(status_code=400, detail="Nincs megadva módosítandó adat.")

    res = supabase_admin.auth.admin.update_user_by_id(user_id, attributes)
    return {
        "updated": True,
        "user_id": user_id,
        "email": res.user.email if res.user else None,
    }


@router.delete("/users/{user_id}")
def admin_delete_user(user_id: str):
    # Előbb töröljük a profilját (ha nincs CASCADE beállítva az SQL-ben)
    supabase_admin.table("profiles").delete().eq("id", user_id).execute()
    # Majd töröljük magát az Auth regisztrációt
    supabase_admin.auth.admin.delete_user(user_id)
    return {"deleted": True, "user_id": user_id}