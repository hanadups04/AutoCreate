import { useState } from 'react'
import { Shield } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { Card, Empty, SectionTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { cx } from '../lib'

export function VpnTab() {
  const providers = useAppStore((s) => s.vpnProviders)
  const devices = useAppStore((s) => s.devices)
  const [active, setActive] = useState(providers[0]?.id ?? '')
  const provider = providers.find((p) => p.id === active) ?? providers[0]

  if (!provider) return <Empty>No VPN providers configured.</Empty>

  const inUse = (locId: string) => devices.filter((d) => d.vpnConnected && d.vpnLocationId === locId).map((d) => d.name)

  return (
    <div>
      <SectionTitle>VPN providers</SectionTitle>
      <div className="mb-4 flex flex-wrap gap-2">
        {providers.map((p) => (
          <button
            key={p.id}
            onClick={() => setActive(p.id)}
            className={cx(
              'flex items-center gap-2 rounded-lg border px-3 py-2 text-sm',
              p.id === provider.id ? 'border-accent bg-accent-soft text-text' : 'border-line bg-panel text-muted hover:text-text'
            )}
          >
            <Shield className="h-4 w-4" /> {p.name}
            <span className="text-xs text-muted">{p.locations.length}</span>
          </button>
        ))}
      </div>
      <Card className="p-0">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-muted">
            <tr className="border-b border-line">
              <th className="px-4 py-3 font-medium">City</th>
              <th className="px-4 py-3 font-medium">Country</th>
              <th className="px-4 py-3 font-medium">Shortcut</th>
              <th className="px-4 py-3 text-right font-medium">Latency</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {provider.locations.map((l) => {
              const users = inUse(l.id)
              return (
                <tr key={l.id} className="border-b border-line/60 last:border-0">
                  <td className="px-4 py-3 font-medium">{l.city}</td>
                  <td className="px-4 py-3 text-muted">{l.country}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{l.shortcutName}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{l.latencyMs != null ? `${l.latencyMs} ms` : '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={l.available ? 'ok' : 'bad'} dot>
                        {l.available ? 'available' : 'unavailable'}
                      </Badge>
                      {users.length > 0 && <Badge tone="accent">in use: {users.join(', ')}</Badge>}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
