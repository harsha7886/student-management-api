# Student Management API

A RESTful CRUD API for managing student records, built with FastAPI, SQLAlchemy 2.0, and MySQL.

## Features

- Full CRUD for student records (create, read, update, delete)
- Request/response validation with Pydantic v2
- Duplicate-email protection (409 Conflict)
- Proper 404 handling for missing records
- CORS enabled
- Isolated pytest suite (SQLite in-memory, no real DB needed to run tests)

## Tech stack

FastAPI · SQLAlchemy ORM · MySQL (PyMySQL) · Pydantic v2 · pytest

## Project structure

```
app/
  main.py          # app entrypoint, CORS, router registration
  database.py       # engine, session, get_db dependency
  models.py          # SQLAlchemy ORM models
  schemas.py          # Pydantic request/response schemas
  crud.py               # database operations
  routers/
    students.py           # /students endpoints
tests/
  conftest.py               # test fixtures, isolated SQLite DB
  test_students.py            # endpoint tests
```

## Setup

```bash
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt

# create your local .env (never committed)
copy .env.example .env
# edit .env with your real MySQL credentials

# create the database once, e.g. in MySQL shell:
# CREATE DATABASE student_api;

uvicorn app.main:app --reload
```

API docs available at `http://127.0.0.1:8000/docs`.

## Running tests

Tests run against an isolated in-memory SQLite database — no MySQL connection needed:

```bash
pytest -v
```

## Endpoints

| Method | Path                | Description                  |
|--------|---------------------|-------------------------------|
| POST   | `/students/`         | Create a student              |
| GET    | `/students/`         | List students (paginated)     |
| GET    | `/students/{id}`     | Get a student by id           |
| PUT    | `/students/{id}`     | Update a student               |
| DELETE | `/students/{id}`     | Delete a student               |

## Frontend

A vanilla HTML/CSS/JS admin panel lives in `frontend/` — a student roster with
add/edit/delete, search, and toast feedback. It talks to the API at
`http://127.0.0.1:8000` (edit `API_BASE` in `frontend/js/app.js` if your API
runs elsewhere).

1. Start the backend first: `uvicorn app.main:app --reload`
2. Serve `frontend/index.html` with **Live Server** (VS Code extension) or
   any static server — opening it directly via `file://` will hit CORS
   issues in some browsers.
3. Visit the Live Server URL (usually `http://127.0.0.1:5500`).

## Roadmap

- [ ] Dockerfile + docker-compose (MySQL + API)
- [ ] GitHub Actions CI pipeline running pytest on every push
