from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from database import supabase

router = APIRouter(prefix="/cars/{car_id}/logs", tags=["Service Logs"])


class ServiceLogCreate(BaseModel):
    title: str
    mileage: int
    cost: int | None = None
    service_date: str | None = None  # pl. "2026-12-26"
    notes: str | None = None

class ServiceLogUpdate(BaseModel):
    title: str | None = None
    mileage: int | None = None
    cost: int | None = None
    service_date: str | None = None
    notes: str | None = None

@router.post("/", status_code = 201)
def add_car_log(car_id: int, log: ServiceLogCreate):
    data = log.model_dump(exclude_none=True)
    data["car_id"] = car_id
    response = supabase.table("service_logs").insert(data).execute()
    if not response.data:
        raise HTTPException(status_code=400, detail="Nem sikerült hozzáadni a szerviznaplót.")
    return response.data[0]

@router.get("/{log_id}")
def get_car_logs(car_id: int, log_id: int):
    response = (
        supabase.table("service_logs")
        .select("*")
        .eq("id", log_id)
        .eq("car_id", car_id)
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=404, detail="Service log not found.")
    return response.data[0]

@router.patch("/{log_id}")
def update_car_log(car_id: int, log_id: int, log: ServiceLogUpdate):
    log_data = log.model_dump(exclude_unset=True)
    if not log_data:
        raise HTTPException(status_code=400, detail="Nincs frissítendő adat.")
    response = (
        supabase.table("service_logs")
        .update(log_data)
        .eq("id", log_id)
        .eq("car_id", car_id)
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=404, detail="Service log not found.")
    return response.data[0]

@router.delete("/{log_id}")
def delete_car_log(car_id: int, log_id: int):
    response = (
        supabase.table("service_logs")
        .delete()
        .eq("id", log_id)
        .eq("car_id", car_id)
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=404, detail="Service log not found.")
    return {"Gotta remove it quickly buddy": True}