import React, { useMemo } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  FilterFn,
} from '@tanstack/react-table'
import { QueryResult } from '../api/client'
import { s } from '../styles'

interface Props {
  result: QueryResult | null
  error: string | null
  elapsed: number | null
  onExportCsv: () => void
  onExportJson: () => void
}

const fuzzyFilter: FilterFn<Record<string, unknown>> = (row, colId, val) => {
  const v = String(row.getValue(colId) ?? '').toLowerCase()
  return v.includes(String(val).toLowerCase())
}

export function ResultsGrid({ result, error, elapsed, onExportCsv, onExportJson }: Props) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = React.useState('')

  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(() => {
    if (!result) return []
    return result.columns.map(col => ({
      id: col.name,
      accessorKey: col.name,
      header: col.name,
      cell: info => {
        const v = info.getValue()
        if (v === null || v === undefined) return <span style={s.nullCell}>NULL</span>
        return String(v)
      },
    }))
  }, [result])

  const table = useReactTable({
    data: result?.rows ?? [],
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: fuzzyFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  if (error) {
    return (
      <div style={s.resultsArea}>
        <div style={s.errorBox}>
          <strong>Error</strong>
          <pre style={{ marginTop: 4, whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: 12 }}>{error}</pre>
        </div>
      </div>
    )
  }

  if (!result) {
    return (
      <div style={s.resultsArea}>
        <div style={s.resultsEmpty}>Run a query to see results</div>
      </div>
    )
  }

  if (result.columns.length === 0) {
    return (
      <div style={s.resultsArea}>
        <div style={s.resultsStatus}>
          Query OK — {result.rowcount} row{result.rowcount !== 1 ? 's' : ''} affected
          {elapsed != null ? ` in ${elapsed}ms` : ''}
        </div>
      </div>
    )
  }

  const displayRows = table.getRowModel().rows

  return (
    <div style={s.resultsArea}>
      <div style={s.resultsToolbar}>
        <div style={s.resultsStatus}>
          {result.rowcount} row{result.rowcount !== 1 ? 's' : ''}
          {result.truncated ? ' (truncated at 5,000)' : ''}
          {elapsed != null ? ` · ${elapsed}ms` : ''}
          {result.columns.length > 0 ? ` · ${result.columns.length} column${result.columns.length !== 1 ? 's' : ''}` : ''}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            style={{ ...s.input, padding: '3px 8px', fontSize: 12, width: 160 }}
            placeholder="Filter results…"
            value={globalFilter}
            onChange={e => setGlobalFilter(e.target.value)}
          />
          <button style={s.btnSmall} onClick={onExportCsv}>↓ CSV</button>
          <button style={s.btnSmall} onClick={onExportJson}>↓ JSON</button>
        </div>
      </div>
      <div style={s.tableWrapper}>
        <table style={s.table}>
          <thead>
            {table.getHeaderGroups().map(hg => (
              <tr key={hg.id}>
                {hg.headers.map(header => (
                  <th
                    key={header.id}
                    style={{ ...s.th, cursor: header.column.getCanSort() ? 'pointer' : 'default' }}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {header.column.getIsSorted() === 'asc' ? ' ▲' : header.column.getIsSorted() === 'desc' ? ' ▼' : ''}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {displayRows.map((row, ri) => (
              <tr key={row.id} style={ri % 2 === 0 ? s.trEven : s.trOdd}>
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} style={s.td}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
