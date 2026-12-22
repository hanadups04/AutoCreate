import type { ReactNode } from 'react'
import { cx } from '../../lib'

export function StatTile({ label, value, icon, tone }: { label: string; value: number; icon: ReactNode; tone: 'ok' | 'bad' }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-4">
      <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wide text-muted">
        {label}
        <span className={cx(tone === 'ok' ? 'text-ok' : 'text-bad')}>{icon}</span>
      </div>
      <div className="mt-2 text-3xl font-semibold tabular-nums">{value.toLocaleString()}</div>
    </div>
  )
}
