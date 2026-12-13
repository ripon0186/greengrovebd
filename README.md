# GREEN GROVE BD — Luxury Botanical E-commerce

A bilingual (**English / বাংলা**) luxury botanical e-commerce platform specializing in curated Money Plant (*Epipremnum aureum*) cultivars, architectural stoneware pots, and science-backed plant care.

## Architecture

- **Frontend:** React 18, Vite, Tailwind CSS v4, React Router, Lucide Icons (`frontend/`)
- **Backend:** Python 3.12, FastAPI, SQLAlchemy 2.0, JWT Auth (`backend/`)
- **Database:** SQLite (`green_grove.db`) by default; PostgreSQL-ready via `DATABASE_URL` (`psycopg` driver included)

## Running Locally

### 1. Start the Python Backend (Port 8000)

```powershell
cd d:\Botanical\backend
.\venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

If `frontend/dist` is built (`npm.cmd run build`), FastAPI automatically serves both the API (`/api/v1/*`) and the compiled SPA on `http://127.0.0.1:8000`.

### 2. Start the Frontend Dev Server (Port 5173)

```powershell
cd d:\Botanical\frontend
npm.cmd run dev
```

### 3. Admin Dashboard Credentials

- Route: `/admin`
- Email: `admin@greengrovebd.com`
- Password: `GreenGrove@2026` (configurable via `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars)

### 4. PostgreSQL Migration

Set `DATABASE_URL=postgresql+psycopg://user:password@host:5432/greengrove` before starting `uvicorn`.
