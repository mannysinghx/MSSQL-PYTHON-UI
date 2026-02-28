"""
Connection management routes:
  POST /api/connect      - open a new DB connection, returns session_id
  DELETE /api/disconnect - close a session
  GET  /api/sessions     - list active sessions
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from session_manager import session_manager

router = APIRouter()


class ConnectRequest(BaseModel):
    server: str
    database: str
    username: Optional[str] = None
    password: Optional[str] = None
    auth_type: str = "sql"          # "sql" | "windows" | "aad_default" | "aad_interactive" | "aad_device"
    port: Optional[int] = 1433
    encrypt: bool = True
    trust_server_certificate: bool = False
    connection_timeout: int = 30


def _build_connection_string(req: ConnectRequest) -> str:
    """Build an ODBC connection string from request parameters."""
    server = req.server
    if req.port and req.port != 1433:
        server = f"{req.server},{req.port}"

    parts = {
        "Server": server,
        "Database": req.database,
        "Encrypt": "yes" if req.encrypt else "no",
        "TrustServerCertificate": "yes" if req.trust_server_certificate else "no",
        "Connection Timeout": str(req.connection_timeout),
    }

    if req.auth_type == "sql":
        parts["UID"] = req.username or ""
        parts["PWD"] = req.password or ""
    elif req.auth_type == "windows":
        parts["Trusted_Connection"] = "yes"
    elif req.auth_type == "aad_default":
        parts["Authentication"] = "ActiveDirectoryDefault"
    elif req.auth_type == "aad_interactive":
        parts["Authentication"] = "ActiveDirectoryInteractive"
    elif req.auth_type == "aad_device":
        parts["Authentication"] = "ActiveDirectoryDeviceCode"

    return ";".join(f"{k}={v}" for k, v in parts.items())


@router.post("/connect")
def connect(req: ConnectRequest):
    conn_str = _build_connection_string(req)
    try:
        import mssql_python
        conn = mssql_python.connect(conn_str, autocommit=True)
    except Exception as exc:
        # Strip driver prefix for cleaner error messages
        msg = str(exc)
        if "[Microsoft]" in msg:
            msg = msg.split("]")[-1].strip(" []")
        raise HTTPException(status_code=400, detail=msg)

    session_id = session_manager.create_session(
        connection=conn,
        server=req.server,
        database=req.database,
        username=req.username or "(windows/aad)",
        auth_type=req.auth_type,
    )
    return {"session_id": session_id, "message": "Connected successfully"}


@router.delete("/disconnect/{session_id}")
def disconnect(session_id: str):
    removed = session_manager.remove(session_id)
    if not removed:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"message": "Disconnected"}


@router.get("/sessions")
def list_sessions():
    return {"sessions": session_manager.list_sessions()}
