"""
SQLPad for SQL Server — FastAPI Backend
Powered by Microsoft's mssql-python driver (mssql-python v1.4.0)
"""

import atexit
import sys
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# Add current directory to path so routes can import session_manager
sys.path.insert(0, os.path.dirname(__file__))

from routes.connect import router as connect_router
from routes.query import router as query_router
from routes.schema import router as schema_router
from routes.import_export import router as import_export_router
from session_manager import session_manager

app = FastAPI(
    title="SQLPad for SQL Server",
    description="A web-based SQL client built on Microsoft's mssql-python driver",
    version="1.0.0",
)

# Allow requests from the React dev server and production build
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routes under /api prefix
app.include_router(connect_router, prefix="/api")
app.include_router(query_router, prefix="/api")
app.include_router(schema_router, prefix="/api")
app.include_router(import_export_router, prefix="/api")


@app.get("/api/health")
def health():
    return {"status": "ok", "driver": "mssql-python", "version": "1.4.0"}


# Serve the React build (if it exists) at /
frontend_build = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
if os.path.isdir(frontend_build):
    app.mount("/", StaticFiles(directory=frontend_build, html=True), name="static")


@atexit.register
def _cleanup():
    session_manager.close_all()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
