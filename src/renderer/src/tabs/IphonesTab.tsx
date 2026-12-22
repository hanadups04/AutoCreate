import { useEffect, useRef } from 'react'
import { Smartphone, WifiOff } from 'lucide-react'
import type { Device, LogEntry } from '@shared/types'
import { locationLabel, useAppStore } from '../store/useAppStore'
import { Card, CardHeader, Empty, SectionTitle } from '../components/ui/Card'
import { Badge, type Tone } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Collapsible } from '../components/ui/Collapsible'
import { cx, shortUdid, time } from '../lib'

const EMPTY: LogEntry[] = []

const connTone: Record<Device['connection'], Tone> = { connected: 'ok', disconnected: 'bad', busy: 'warn' }
const levelColor: Record<LogEntry['level'], string> = {
  info: 'text-muted',
  warn: 'text-warn',
  error: 'text-bad',
  success: 'text-ok'
}

function ActivityLog({ deviceId }: { deviceId: string }) {
  const logs = useAppStore((s) => s.logs[deviceId] ?? EMPTY)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (el) el.scrollTop = el.scrollHeight
  }, [logs.length])
  return (
    <div ref={ref} className="max-h-56 overflow-y-auto px-3 py-2 font-mono text-xs leading-relaxed">
      {logs.length === 0 && <div className="text-muted">No activity yet.</div>}
      {logs.map((l) => (
        <div key={l.id} className="flex gap-3">
          <span className="shrink-0 text-muted/60">{time(l.ts)}</span>
          <span className={cx('break-words', levelColor[l.level])}>{l.message}</span>
        </div>
      ))}
    </div>
  )
}

function DeviceCard({ d }: { d: Device }) {
  const providers = useAppStore((s) => s.vpnProviders)
  const busy = useAppStore((s) => s.busy[`vpnOff:${d.id}`])
  const run = useAppStore((s) => s.run)
  const count = useAppStore((s) => (s.logs[d.id] ?? EMPTY).length)

  return (
    <Card>
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-muted" />
            {d.name}
          </span>
        }
        subtitle={`${d.model} · UDID ${shortUdid(d.udid)}`}
        right={
          <Badge tone={connTone[d.connection]} dot>
            {d.connection}
          </Badge>
        }
      />
      <div className="mb-3 grid grid-cols-3 gap-3 text-sm">
        <Info label="iOS version" value={d.iosVersion} />
        <Info
          label="VPN"
          value={d.vpnConnected ? locationLabel(providers, d.vpnLocationId) : 'Off'}
          tone={d.vpnConnected ? 'text-ok' : 'text-muted'}
        />
        <Info label="Exit IP" value={d.exitIp ?? '—'} mono />
      </div>
      <div className="mb-3 flex justify-end">
        <Button
          size="sm"
          variant="danger"
          loading={busy}
          disabled={!d.vpnConnected || d.connection !== 'connected'}
          onClick={() => run(`vpnOff:${d.id}`, () => window.api.invoke('devices:vpnOff', { deviceId: d.id }))}
        >
          <WifiOff className="h-3.5 w-3.5" /> Turn off VPN
        </Button>
      </div>
      <Collapsible title="Activity log" right={<span className="text-xs text-muted">{count} entries</span>}>
        <ActivityLog deviceId={d.id} />
      </Collapsible>
    </Card>
  )
}

function Info({ label, value, tone, mono }: { label: string; value: string; tone?: string; mono?: boolean }) {
  return (
    <div className="rounded-lg bg-surface px-3 py-2">
      <div className="text-xs text-muted">{label}</div>
      <div className={cx('truncate font-medium', tone, mono && 'font-mono text-xs leading-5')}>{value}</div>
    </div>
  )
}

export function IphonesTab() {
  const devices = useAppStore((s) => s.devices)
  return (
    <div>
      <SectionTitle>Connected iPhones ({devices.length})</SectionTitle>
      {devices.length === 0 ? (
        <Empty>No iPhones detected. Check the USB cable and Apple Mobile Device Support.</Empty>
      ) : (
        <div className="space-y-4">
          {devices.map((d) => (
            <DeviceCard key={d.id} d={d} />
          ))}
        </div>
      )}
    </div>
  )
}
