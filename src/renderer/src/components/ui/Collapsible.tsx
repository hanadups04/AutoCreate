import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cx } from '../../lib'

export function Collapsible({ title, right, children, defaultOpen = false }: {
  title: ReactNode
  right?: ReactNode
  children: ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="rounded-lg border border-line bg-surface">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm"
      >
        <span className="flex items-center gap-2">
          <ChevronDown className={cx('h-4 w-4 text-muted transition-transform', !open && '-rotate-90')} />
          {title}
        </span>
        {right}
      </button>
      {open && <div className="border-t border-line">{children}</div>}
    </div>
  )
}
