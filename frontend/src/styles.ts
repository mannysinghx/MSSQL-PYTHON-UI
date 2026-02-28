import React from 'react'

type CSS = React.CSSProperties

export const colors = {
  bg: '#0d1117',
  bgPanel: '#161b22',
  bgItem: '#21262d',
  bgItemHover: '#30363d',
  border: '#30363d',
  text: '#e6edf3',
  textDim: '#8b949e',
  accent: '#58a6ff',
  accentHover: '#79c0ff',
  danger: '#f85149',
  success: '#3fb950',
  warning: '#d29922',
}

export const s: Record<string, CSS> = {
  // Layout
  appShell: { display: 'flex', height: '100vh', overflow: 'hidden', background: colors.bg, color: colors.text },
  sidebar: { width: 260, minWidth: 200, maxWidth: 340, background: colors.bgPanel, borderRight: `1px solid ${colors.border}`, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  main: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  topBar: { background: colors.bgPanel, borderBottom: `1px solid ${colors.border}`, padding: '0 16px', height: 48, display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 },
  workArea: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },

  // Sidebar tabs
  sidebarTab: { flex: 1, padding: '10px 8px', textAlign: 'center', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: colors.textDim, borderBottom: `2px solid transparent`, userSelect: 'none' },
  sidebarTabActive: { flex: 1, padding: '10px 8px', textAlign: 'center', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: colors.accent, borderBottom: `2px solid ${colors.accent}`, userSelect: 'none' },

  // Schema browser
  schemaBrowser: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  schemaBrowserHeader: { padding: '10px 12px 4px', fontSize: 11, fontWeight: 700, color: colors.textDim, textTransform: 'uppercase', letterSpacing: 1 },
  schemaList: { flex: 1, overflowY: 'auto', paddingBottom: 8 },
  schemaGroupHeader: { padding: '6px 12px 2px', fontSize: 10, fontWeight: 700, color: colors.textDim, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 4 },
  schemaItem: { display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px', cursor: 'pointer', fontSize: 12 },
  schemaIcon: { fontSize: 9, color: colors.textDim, width: 10 },
  schemaName: { flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  columnList: { paddingLeft: 28, paddingBottom: 4 },
  columnItem: { display: 'flex', justifyContent: 'space-between', padding: '1px 12px 1px 0', fontSize: 11 },
  columnName: { color: colors.text, flex: 1 },
  columnType: { color: colors.textDim, fontSize: 10, marginLeft: 8 },

  // Query history
  historyList: { flex: 1, overflowY: 'auto', padding: '4px 0' },
  historyItem: { padding: '6px 12px', cursor: 'pointer', fontSize: 11, borderBottom: `1px solid ${colors.border}`, color: colors.textDim },

  // Editor
  editorContainer: { display: 'flex', flexDirection: 'column', height: 240, borderBottom: `1px solid ${colors.border}`, flexShrink: 0 },
  editorToolbar: { display: 'flex', alignItems: 'center', gap: 12, padding: '4px 12px', background: colors.bgPanel, borderBottom: `1px solid ${colors.border}` },
  editor: { flex: 1, overflow: 'hidden' },

  // Results
  resultsArea: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  resultsToolbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 12px', background: colors.bgPanel, borderBottom: `1px solid ${colors.border}`, flexShrink: 0 },
  resultsStatus: { fontSize: 12, color: colors.textDim },
  resultsEmpty: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: colors.textDim, fontSize: 14 },
  tableWrapper: { flex: 1, overflow: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 12, fontFamily: "'JetBrains Mono', 'Fira Code', monospace" },
  th: { padding: '6px 10px', textAlign: 'left', background: colors.bgPanel, borderBottom: `1px solid ${colors.border}`, color: colors.textDim, fontWeight: 600, fontSize: 11, whiteSpace: 'nowrap', position: 'sticky', top: 0 },
  td: { padding: '4px 10px', borderBottom: `1px solid ${colors.border}`, whiteSpace: 'nowrap', maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis' },
  trEven: { background: colors.bg },
  trOdd: { background: colors.bgPanel },
  nullCell: { color: colors.textDim, fontStyle: 'italic' },

  // Connection panel
  connectionPanel: { padding: 16, overflowY: 'auto' as const },
  connectionItem: { padding: '8px 12px', marginBottom: 4, background: colors.bgItem, borderRadius: 6, cursor: 'pointer', border: `1px solid ${colors.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 },
  connectionItemActive: { padding: '8px 12px', marginBottom: 4, background: colors.bgItemHover, borderRadius: 6, cursor: 'pointer', border: `1px solid ${colors.accent}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 },

  // Forms
  form: { display: 'flex', flexDirection: 'column', gap: 8, padding: 20 },
  formTitle: { fontSize: 16, fontWeight: 700, marginBottom: 8, color: colors.text },
  label: { fontSize: 11, fontWeight: 600, color: colors.textDim, textTransform: 'uppercase' as const, letterSpacing: 0.5, marginBottom: 2 },
  input: {
    background: colors.bgItem, border: `1px solid ${colors.border}`, borderRadius: 6,
    color: colors.text, padding: '7px 10px', fontSize: 13, width: '100%',
    outline: 'none',
  },
  select: {
    background: colors.bgItem, border: `1px solid ${colors.border}`, borderRadius: 6,
    color: colors.text, padding: '7px 10px', fontSize: 13, width: '100%', outline: 'none',
  },
  error: { background: '#3d1a1a', border: `1px solid ${colors.danger}`, borderRadius: 6, padding: '8px 12px', color: colors.danger, fontSize: 12 },
  errorBox: { margin: 16, background: '#3d1a1a', border: `1px solid ${colors.danger}`, borderRadius: 6, padding: 12, color: colors.danger, fontSize: 13 },

  // Buttons
  btnPrimary: {
    background: colors.accent, color: '#0d1117', border: 'none', borderRadius: 6,
    padding: '9px 18px', fontWeight: 700, fontSize: 13, cursor: 'pointer',
  },
  btnDanger: {
    background: 'transparent', color: colors.danger, border: `1px solid ${colors.danger}`, borderRadius: 6,
    padding: '4px 10px', fontSize: 12, cursor: 'pointer',
  },
  btnRun: {
    background: colors.success, color: '#0d1117', border: 'none', borderRadius: 6,
    padding: '5px 16px', fontWeight: 700, fontSize: 13, cursor: 'pointer',
  },
  btnSmall: {
    background: colors.bgItem, color: colors.text, border: `1px solid ${colors.border}`, borderRadius: 6,
    padding: '4px 10px', fontSize: 12, cursor: 'pointer',
  },

  // Misc
  dim: { color: colors.textDim, fontSize: 12, padding: '4px 12px' },
  appTitle: { fontWeight: 800, fontSize: 15, color: colors.text, letterSpacing: 0.3 },
  appSubtitle: { fontSize: 11, color: colors.textDim },
  tabBar: { display: 'flex', borderBottom: `1px solid ${colors.border}`, overflowX: 'auto' as const },
  tab: { padding: '8px 16px', cursor: 'pointer', fontSize: 12, color: colors.textDim, borderBottom: '2px solid transparent', whiteSpace: 'nowrap', userSelect: 'none' },
  tabActive: { padding: '8px 16px', cursor: 'pointer', fontSize: 12, color: colors.accent, borderBottom: `2px solid ${colors.accent}`, whiteSpace: 'nowrap', userSelect: 'none' },
}
