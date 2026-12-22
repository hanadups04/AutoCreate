import { CheckCircle2, Circle, Loader2, Play, Square, UserCheck, UserX, XCircle } from 'lucide-react'
import type { StepState, TaskItem } from '@shared/types'
import { useAppStore } from '../../store/useAppStore'
import { Button } from '../ui/Button'
import { StatTile } from '../ui/StatTile'
import { cx } from '../../lib'

const DEFAULT_TASKS: TaskItem[] = [
  { id: 'install', label: 'Install selected app version', state: 'pending' },
  { id: 'vpn', label: 'Connect VPN city & verify exit IP', state: 'pending' },
  { id: 'signup', label: 'Sign up test account', state: 'pending' },
  { id: 'post', label: 'Post test content', state: 'pending' }
]

const icon = (s: StepState) => {
  switch (s) {
    case 'done':
      return <CheckCircle2 className="h-5 w-5 text-ok" />
    case 'running':
      return <Loader2 className="h-5 w-5 animate-spin text-accent" />
    case 'failed':
      return <XCircle className="h-5 w-5 text-bad" />
    default:
      return <Circle className="h-5 w-5 text-line" />
  }
}

export function Sidebar() {
  const farm = useAppStore((s) => s.farm)
  const settings = useAppStore((s) => s.settings)
  const devices = useAppStore((s) => s.devices)
  const busy = useAppStore((s) => s.busy.farm)
  const run = useAppStore((s) => s.run)

  const tasks = farm.tasks.length ? farm.tasks : DEFAULT_TASKS
  const farmOff = settings?.farmEnabled === false
  const connected = devices.filter((d) => d.connection === 'connected').length

  const toggle = () =>
    run('farm', () => window.api.invoke(farm.running ? 'farm:stop' : 'farm:start'))

  return (
    <aside className="flex min-h-0 flex-col gap-4 overflow-y-auto border-r border-line bg-bg p-5">
      <div className="grid grid-cols-2 gap-3">
        <StatTile label="Successful accounts" value={farm.metrics.totalSuccess} tone="ok" icon={<UserCheck className="h-4 w-4" />} />
        <StatTile label="Failed accounts" value={farm.metrics.totalFailed} tone="bad" icon={<UserX className="h-4 w-4" />} />
      </div>

      <div className="rounded-xl border border-line bg-panel p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Task checklist</h2>
          <span className="text-xs text-muted">{connected} iPhone{connected === 1 ? '' : 's'} connected</span>
        </div>
        <ol className="space-y-1">
          {tasks.map((t, i) => (
            <li
              key={t.id}
              className={cx('flex items-center gap-3 rounded-lg px-2 py-2', t.state === 'running' && 'bg-accent-soft')}
            >
              {icon(t.state)}
              <span className="text-xs text-muted tabular-nums">{i + 1}.</span>
              <span className={cx('text-sm', t.state === 'pending' && 'text-muted')}>{t.label}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-auto space-y-2">
        {farmOff && <p className="text-center text-xs text-warn">The farm is turned off in Settings.</p>}
        <Button
          size="lg"
          variant={farm.running ? 'danger' : 'primary'}
          className="w-full"
          loading={busy}
          disabled={farmOff || (!farm.running && connected === 0)}
          onClick={toggle}
        >
          {farm.running ? <Square className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          {farm.running ? 'Stop' : 'Start'}
        </Button>
      </div>
    </aside>
  )
}
