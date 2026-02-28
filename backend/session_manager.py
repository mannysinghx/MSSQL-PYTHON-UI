"""
Session manager for mssql-python GUI backend.
Tracks active database connections keyed by session UUID.
"""

import threading
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Dict, Optional


@dataclass
class SessionInfo:
    session_id: str
    connection: Any  # mssql_python Connection
    server: str
    database: str
    username: str
    auth_type: str
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    last_used: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


class SessionManager:
    """Thread-safe registry of active DB connections."""

    def __init__(self) -> None:
        self._sessions: Dict[str, SessionInfo] = {}
        self._lock = threading.Lock()

    def create_session(
        self,
        connection: Any,
        server: str,
        database: str,
        username: str,
        auth_type: str,
    ) -> str:
        session_id = str(uuid.uuid4())
        info = SessionInfo(
            session_id=session_id,
            connection=connection,
            server=server,
            database=database,
            username=username,
            auth_type=auth_type,
        )
        with self._lock:
            self._sessions[session_id] = info
        return session_id

    def get(self, session_id: str) -> Optional[SessionInfo]:
        with self._lock:
            info = self._sessions.get(session_id)
            if info:
                info.last_used = datetime.now(timezone.utc)
            return info

    def remove(self, session_id: str) -> bool:
        with self._lock:
            info = self._sessions.pop(session_id, None)
            if info:
                try:
                    info.connection.close()
                except Exception:
                    pass
                return True
            return False

    def list_sessions(self) -> list:
        with self._lock:
            return [
                {
                    "session_id": s.session_id,
                    "server": s.server,
                    "database": s.database,
                    "username": s.username,
                    "auth_type": s.auth_type,
                    "created_at": s.created_at.isoformat(),
                    "last_used": s.last_used.isoformat(),
                }
                for s in self._sessions.values()
            ]

    def close_all(self) -> None:
        with self._lock:
            for info in list(self._sessions.values()):
                try:
                    info.connection.close()
                except Exception:
                    pass
            self._sessions.clear()


# Global singleton
session_manager = SessionManager()
