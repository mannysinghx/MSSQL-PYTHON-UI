# SQLPad for SQL Server

A modern, web-based SQL client built on top of **Microsoft's `mssql-python` driver** (v1.4.0).

## Features

- **Connection Manager** — SQL Server login, Windows Auth, and all Azure AD / Entra ID methods
- **SQL Editor** — CodeMirror 6 with MSSQL syntax highlighting, autocomplete, Ctrl+Enter / F5 to run
- **Results Grid** — sortable, filterable, virtualised table with export to CSV / JSON
- **Schema Browser** — tree view of tables, views, and columns with double-click to query
- **Query History** — recent queries sidebar with one-click re-run
- **Multi-tab** — open multiple query tabs per session
- **Bulk Import** — upload a CSV file and bulk-copy into a SQL Server table
- **Azure AD Auth** — Interactive, Device Code, and Default Credential flows

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- Access to a SQL Server or Azure SQL instance

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### Docker Compose

```bash
docker-compose up --build
```

## Architecture

```
sqlpad-mssql/
├── backend/                  # FastAPI Python backend
│   ├── main.py               # App entry point + CORS + static serving
│   ├── session_manager.py    # Thread-safe connection registry
│   ├── routes/
│   │   ├── connect.py        # POST /api/connect, DELETE /api/disconnect
│   │   ├── query.py          # POST /api/query
│   │   ├── schema.py         # GET /api/schema/* (tables, columns, procedures…)
│   │   └── import_export.py  # POST /api/import/csv, GET /api/export/*
│   └── requirements.txt
└── frontend/                 # React + TypeScript frontend
    ├── src/
    │   ├── App.tsx            # Root component, tab + connection state
    │   ├── styles.ts          # Design system tokens + styles
    │   ├── api/client.ts      # Typed API client
    │   └── components/
    │       ├── ConnectionForm.tsx   # New connection form
    │       ├── SchemaBrowser.tsx    # Table/column tree
    │       ├── QueryEditor.tsx      # CodeMirror SQL editor
    │       └── ResultsGrid.tsx      # TanStack Table results
    ├── vite.config.ts
    └── package.json
```

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/connect | Open a new DB session |
| DELETE | /api/disconnect/:id | Close a session |
| GET | /api/sessions | List active sessions |
| POST | /api/query | Execute SQL |
| GET | /api/schema/databases | List databases |
| GET | /api/schema/tables | List tables/views |
| GET | /api/schema/columns | List columns for a table |
| GET | /api/schema/primary_keys | List primary keys |
| GET | /api/schema/foreign_keys | List foreign keys |
| GET | /api/schema/procedures | List stored procedures |
| GET | /api/schema/server_info | SQL Server version info |
| POST | /api/import/csv | Bulk import CSV |
| GET | /api/export/csv | Export query as CSV |
| GET | /api/export/json | Export query as JSON |
| GET | /api/health | Health check |

## Driver Attribution

Powered by [mssql-python](https://github.com/microsoft/mssql-python) — Microsoft's official Python driver for SQL Server.
