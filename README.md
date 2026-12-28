# CarLog Pro

A FastAPI backend for tracking vehicles and their service logs, backed by Supabase (PostgreSQL) and protected with JWT authentication.

## Tech Stack

- **Backend:** FastAPI, Pydantic
- **Database & Auth:** Supabase (PostgreSQL, JWT Auth)
- **Tooling:** `uv`, python-dotenv

## Project Structure
```
carlog-pro/
├── backend/
│   ├── main.py                # FastAPI entrypoint & CORS setup
│   ├── database.py            # Supabase client initialization
│   ├── dependencies.py        # JWT authentication dependency
│   └── routers/
│       ├── __init__.py
│       ├── auth.py            # Auth routes (login)
│       ├── cars.py            # Cars CRUD endpoints
│       └── service_logs.py    # Service logs CRUD endpoints
└── .gitignore
```
## Setup & Installation

1. Navigate to the backend folder:
   `cd backend`

2. Install dependencies:
   `uv sync`
   *(or `uv add fastapi supabase python-dotenv` if setting up fresh)*

3. Configure environment variables by creating a `.env` file inside `backend/`:
   `SUPABASE_URL=your_supabase_project_url`
   `SUPABASE_KEY=your_supabase_publishable_key`

4. Run the development server:
   `uv run fastapi dev main.py`

5. Open API docs at `http://127.0.0.1:8000/docs` to test endpoints via Swagger UI.

## API Endpoints

### Auth
- `POST /auth/login` – Authenticate user and retrieve JWT `access_token`

### Cars
- `POST /cars/` – Create a new car
- `GET /cars/` – List all cars with embedded service logs
- `GET /cars/{car_id}` – Get a single car by ID
- `PATCH /cars/{car_id}` – Partially update a car
- `DELETE /cars/{car_id}` – Delete a car

### Service Logs
- `POST /cars/{car_id}/logs/` – Add a service log to a car
- `GET /cars/{car_id}/logs/` – List all service logs for a car
- `PATCH /cars/{car_id}/logs/{log_id}` – Partially update a service log
- `DELETE /cars/{car_id}/logs/{log_id}` – Delete a service log

## Authentication

Protected routes require a Bearer token from `/auth/login`. In Swagger UI (`/docs`), click **Authorize** and paste the `access_token`.
