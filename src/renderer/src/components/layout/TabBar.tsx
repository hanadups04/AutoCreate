import { useAppStore, type TabId } from '../../store/useAppStore'
import { cx } from '../../lib'

export const TABS: { id: TabId; label: string }[] = [
  { id: 'iphones', label: 'iPhones' },
  { id: 'city', label: 'City & numbers' },
  { id: 'vpn', label: 'VPN' },
  { id: 'content', label: 'Content' },
  { id: 'farm', label: 'Farm' },
  { id: 'settings', label: 'Settings' }
]

export function TabBar() {
  const tab = useAppStore((s) => s.tab)
  const setTab = useAppStore((s) => s.setTab)
  return (
    <nav role="tablist" className="flex shrink-0 gap-1 overflow-x-auto border-b border-line bg-surface px-4">
      {TABS.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={tab === t.id}
          onClick={() => setTab(t.id)}
          className={cx(
            '-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors',
            tab === t.id ? 'border-accent text-text' : 'border-transparent text-muted hover:text-text'
          )}
        >
          {t.label}
        </button>
      ))}
    </nav>
  )
}
