import { Smartphone, UserCircle2 } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { Badge } from '../ui/Badge'

export function NavBar() {
  const username = useAppStore((s) => s.settings?.username ?? '')
  const mode = useAppStore((s) => s.info?.mode)
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-surface px-5">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/15 text-accent">
          <Smartphone className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="font-semibold">AutoCreate</div>
          <div className="text-xs text-muted">iOS version &amp; region QA tool</div>
        </div>
        {mode === 'mock' && <Badge tone="warn">Mock mode</Badge>}
      </div>
      <div className="flex items-center gap-2 text-sm">
        <UserCircle2 className="h-5 w-5 text-muted" />
        <span>{username}</span>
      </div>
    </header>
  )
}
