import type { ReactNode } from 'react'
import { cx } from '../../lib'

export type Tone = 'ok' | 'bad' | 'warn' | 'accent' | 'muted'

const tones: Record<Tone, string> = {
  ok: 'bg-ok/10 text-ok border-ok/25',
  bad: 'bg-bad/10 text-bad border-bad/25',
  warn: 'bg-warn/10 text-warn border-warn/25',
  accent: 'bg-accent/10 text-accent border-accent/25',
  muted: 'bg-line/40 text-muted border-line'
}

export function Badge({ tone = 'muted', children, dot }: { tone?: Tone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium', tones[tone])}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}
