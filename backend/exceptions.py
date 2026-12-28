from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from postgrest.exceptions import APIError


def register_exception_handlers(app: FastAPI):
    @app.exception_handler(APIError)
    async def supabase_api_error_handler(request: Request, exc: APIError):
        code = getattr(exc, "code", None)
        message = getattr(exc, "message", str(exc))

        if code == "23505":
            return JSONResponse(status_code=409, content={"detail": "Ez a rekord már létezik."})
        if code == "23503":
            return JSONResponse(status_code=400, content={"detail": "Hivatkozott rekord nem található."})
        return JSONResponse(status_code=400, content={"detail": f"Adatbázis hiba: {message}"})

    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        print(f"Váratlan hiba ({request.method} {request.url}): {exc}")
        return JSONResponse(
            status_code=500,
            content={"detail": "Belső szerverhiba történt. Próbáld újra később."},
        )