"""
Schema introspection routes using mssql-python catalog functions:
  GET /api/schema/tables
  GET /api/schema/columns
  GET /api/schema/primary_keys
  GET /api/schema/foreign_keys
  GET /api/schema/procedures
  GET /api/schema/databases
  GET /api/schema/server_info
"""

from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from session_manager import session_manager

router = APIRouter()


def _rows_to_list(cursor) -> list:
    if cursor.description is None:
        return []
    col_names = [col[0] for col in cursor.description]
    rows = []
    for row in cursor.fetchall():
        rows.append({col_names[i]: (v if v is not None else None) for i, v in enumerate(row)})
    cursor.close()
    return rows


@router.get("/schema/databases")
def list_databases(session_id: str = Query(...)):
    info = session_manager.get(session_id)
    if not info:
        raise HTTPException(status_code=404, detail="Session not found")
    try:
        cursor = info.connection.cursor()
        cursor.execute("SELECT name FROM sys.databases ORDER BY name")
        names = [row[0] for row in cursor.fetchall()]
        cursor.close()
        return {"databases": names}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/schema/tables")
def list_tables(
    session_id: str = Query(...),
    schema: Optional[str] = Query(None),
    table_type: Optional[str] = Query(None, description="TABLE, VIEW, etc."),
):
    info = session_manager.get(session_id)
    if not info:
        raise HTTPException(status_code=404, detail="Session not found")
    try:
        cursor = info.connection.cursor()
        cursor.tables(schema=schema, tableType=table_type or "TABLE,VIEW")
        rows = _rows_to_list(cursor)
        return {"tables": rows}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/schema/columns")
def list_columns(
    session_id: str = Query(...),
    table: str = Query(...),
    schema: Optional[str] = Query(None),
):
    info = session_manager.get(session_id)
    if not info:
        raise HTTPException(status_code=404, detail="Session not found")
    try:
        cursor = info.connection.cursor()
        cursor.columns(table=table, schema=schema)
        rows = _rows_to_list(cursor)
        return {"columns": rows}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/schema/primary_keys")
def list_primary_keys(
    session_id: str = Query(...),
    table: str = Query(...),
    schema: Optional[str] = Query(None),
):
    info = session_manager.get(session_id)
    if not info:
        raise HTTPException(status_code=404, detail="Session not found")
    try:
        cursor = info.connection.cursor()
        cursor.primaryKeys(table=table, schema=schema)
        rows = _rows_to_list(cursor)
        return {"primary_keys": rows}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/schema/foreign_keys")
def list_foreign_keys(
    session_id: str = Query(...),
    table: str = Query(...),
    schema: Optional[str] = Query(None),
):
    info = session_manager.get(session_id)
    if not info:
        raise HTTPException(status_code=404, detail="Session not found")
    try:
        cursor = info.connection.cursor()
        cursor.foreignKeys(foreignTable=table, foreignSchema=schema)
        rows = _rows_to_list(cursor)
        return {"foreign_keys": rows}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/schema/procedures")
def list_procedures(
    session_id: str = Query(...),
    schema: Optional[str] = Query(None),
):
    info = session_manager.get(session_id)
    if not info:
        raise HTTPException(status_code=404, detail="Session not found")
    try:
        cursor = info.connection.cursor()
        cursor.procedures(schema=schema)
        rows = _rows_to_list(cursor)
        return {"procedures": rows}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/schema/server_info")
def server_info(session_id: str = Query(...)):
    info = session_manager.get(session_id)
    if not info:
        raise HTTPException(status_code=404, detail="Session not found")
    try:
        cursor = info.connection.cursor()
        cursor.execute("SELECT @@VERSION AS version, @@SERVERNAME AS server_name, DB_NAME() AS current_db")
        row = cursor.fetchone()
        cursor.close()
        return {
            "version": row[0] if row else None,
            "server_name": row[1] if row else None,
            "current_db": row[2] if row else None,
        }
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))
