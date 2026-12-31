from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from database import supabase, supabase_admin
from dependencies import require_admin

router = APIRouter(
    prefix="/admin",
    tags=["Admin"],
    dependencies=[Depends(require_admin)],
)

@router.get("/users")
def get_all_users_with_cars():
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
    response = supabase.table("cars").delete().eq("id", car_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Autó nem található.")
    return {"deleted": True, "car_id": car_id}

class AdminUserUpdate(BaseModel):
    email: str | None = None
    password: str | None = None
    role: str | None = None

@router.patch("/users/{user_id}")
def admin_update_user(user_id: str, payload: AdminUserUpdate):
    attributes = {}
    if payload.email:
        attributes["email"] = payload.email
        attributes["email_confirm"] = True
    if payload.password:
        attributes["password"] = payload.password

    updated_email = None
    if attributes:
        res = supabase_admin.auth.admin.update_user_by_id(user_id, attributes)
        updated_email = res.user.email if res.user else None

    updated_role = None
    if payload.role in ("user", "admin"):
        supabase_admin.table("profiles").update({"role": payload.role}).eq("id", user_id).execute()
        updated_role = payload.role

    if not attributes and not updated_role:
        raise HTTPException(status_code=400, detail="Nincs megadva módosítandó adat.")

    return {
        "updated": True,
        "user_id": user_id,
        "email": updated_email,
        "role": updated_role,
    }


@router.delete("/users/{user_id}")
def admin_delete_user(user_id: str):
    supabase_admin.table("profiles").delete().eq("id", user_id).execute()
    supabase_admin.auth.admin.delete_user(user_id)
    return {"deleted": True, "user_id": user_id}