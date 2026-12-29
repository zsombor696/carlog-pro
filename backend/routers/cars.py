from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from database import supabase
from dependencies import get_current_user

router = APIRouter(prefix="/cars", tags=["Cars"])


class CarBase(BaseModel):
    brand: str
    model: str
    year: int
    license_plate: str | None = None
    current_mileage: int = 0


class CarCreate(CarBase):
    pass  # már NEM kell ide a user_id!


class CarUpdate(BaseModel):
    brand: str | None = None
    model: str | None = None
    year: int | None = None
    license_plate: str | None = None
    current_mileage: int | None = None


@router.post("/", status_code = 201)
def create_car(car: CarCreate, current_user=Depends(get_current_user)):
    data = car.model_dump()
    data["user_id"] = current_user.id  # automatikusan a belépett user ID-ja!
    response = supabase.table("cars").insert(data).execute()
    return response.data[0]


@router.get("/")
def read_cars(
    offset: int = 0,
    limit: int = 100,
    # current_user=Depends(get_current_user),  <-- ezt kikommenteled
):
    response = (
        supabase.table("cars")
        .select("*, service_logs(*)")
        # .eq("user_id", current_user.id)      <-- ÉS ezt is kikommenteled!
        .range(offset, offset + limit - 1)
        .execute()
    )
    return response.data


@router.patch("/{car_id}")
def update_car(
    car_id: int,
    car: CarUpdate,
    current_user=Depends(get_current_user),
):
    car_data = car.model_dump(exclude_unset=True)
    if not car_data:
        raise HTTPException(status_code=400, detail="Nincs frissítendő adat.")
    response = (
        supabase.table("cars")
        .update(car_data)
        .eq("id", car_id)
        .eq("user_id", current_user.id)  # csak a sajátját módosíthatja!
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=404, detail="Car not found.")
    return response.data[0]


@router.delete("/{car_id}")
def delete_car(car_id: int, current_user=Depends(get_current_user)):
    response = (
        supabase.table("cars")
        .delete()
        .eq("id", car_id)
        .eq("user_id", current_user.id)  # csak a sajátját törölheti!
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=404, detail="Car not found.")
    return {"Byebye": True}