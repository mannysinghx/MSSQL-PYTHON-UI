import React, { useState, useCallback } from 'react'
import { api, QueryResult } from './api/client'
import { ConnectionForm } from './components/ConnectionForm'
import { SchemaBrowser } from './components/SchemaBrowser'
import { QueryEditor } from './components/QueryEditor'
import { ResultsGrid } from './components/ResultsGrid'
import { s, colors } from './styles'

interface Connection {
  sessionId: string
  label: string
}

interface QueryTab {
  id: string
  label: string
  sql: string
  result: QueryResult | null
  error: string | null
  elapsed: number | null
  loading: boolean
}

let tabCounter = 1

function newTab(sql = ''): QueryTab {
  return { id: String(tabCounter++), label: `Query ${tabCounter - 1}`, sql, result: null, error: null, elapsed: null, loading: false }
}

type SidePanel = 'connect' | 'schema' | 'history'

export default function App() {
  const [connections, setConnections] = useState<Connection[]>([])
  const [activeConn, setActiveConn] = useState<string | null>(null)
  const [showConnForm, setShowConnForm] = useState(true)
  const [tabs, setTabs] = useState<QueryTab[]>([newTab('SELECT @@VERSION AS server_version;\n')])
  const [activeTab, setActiveTab] = useState<string>(tabs[0].id)
  const [sidePanel, setSidePanel] = useState<SidePanel>('connect')
  const [history, setHistory] = useState<string[]>([])

  const handleConnect = useCallback((sessionId: string, label: string) => {
    setConnections(prev => [...prev, { sessionId, label }])
    setActiveConn(sessionId)
    setShowConnForm(false)
    setSidePanel('schema')
  }, [])

  const handleDisconnect = useCallback(async (sessionId: string) => {
    await api.disconnect(sessionId).catch(() => {})
    setConnections(prev => prev.filter(c => c.sessionId !== sessionId))
    if (activeConn === sessionId) {
      const remaining = connections.filter(c => c.sessionId !== sessionId)
      setActiveConn(remaining.length > 0 ? remaining[remaining.length - 1].sessionId : null)
      if (remaining.length === 0) { setShowConnForm(true); setSidePanel('connect') }
    }
  }, [activeConn, connections])

  const getCurrentTab = () => tabs.find(t => t.id === activeTab)!

  const setTab = (id: string, updates: Partial<QueryTab>) => {
    setTabs(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
  }

  const runQuery = useCallback(async (sql: string) => {
    if (!activeConn || !sql) return
    const tabId = activeTab
    setTab(tabId, { loading: true, error: null, result: null })
    setHistory(prev => [sql, ...prev.filter(s => s !== sql)].slice(0, 50))
    const start = Date.now()
    try {
      const result = await api.query(activeConn, sql)
      setTab(tabId, { result, error: null, elapsed: Date.now() - start, loading: false })
    } catch (e: unknown) {
      setTab(tabId, { error: e instanceof Error ? e.message : 'Query failed', loading: false, elapsed: Date.now() - start })
    }
  }, [activeConn, activeTab])

  const addTab = () => {
    const t = newTab()
    setTabs(prev => [...prev, t])
    setActiveTab(t.id)
  }

  const closeTab = (id: string) => {
    if (tabs.length === 1) return
    const idx = tabs.findIndex(t => t.id === id)
    setTabs(prev => prev.filter(t => t.id !== id))
    if (activeTab === id) {
      const nextIdx = Math.max(0, idx - 1)
      setActiveTab(tabs.filter(t => t.id !== id)[nextIdx]?.id ?? tabs[0].id)
    }
  }

  const handleSelectTable = (table: string, schema: string) => {
    const sql = `SELECT TOP 100 * FROM [${schema}].[${table}];`
    const t = newTab(sql)
    t.label = table
    setTabs(prev => [...prev, t])
    setActiveTab(t.id)
    if (activeConn) runQuery(sql)
  }

  const currentTab = getCurrentTab()

  return (
    <div style={s.appShell}>
      {/* Sidebar */}
      <div style={s.sidebar}>
        {/* Sidebar tab switcher */}
        <div style={{ display: 'flex', borderBottom: `1px solid ${colors.border}` }}>
          {(['connect', 'schema', 'history'] as SidePanel[]).map(panel => (
            <div
              key={panel}
              style={sidePanel === panel ? s.sidebarTabActive : s.sidebarTab}
              onClick={() => setSidePanel(panel)}
            >
              {panel === 'connect' ? '⚡' : panel === 'schema' ? '🗂' : '📋'}
              {' '}{panel.charAt(0).toUpperCase() + panel.slice(1)}
            </div>
          ))}
        </div>

        {/* Sidebar content */}
        {sidePanel === 'connect' && (
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {/* Active connections */}
            {connections.length > 0 && (
              <div style={{ padding: '8px 12px' }}>
                <div style={s.schemaBrowserHeader}>Active Connections</div>
                {connections.map(c => (
                  <div
                    key={c.sessionId}
                    style={c.sessionId === activeConn ? s.connectionItemActive : s.connectionItem}
                    onClick={() => setActiveConn(c.sessionId)}
                  >
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.label}
                    </span>
                    <button
                      style={{ ...s.btnDanger, padding: '2px 6px', marginLeft: 8, fontSize: 10 }}
                      onClick={e => { e.stopPropagation(); handleDisconnect(c.sessionId) }}
                    >✕</button>
                  </div>
                ))}
              </div>
            )}
            {showConnForm || connections.length === 0
              ? <ConnectionForm onConnect={handleConnect} />
              : (
                <div style={{ padding: '8px 12px' }}>
                  <button style={s.btnPrimary} onClick={() => setShowConnForm(true)}>
                    + New Connection
                  </button>
                </div>
              )}
          </div>
        )}

        {sidePanel === 'schema' && activeConn && (
          <SchemaBrowser sessionId={activeConn} onSelectTable={handleSelectTable} />
        )}
        {sidePanel === 'schema' && !activeConn && (
          <div style={s.dim}>Connect to a database first</div>
        )}

        {sidePanel === 'history' && (
          <div style={s.historyList}>
            <div style={s.schemaBrowserHeader}>Recent Queries</div>
            {history.length === 0 && <div style={s.dim}>No queries yet</div>}
            {history.map((sql, i) => (
              <div
                key={i}
                style={s.historyItem}
                onClick={() => {
                  const t = newTab(sql)
                  setTabs(prev => [...prev, t])
                  setActiveTab(t.id)
                }}
                title={sql}
              >
                {sql.slice(0, 80)}{sql.length > 80 ? '…' : ''}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main area */}
      <div style={s.main}>
        {/* Top bar */}
        <div style={s.topBar}>
          <span style={s.appTitle}>SQLPad</span>
          <span style={s.appSubtitle}>for SQL Server</span>
          {activeConn && (
            <span style={{ ...s.appSubtitle, color: colors.success, marginLeft: 'auto' }}>
              ● {connections.find(c => c.sessionId === activeConn)?.label}
            </span>
          )}
          {!activeConn && (
            <span style={{ ...s.appSubtitle, color: colors.warning, marginLeft: 'auto' }}>
              Not connected
            </span>
          )}
        </div>

        {/* Query tabs */}
        <div style={s.tabBar}>
          {tabs.map(tab => (
            <div
              key={tab.id}
              style={tab.id === activeTab ? s.tabActive : s.tab}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.loading ? '⏳ ' : ''}{tab.label}
              {tabs.length > 1 && (
                <span
                  style={{ marginLeft: 8, opacity: 0.5 }}
                  onClick={e => { e.stopPropagation(); closeTab(tab.id) }}
                >×</span>
              )}
            </div>
          ))}
          <div style={{ ...s.tab, color: colors.accent, cursor: 'pointer' }} onClick={addTab}>+ New</div>
        </div>

        {/* Editor + results for the active tab */}
        <div style={s.workArea}>
          <QueryEditor
            key={currentTab.id}
            initialValue={currentTab.sql}
            onChange={sql => setTab(currentTab.id, { sql })}
            onRun={runQuery}
            loading={currentTab.loading}
          />
          <ResultsGrid
            result={currentTab.result}
            error={currentTab.error}
            elapsed={currentTab.elapsed}
            onExportCsv={() => {
              if (activeConn && currentTab.sql) {
                window.open(api.exportCsvUrl(activeConn, currentTab.sql), '_blank')
              }
            }}
            onExportJson={() => {
              if (activeConn && currentTab.sql) {
                window.open(api.exportJsonUrl(activeConn, currentTab.sql), '_blank')
              }
            }}
          />
        </div>
      </div>
    </div>
  )
}
