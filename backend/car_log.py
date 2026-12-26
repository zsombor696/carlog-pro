from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from database import supabase

app = FastAPI(title="CarLog Pro API")


# --- 1. Pydantic modellek (a Supabase oszlopneveivel!) ---
class CarBase(BaseModel):
    brand: str
    model: str
    year: int
    license_plate: str | None = None
    current_mileage: int = 0

class CarCreate(CarBase):
    user_id: str  # A Supabase Auth UUID

class CarUpdate(BaseModel):
    brand: str | None = None
    model: str | None = None
    year: int | None = None
    license_plate: str | None = None
    current_mileage: int | None = None


# --- 2. Root ---
@app.get("/")
def root():
    return {"status": "CarLog Pro API fut!"}


# --- 3. CRUD (Supabase-zel) ---

# CREATE
@app.post("/cars/")
def create_car(car: CarCreate):
    data = car.model_dump()
    response = supabase.table("cars").insert(data).execute()
    return response.data[0]

# READ (összes autó + szerviznaplók!)
@app.get("/cars/")
def read_cars(offset: int = 0, limit: int = 100):
    response = (
        supabase.table("cars")
        .select("*, service_logs(*)")
        .range(offset, offset + limit - 1)
        .execute()
    )
    return response.data

# READ (egy autó ID alapján)
@app.get("/cars/{car_id}")
def read_car(car_id: int):
    response = (
        supabase.table("cars")
        .select("*, service_logs(*)")
        .eq("id", car_id)
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=404, detail="Car not found, add it on!")
    return response.data[0]

# UPDATE
@app.patch("/cars/{car_id}")
def update_car(car_id: int, car: CarUpdate):
    car_data = car.model_dump(exclude_unset=True)
    if not car_data:
        raise HTTPException(status_code=400, detail="Nincs frissítendő adat.")
    response = supabase.table("cars").update(car_data).eq("id", car_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Car not found.")
    return response.data[0]

# DELETE
@app.delete("/cars/{car_id}")
def delete_car(car_id: int):
    response = supabase.table("cars").delete().eq("id", car_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Car not found.")
    return {"Byebye": True}