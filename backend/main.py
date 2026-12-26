from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import cars, service_logs, auth

app = FastAPI(title="CarLog Pro API")

origins = [
    "http://localhost:4200",
    "http://127.0.0.1:4200",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(cars.router)
app.include_router(service_logs.router)


@app.get("/", tags=["Maintenance"])
def root():
    return {"status": "CarLog Pro API fut!"}