"""
Import / Export routes:
  POST /api/import/csv  - upload CSV, bulk-copy into table
  GET  /api/export/csv  - stream query results as CSV download
  GET  /api/export/json - stream query results as JSON download
"""

import csv
import io
import json
from typing import Any

from fastapi import APIRouter, HTTPException, Query, UploadFile, File
from fastapi.responses import StreamingResponse

from session_manager import session_manager

router = APIRouter()


def _serialize_value(v: Any) -> Any:
    if v is None:
        return None
    if hasattr(v, "isoformat"):
        return v.isoformat()
    try:
        from decimal import Decimal
        if isinstance(v, Decimal):
            return float(v)
    except ImportError:
        pass
    if isinstance(v, (bytes, bytearray)):
        return v.hex()
    return v


@router.post("/import/csv")
async def import_csv(
    session_id: str = Query(...),
    table_name: str = Query(..., description="Target table name, e.g. dbo.MyTable"),
    has_header: bool = Query(True, description="First row is a header row"),
    file: UploadFile = File(...),
):
    """Upload a CSV file and bulk-copy rows into the named table."""
    info = session_manager.get(session_id)
    if not info:
        raise HTTPException(status_code=404, detail="Session not found")

    content = await file.read()
    text = content.decode("utf-8-sig")  # handle BOM
    reader = csv.reader(io.StringIO(text))
    rows_list = list(reader)

    if not rows_list:
        return {"rows_inserted": 0}

    if has_header:
        rows_list = rows_list[1:]  # skip header row

    if not rows_list:
        return {"rows_inserted": 0}

    try:
        cursor = info.connection.cursor()
        cursor.bulkcopy(table_name, rows_list)
        cursor.close()
        return {"rows_inserted": len(rows_list), "table": table_name}
    except Exception as exc:
        msg = str(exc)
        if "[Microsoft]" in msg:
            msg = msg.split("]")[-1].strip(" []")
        raise HTTPException(status_code=400, detail=msg)


@router.get("/export/csv")
def export_csv(
    session_id: str = Query(...),
    sql: str = Query(...),
    filename: str = Query("export.csv"),
):
    """Execute a SELECT and stream the results as a CSV download."""
    info = session_manager.get(session_id)
    if not info:
        raise HTTPException(status_code=404, detail="Session not found")

    def generate():
        try:
            cursor = info.connection.cursor()
            cursor.execute(sql)
            if cursor.description is None:
                return
            col_names = [col[0] for col in cursor.description]
            buf = io.StringIO()
            writer = csv.writer(buf)
            writer.writerow(col_names)
            yield buf.getvalue()
            buf.truncate(0)
            buf.seek(0)

            while True:
                rows = cursor.fetchmany(1000)
                if not rows:
                    break
                for row in rows:
                    writer.writerow([_serialize_value(v) for v in row])
                yield buf.getvalue()
                buf.truncate(0)
                buf.seek(0)
            cursor.close()
        except Exception as exc:
            yield f"ERROR: {exc}\n"

    return StreamingResponse(
        generate(),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/export/json")
def export_json(
    session_id: str = Query(...),
    sql: str = Query(...),
    filename: str = Query("export.json"),
):
    """Execute a SELECT and stream the results as a JSON download."""
    info = session_manager.get(session_id)
    if not info:
        raise HTTPException(status_code=404, detail="Session not found")

    def generate():
        try:
            cursor = info.connection.cursor()
            cursor.execute(sql)
            if cursor.description is None:
                yield "[]"
                return
            col_names = [col[0] for col in cursor.description]
            yield "[\n"
            first = True
            while True:
                rows = cursor.fetchmany(500)
                if not rows:
                    break
                for row in rows:
                    obj = {col_names[i]: _serialize_value(v) for i, v in enumerate(row)}
                    prefix = "" if first else ",\n"
                    yield prefix + json.dumps(obj)
                    first = False
            yield "\n]"
            cursor.close()
        except Exception as exc:
            yield json.dumps({"error": str(exc)})

    return StreamingResponse(
        generate(),
        media_type="application/json",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
