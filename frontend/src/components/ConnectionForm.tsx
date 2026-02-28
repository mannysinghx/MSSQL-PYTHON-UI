import React, { useState } from 'react'
import { api, ConnectParams } from '../api/client'
import { s } from '../styles'

interface Props {
  onConnect: (sessionId: string, label: string) => void
}

const AUTH_TYPES = [
  { value: 'sql', label: 'SQL Server Login' },
  { value: 'windows', label: 'Windows Authentication' },
  { value: 'aad_default', label: 'Azure AD — Default Credential' },
  { value: 'aad_interactive', label: 'Azure AD — Interactive Browser' },
  { value: 'aad_device', label: 'Azure AD — Device Code' },
]

export function ConnectionForm({ onConnect }: Props) {
  const [form, setForm] = useState<ConnectParams>({
    server: '',
    database: 'master',
    username: '',
    password: '',
    auth_type: 'sql',
    port: 1433,
    encrypt: true,
    trust_server_certificate: false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = (key: keyof ConnectParams, value: unknown) =>
    setForm(f => ({ ...f, [key]: value }))

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await api.connect(form)
      onConnect(res.session_id, `${form.server}/${form.database}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Connection failed')
    } finally {
      setLoading(false)
    }
  }

  const showCreds = form.auth_type === 'sql'

  return (
    <form onSubmit={handleConnect} style={s.form}>
      <h2 style={s.formTitle}>Connect to SQL Server</h2>

      <label style={s.label}>Server / Hostname</label>
      <input style={s.input} value={form.server} onChange={e => set('server', e.target.value)}
        placeholder="localhost or server.database.windows.net" required />

      <div style={{ display: 'flex', gap: 8 }}>
        <div style={{ flex: 3 }}>
          <label style={s.label}>Database</label>
          <input style={s.input} value={form.database} onChange={e => set('database', e.target.value)}
            placeholder="master" required />
        </div>
        <div style={{ flex: 1 }}>
          <label style={s.label}>Port</label>
          <input style={s.input} type="number" value={form.port}
            onChange={e => set('port', Number(e.target.value))} />
        </div>
      </div>

      <label style={s.label}>Authentication</label>
      <select style={s.select} value={form.auth_type}
        onChange={e => set('auth_type', e.target.value as ConnectParams['auth_type'])}>
        {AUTH_TYPES.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
      </select>

      {showCreds && (
        <>
          <label style={s.label}>Username</label>
          <input style={s.input} value={form.username} onChange={e => set('username', e.target.value)}
            placeholder="sa" autoComplete="username" />
          <label style={s.label}>Password</label>
          <input style={s.input} type="password" value={form.password}
            onChange={e => set('password', e.target.value)} autoComplete="current-password" />
        </>
      )}

      <div style={{ display: 'flex', gap: 16, marginTop: 4, marginBottom: 8 }}>
        <label style={{ ...s.label, display: 'flex', alignItems: 'center', gap: 6, margin: 0 }}>
          <input type="checkbox" checked={form.encrypt}
            onChange={e => set('encrypt', e.target.checked)} />
          Encrypt
        </label>
        <label style={{ ...s.label, display: 'flex', alignItems: 'center', gap: 6, margin: 0 }}>
          <input type="checkbox" checked={form.trust_server_certificate}
            onChange={e => set('trust_server_certificate', e.target.checked)} />
          Trust Certificate
        </label>
      </div>

      {error && <div style={s.error}>{error}</div>}

      <button style={s.btnPrimary} type="submit" disabled={loading}>
        {loading ? 'Connecting…' : 'Connect'}
      </button>
    </form>
  )
}
