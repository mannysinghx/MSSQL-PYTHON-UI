import React, { useEffect, useState } from 'react'
import { api, TableRow, ColumnRow } from '../api/client'
import { s } from '../styles'

interface Props {
  sessionId: string
  onSelectTable: (table: string, schema: string) => void
}

interface TableNode {
  schema: string
  name: string
  type: string
  expanded: boolean
  columns?: ColumnRow[]
}

export function SchemaBrowser({ sessionId, onSelectTable }: Props) {
  const [tables, setTables] = useState<TableNode[]>([])
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    api.tables(sessionId)
      .then(res => {
        setTables(
          res.tables.map((t: TableRow) => ({
            schema: t.TABLE_SCHEM,
            name: t.TABLE_NAME,
            type: t.TABLE_TYPE,
            expanded: false,
          })),
        )
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [sessionId])

  const toggle = async (idx: number) => {
    const t = tables[idx]
    if (t.expanded) {
      setTables(prev => prev.map((x, i) => i === idx ? { ...x, expanded: false } : x))
      return
    }
    if (!t.columns) {
      const res = await api.columns(sessionId, t.name, t.schema)
      setTables(prev => prev.map((x, i) =>
        i === idx ? { ...x, expanded: true, columns: res.columns } : x))
    } else {
      setTables(prev => prev.map((x, i) => i === idx ? { ...x, expanded: true } : x))
    }
  }

  const filtered = tables.filter(t =>
    `${t.schema}.${t.name}`.toLowerCase().includes(filter.toLowerCase()))

  const views = filtered.filter(t => t.type === 'VIEW')
  const tbls = filtered.filter(t => t.type !== 'VIEW')

  const renderGroup = (label: string, items: typeof filtered) => (
    items.length > 0 && (
      <div key={label}>
        <div style={s.schemaGroupHeader}>{label} ({items.length})</div>
        {items.map((t, i) => {
          const idx = tables.indexOf(t)
          return (
            <div key={`${t.schema}.${t.name}`}>
              <div
                style={s.schemaItem}
                onClick={() => toggle(idx)}
                onDoubleClick={() => onSelectTable(t.name, t.schema)}
                title="Double-click to query"
              >
                <span style={s.schemaIcon}>{t.expanded ? '▼' : '▶'}</span>
                <span style={s.schemaName}>{t.schema}.{t.name}</span>
              </div>
              {t.expanded && t.columns && (
                <div style={s.columnList}>
                  {t.columns.map(c => (
                    <div key={c.COLUMN_NAME} style={s.columnItem}>
                      <span style={s.columnName}>{c.COLUMN_NAME}</span>
                      <span style={s.columnType}>{c.TYPE_NAME}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    )
  )

  return (
    <div style={s.schemaBrowser}>
      <div style={s.schemaBrowserHeader}>Schema</div>
      <input
        style={{ ...s.input, margin: '4px 8px', width: 'calc(100% - 16px)', fontSize: 12 }}
        placeholder="Filter tables…"
        value={filter}
        onChange={e => setFilter(e.target.value)}
      />
      {loading && <div style={s.dim}>Loading…</div>}
      {error && <div style={{ ...s.dim, color: '#f85149' }}>{error}</div>}
      <div style={s.schemaList}>
        {renderGroup('Tables', tbls)}
        {renderGroup('Views', views)}
      </div>
    </div>
  )
}
