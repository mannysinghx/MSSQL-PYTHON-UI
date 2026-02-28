"""
Query execution routes:
  POST /api/query - execute SQL, return rows + column metadata
"""

import time
from typing import Any, List, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from session_manager import session_manager

router = APIRouter()


class QueryRequest(BaseModel):
    session_id: str
    sql: str
    params: Optional[List[Any]] = None
    max_rows: int = 5000  # safety cap — prevent huge accidental fetches


def _serialize_value(v: Any) -> Any:
    """Convert Python DB types to JSON-serializable values."""
    if v is None:
        return None
    # datetime, date, time → ISO string
    if hasattr(v, "isoformat"):
        return v.isoformat()
    # Decimal → float
    try:
        from decimal import Decimal
        if isinstance(v, Decimal):
            return float(v)
    except ImportError:
        pass
    # bytes → hex string
    if isinstance(v, (bytes, bytearray)):
        return v.hex()
    return v


@router.post("/query")
def execute_query(req: QueryRequest):
    info = session_manager.get(req.session_id)
    if not info:
        raise HTTPException(status_code=404, detail="Session not found or expired")

    conn = info.connection
    start = time.perf_counter()

    try:
        cursor = conn.cursor()
        if req.params:
            cursor.execute(req.sql, req.params)
        else:
            cursor.execute(req.sql)

        elapsed_ms = round((time.perf_counter() - start) * 1000, 2)

        # Non-SELECT: commit and return rowcount
        if cursor.description is None:
            rowcount = cursor.rowcount
            cursor.close()
            return {
                "columns": [],
                "rows": [],
                "rowcount": rowcount,
                "elapsed_ms": elapsed_ms,
                "truncated": False,
            }

        # Extract column metadata
        columns = [
            {
                "name": col[0],
                "type_code": str(col[1]),
                "display_size": col[2],
                "internal_size": col[3],
                "precision": col[4],
                "scale": col[5],
                "nullable": col[6],
            }
            for col in cursor.description
        ]

        col_names = [col["name"] for col in columns]

        # Fetch with safety cap
        rows_raw = cursor.fetchmany(req.max_rows)
        truncated = len(rows_raw) == req.max_rows

        rows = [
            {col_names[i]: _serialize_value(val) for i, val in enumerate(row)}
            for row in rows_raw
        ]

        cursor.close()

        return {
            "columns": columns,
            "rows": rows,
            "rowcount": len(rows),
            "elapsed_ms": elapsed_ms,
            "truncated": truncated,
        }

    except Exception as exc:
        msg = str(exc)
        if "[Microsoft]" in msg:
            msg = msg.split("]")[-1].strip(" []")
        raise HTTPException(status_code=400, detail=msg)
