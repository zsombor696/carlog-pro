#importok
from fastapi import FastAPI, Depends, HTTPException, Query
from sqlmodel import Field,SQLModel, create_engine, select, Session
from typing import Annotated
#boilerplate
sqlite_url = "sqlite:///database.db"
engine = create_engine(sqlite_url, connect_args={"check_same_thread": False})

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session
SessionDep = Annotated[Session, Depends(get_session)]
#app
app = FastAPI(dependencies=[Depends(create_db_and_tables, scope="lifespan")])
#maga az auto
class CarBase(SQLModel):
    marka: str = Field(index=True)
    model: str = Field(index=True)
    ev_jarat: int | None = Field(default=None, index=True)
    ar: int | None = Field(default= None, index=True)

class Car(CarBase, table=True):
    id: int | None = Field(default=None, primary_key = True)
    alvaz_szam : str

class CarPublic(CarBase):
    id: int

class CarAdd(CarBase):
    alvaz_szam : str

class CarUpdate(CarBase):
    marka: str | None = None
    model: str | None = None
    ev_jarat: int | None = None
    ar: int | None = None
    alvaz_szam: str | None = None

#CRUD
#(CREATE)RUD
@app.post("/cars/", response_model=CarPublic)
def create_car(car: CarAdd, session: SessionDep):
    db_car = Car.model_validate(car)
    session.add(db_car)
    session.commit()
    session.refresh(db_car)
    return db_car

#C(READ)UD
@app.get("/cars/", response_model=list[CarPublic])
def read_cars(session: SessionDep, offset: int = 0, limit: Annotated[int, Query(le=100)] = 100):
    return session.exec(select(Car).offset(offset).limit(limit)).all()

@app.get("/cars/{car_id}", response_model=CarPublic)
def read_car(car_id: int, session: SessionDep):
    car = session.get(Car, car_id)
    if not car:
        raise HTTPException(status_code = 404, detail = "Car not found, add it on!")
    return car
#CR(UPDATE)D
@app.patch("/cars/{car_id}", response_model=CarPublic)
def update_car(car_id: int, car: CarUpdate, session: SessionDep):
    car_db = session.get(Car,car_id)
    if not car_db:
        raise HTTPException(status_code=404, detail="Car not found.")
    car_data = car.model_dump(exclude_unset=True)
    car_db.sqlmodel_update(car_data)
    session.add(car_db)
    session.commit()
    session.refresh(car_db)
    return car_db
#CRU(DELETE)
@app.delete("/cars/{car_id}")
def delete_car(car_id: int, session: SessionDep):
    car = session.get(Car, car_id)
    if not car:
        raise HTTPException(status_code=404, detail="Car not found.")
    session.delete(car)
    session.commit()
    return {"Byebye": True}