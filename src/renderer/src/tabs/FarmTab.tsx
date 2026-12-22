import { Activity } from 'lucide-react'
import type { DeviceRunStatus, FarmDeviceStatus, StepId } from '@shared/types'
import { locationLabel, useAppStore, versionLabel } from '../store/useAppStore'
import { Card, CardHeader, Empty, SectionTitle } from '../components/ui/Card'
import { Badge, type Tone } from '../components/ui/Badge'
import { Progress } from '../components/ui/Progress'

const statusTone: Record<FarmDeviceStatus, Tone> = {
  idle: 'muted',
  running: 'accent',
  error: 'bad',
  stopped: 'warn',
  finished: 'ok'
}
const stepLabel: Record<StepId, string> = {
  install: 'Installing app',
  vpn: 'Connecting VPN',
  signup: 'Signing up',
  post: 'Posting'
}

export function FarmTab() {
  const { farm, devices, smsProviders, settings, vpnProviders, versions } = useAppStore()
  const sms = smsProviders.find((p) => p.id === settings?.smsProviderId)?.name ?? 'None'
  const runs = farm.devices

  return (
    <div>
      <SectionTitle right={<Badge tone={farm.running ? 'accent' : 'muted'} dot>{farm.running ? 'Running' : 'Idle'}</Badge>}>
        Farm
      </SectionTitle>
      {runs.length === 0 ? (
        <Empty>No run yet. Press Start in the sidebar to run on all connected iPhones.</Empty>
      ) : (
        <div className="space-y-4">
          {runs.map((r) => {
            const d = devices.find((x) => x.id === r.deviceId)
            if (!d) return null
            return <RunCard key={r.deviceId} r={r} name={d.name} rows={[
              ['SMS provider', sms],
              ['VPN city', locationLabel(vpnProviders, d.vpnLocationId)],
              ['Exit IP', d.exitIp ?? '—'],
              ['App version', versionLabel(versions, d.installedVersionId)]
            ]} posted={d.postedCount} target={d.postTarget} />
          })}
        </div>
      )}
    </div>
  )
}

function RunCard({ r, name, rows, posted, target }: {
  r: DeviceRunStatus
  name: string
  rows: [string, string][]
  posted: number
  target: number
}) {
  const attempts = r.success + r.failed
  const rate = attempts ? Math.round((r.success / attempts) * 100) : 0
  return (
    <Card>
      <CardHeader
        title={name}
        subtitle={
          <span className="flex items-center gap-1.5">
            <Activity className="h-3 w-3" />
            {r.currentStep ? stepLabel[r.currentStep] : r.status === 'finished' ? 'Done' : '—'}
          </span>
        }
        right={<Badge tone={statusTone[r.status]} dot>{r.status}</Badge>}
      />
      <div className="grid grid-cols-4 gap-3 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="rounded-lg bg-surface px-3 py-2">
            <div className="text-xs text-muted">{k}</div>
            <div className="truncate font-medium">{v}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-4 gap-3 text-center">
        <Metric label="Accounts OK" value={String(r.success)} className="text-ok" />
        <Metric label="Accounts failed" value={String(r.failed)} className="text-bad" />
        <Metric label="Success rate" value={`${rate}%`} />
        <Metric label="Avg step" value={r.avgStepMs ? `${(r.avgStepMs / 1000).toFixed(1)}s` : '—'} />
      </div>
      <div className="mt-4">
        <div className="mb-1 flex justify-between text-xs text-muted">
          <span>Posts</span>
          <span className="tabular-nums">{posted} / {target}</span>
        </div>
        <Progress value={posted} max={target} />
      </div>
    </Card>
  )
}

function Metric({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className="rounded-lg border border-line px-2 py-2">
      <div className={`text-lg font-semibold tabular-nums ${className ?? ''}`}>{value}</div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  )
}
