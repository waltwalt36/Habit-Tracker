# Habit Tracker

A full-stack habit tracker built with **Django + Django REST Framework** (backend)
and **React + Vite + Tailwind + Recharts** (frontend).

Track habits with a numeric daily target (e.g. drink 8 glasses, run 30 minutes),
log progress each day, and review analytics by month and across the year.

## Features

- **Multi-user** accounts with token authentication (sign up / log in).
- **My Habits** — create, edit, archive, and delete habits, each with a daily
  target, unit, color, and description.
- **Today** — progress bars for each habit's daily goal; log values with +/−
  controls or direct input.
- **Monthly Analytics** — per-habit completion rates, a completion bar chart,
  and a daily-values line chart for any month.
- **Yearly Overview** — a month-by-month heat grid and a completion-rate trend
  for the whole year.

## Project layout

```
backend/    Django project (config/) + habits app
frontend/   React app (Vite)
```

## Backend setup

```bash
cd backend
python3 -m venv venv          # already created if you ran the installer
venv/bin/pip install -r requirements.txt
venv/bin/python manage.py migrate
venv/bin/python manage.py seed_demo      # optional: demo user + sample data
venv/bin/python manage.py runserver
```

The API runs at `http://127.0.0.1:8000/api/`.

Demo login (after `seed_demo`): **demo** / **demo12345**

To create your own admin user: `venv/bin/python manage.py createsuperuser`.

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`. It talks to the backend at
`http://127.0.0.1:8000/api` by default; override with a `VITE_API_URL` env var.

Run both servers at once (in two terminals) and open the frontend URL.

## API overview

| Method | Endpoint                          | Purpose                          |
| ------ | --------------------------------- | -------------------------------- |
| POST   | `/api/auth/register/`             | Create account, returns token    |
| POST   | `/api/auth/login/`                | Log in, returns token            |
| GET/POST | `/api/habits/`                  | List / create habits             |
| GET/PATCH/DELETE | `/api/habits/{id}/`     | Retrieve / update / delete habit |
| POST   | `/api/habits/{id}/log/`           | Set today's (or a date's) value  |
| GET    | `/api/habits/monthly/?year=&month=` | Monthly per-day analytics      |
| GET    | `/api/habits/yearly/?year=`       | Yearly per-month analytics       |

All habit endpoints require an `Authorization: Token <token>` header.
