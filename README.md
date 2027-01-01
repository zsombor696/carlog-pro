# CarLog Pro

A full-stack vehicle and service log tracking application built with **Angular**, **FastAPI**, and **Supabase (PostgreSQL)** — featuring JWT authentication, role-based access control (Admin Panel), and full cloud deployment.

## Live Demo

- **Frontend (Vercel):** [https://carlog-pro-puce.vercel.app](https://carlog-pro-puce.vercel.app)
- **Backend API Docs (Render):** [https://carlog-pro-g0s5.onrender.com/docs](https://carlog-pro-g0s5.onrender.com/docs)

> *Note: The backend runs on Render's free tier, so the first request after inactivity may take 30–50 seconds to wake up.*

### Test Account
If you want to try out the app without registering:
- **Email:** `teszt123@teszt.com`
- **Password:** `teszt123`

## Screenshots

### Landing Page
![CarLog Pro Landing Page](docs/screenshots/home.png)

### Garage & Service Tracking
![CarLog Pro Garage](docs/screenshots/garage.png)

### Admin Panel
![CarLog Pro Admin Panel](docs/screenshots/admin.png)

## Features

- **Authentication & Authorization:** User registration and login powered by Supabase JWT Auth, with automatic Bearer token injection via Angular HTTP interceptor.
- **Garage Management (CRUD):** Add, view, edit, and delete vehicles with mileage tracking and total maintenance cost summaries.
- **Service Logs (CRUD):** Track maintenance records, costs, dates, and notes per vehicle with embedded log retrieval.
- **Admin Panel:** Role-based management view to inspect users, toggle admin roles, view vehicle counts, and manage records across the platform.
- **Modern Dark UI:** Responsive, minimalist dark-themed interface built with custom CSS.

## Tech Stack

- **Frontend:** Angular, TypeScript, HTML, CSS
- **Backend:** FastAPI, Pydantic, Python
- **Database & Auth:** Supabase (PostgreSQL, JWT Auth)
- **Deployment:** Vercel (Frontend), Render (Backend)
- **Tooling:** `uv`, python-dotenv, Angular CLI

## Project Structure

```text
carlog-pro/
├── backend/
│   ├── main.py                      # FastAPI entrypoint, CORS & router registration
│   ├── database.py                  # Supabase client initialization
│   ├── dependencies.py              # JWT authentication dependency
│   ├── exceptions.py                # Global exception handlers
│   └── routers/
│       ├── __init__.py
│       ├── auth.py                  # Auth routes (login, register)
│       ├── cars.py                  # Cars CRUD endpoints
│       ├── service_logs.py          # Service logs CRUD endpoints
│       └── admin.py                 # Admin management endpoints
├── frontend/
│   ├── vercel.json                  # SPA routing configuration for Vercel
│   ├── src/
│   │   ├── environments/
│   │   │   ├── environment.ts       # Local API URL
│   │   │   └── environment.prod.ts  # Production Render API URL
│   │   └── app/
│   │       ├── interceptors/
│   │       │   └── auth.interceptor.ts  # JWT Bearer token injection
│   │       ├── models/
│   │       │   └── car.model.ts         # Car & ServiceLog interfaces
│   │       ├── services/
│   │       │   ├── auth.services.ts     # Auth API calls
│   │       │   └── car.service.ts       # Cars & logs CRUD API calls
│   │       ├── app.config.ts
│   │       ├── app.html
│   │       └── app.ts
├── docs/
│   └── screenshots/                 # App screenshots for README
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
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ALLOWED_ORIGINS=http://localhost:4200
   ```
4. Run the development server:
   ```bash
   uv run fastapi dev main.py
   ```
5. Open Swagger UI at `[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)`.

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

## Author & Contact

**Zsombor Juhász**
- **GitHub:** [@zsombor696](https://github.com/zsombor696)
- **Email:** [juhasz.zsombor12@gmail.com](mailto:juhasz.zsombor12@gmail.com)

---

*Built with curiosity, coffee, and a lot of debugging. If you found this project interesting, feel free to give it a ⭐!*
