from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import cars, service_logs, auth
from exceptions import register_exception_handlers
from routers import cars, service_logs, auth, admin



app = FastAPI(title="CarLog Pro API")
register_exception_handlers(app)

origins = [
    "http://localhost:4200",
    "http://127.0.0.1:4200",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:4200",
        "http://127.0.0.1:4200",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(cars.router)
app.include_router(service_logs.router)
app.include_router(admin.router)

@app.get("/", tags=["Maintenance"])
def root():
    return {"status": "CarLog Pro API fut!"}