from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from exceptions import register_exception_handlers
from routers import cars, service_logs, auth, admin
import os


app = FastAPI(title="CarLog Pro API")
register_exception_handlers(app)

raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:4200")
origins = [o.strip().rstrip("/") for o in raw_origins.split(",") if o.strip()]
print("CORS ORIGINS:", origins)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https://.*\.vercel\.app|http://localhost:4200",
    allow_origins=origins,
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