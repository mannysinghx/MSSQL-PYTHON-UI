const BASE = '/api'

async function req<T>(method: string, path: string, body?: unknown, params?: Record<string, string>): Promise<T> {
  let url = `${BASE}${path}`
  if (params) {
    const qs = new URLSearchParams(params)
    url += `?${qs}`
  }
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail ?? 'Request failed')
  }
  return res.json()
}

export interface ConnectParams {
  server: string
  database: string
  username?: string
  password?: string
  auth_type: 'sql' | 'windows' | 'aad_default' | 'aad_interactive' | 'aad_device'
  port?: number
  encrypt?: boolean
  trust_server_certificate?: boolean
}

export interface ColumnMeta {
  name: string
  type_code: string
  nullable: boolean
}

export interface QueryResult {
  columns: ColumnMeta[]
  rows: Record<string, unknown>[]
  rowcount: number
  elapsed_ms: number
  truncated: boolean
}

export interface TableRow {
  TABLE_CAT: string
  TABLE_SCHEM: string
  TABLE_NAME: string
  TABLE_TYPE: string
}

export interface ColumnRow {
  COLUMN_NAME: string
  TYPE_NAME: string
  NULLABLE: number
  COLUMN_SIZE: number
}

export const api = {
  connect: (params: ConnectParams) =>
    req<{ session_id: string; message: string }>('POST', '/connect', params),

  disconnect: (sessionId: string) =>
    req<{ message: string }>('DELETE', `/disconnect/${sessionId}`),

  sessions: () =>
    req<{ sessions: unknown[] }>('GET', '/sessions'),

  query: (session_id: string, sql: string, params?: unknown[]) =>
    req<QueryResult>('POST', '/query', { session_id, sql, params, max_rows: 5000 }),

  databases: (session_id: string) =>
    req<{ databases: string[] }>('GET', '/schema/databases', undefined, { session_id }),

  tables: (session_id: string, schema?: string) =>
    req<{ tables: TableRow[] }>('GET', '/schema/tables', undefined, {
      session_id,
      ...(schema ? { schema } : {}),
    }),

  columns: (session_id: string, table: string, schema?: string) =>
    req<{ columns: ColumnRow[] }>('GET', '/schema/columns', undefined, {
      session_id,
      table,
      ...(schema ? { schema } : {}),
    }),

  procedures: (session_id: string) =>
    req<{ procedures: unknown[] }>('GET', '/schema/procedures', undefined, { session_id }),

  serverInfo: (session_id: string) =>
    req<{ version: string; server_name: string; current_db: string }>(
      'GET', '/schema/server_info', undefined, { session_id }),

  exportCsvUrl: (session_id: string, sql: string) =>
    `${BASE}/export/csv?session_id=${encodeURIComponent(session_id)}&sql=${encodeURIComponent(sql)}`,

  exportJsonUrl: (session_id: string, sql: string) =>
    `${BASE}/export/json?session_id=${encodeURIComponent(session_id)}&sql=${encodeURIComponent(sql)}`,
}
