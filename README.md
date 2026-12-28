# CarLog Pro

A full-stack application for tracking vehicles and their service logs. Powered by a **FastAPI** backend, **Supabase (PostgreSQL)** with **JWT authentication**, and an **Angular + TypeScript** frontend.

## Tech Stack

- **Backend:** FastAPI, Pydantic
- **Frontend:** Angular, TypeScript
- **Database & Auth:** Supabase (PostgreSQL, JWT Auth)
- **Tooling:** `uv`, python-dotenv, Angular CLI

## Project Structure

```text
carlog-pro/
├── backend/
│   ├── main.py                      # FastAPI entrypoint & CORS setup
│   ├── database.py                  # Supabase client initialization
│   ├── dependencies.py              # JWT authentication dependency
│   └── routers/
│       ├── __init__.py
│       ├── auth.py                  # Auth routes (login, register)
│       ├── cars.py                  # Cars CRUD endpoints
│       └── service_logs.py          # Service logs CRUD endpoints
├── frontend/
│   └── src/app/
│       ├── interceptors/
│       │   └── auth.interceptor.ts  # JWT Bearer token injection
│       ├── models/
│       │   └── car.model.ts         # Car interfaces & utility types
│       ├── services/
│       │   ├── auth.services.ts     # Auth API calls (login, register)
│       │   └── car.service.ts       # Cars CRUD API calls
│       ├── app.config.ts
│       ├── app.html
│       └── app.ts
└── .gitignore
```

## Setup & Installation

### Backend

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   uv sync
   ```
3. Create a `.env` file inside `backend/`:
   ```env
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_KEY=your_supabase_publishable_key
   ```
4. Run the development server:
   ```bash
   uv run fastapi dev main.py
   ```
5. Open API docs at `http://127.0.0.1:8000/docs` to test endpoints via Swagger UI.

### Frontend

1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   ng serve
   ```
4. Open the app at `http://localhost:4200`.

## API Endpoints

### Auth
- `POST /auth/register` – Register a new user and create a profile
- `POST /auth/login` – Authenticate user and retrieve JWT `access_token`

### Cars
- `POST /cars/` – Create a new car
- `GET /cars/` – List all cars with embedded service logs
- `PATCH /cars/{car_id}` – Partially update a car
- `DELETE /cars/{car_id}` – Delete a car

### Service Logs
- `POST /cars/{car_id}/logs/` – Add a service log to a car
- `GET /cars/{car_id}/logs/` – List all service logs for a car
- `PATCH /cars/{car_id}/logs/{log_id}` – Partially update a service log
- `DELETE /cars/{car_id}/logs/{log_id}` – Delete a service log

## Authentication

Protected routes require a `Bearer` token returned from `/auth/login`.
- **Frontend:** The `authInterceptor` automatically attaches the `Authorization: Bearer <token>` header from `localStorage`.
- **Swagger UI (`/docs`):** Click **Authorize** and paste the `access_token`.