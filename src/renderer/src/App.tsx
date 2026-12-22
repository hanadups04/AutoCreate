import { useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { NavBar } from './components/layout/NavBar'
import { Sidebar } from './components/layout/Sidebar'
import { TabBar } from './components/layout/TabBar'
import { Toasts } from './components/ui/Toasts'
import { useAppStore } from './store/useAppStore'
import { IphonesTab } from './tabs/IphonesTab'
import { CityNumbersTab } from './tabs/CityNumbersTab'
import { VpnTab } from './tabs/VpnTab'
import { ContentTab } from './tabs/ContentTab'
import { FarmTab } from './tabs/FarmTab'
import { SettingsTab } from './tabs/SettingsTab'

const panels = {
  iphones: IphonesTab,
  city: CityNumbersTab,
  vpn: VpnTab,
  content: ContentTab,
  farm: FarmTab,
  settings: SettingsTab
}

export default function App() {
  const ready = useAppStore((s) => s.ready)
  const tab = useAppStore((s) => s.tab)

  useEffect(() => {
    let off: (() => void) | undefined
    let cancelled = false
    useAppStore
      .getState()
      .init()
      .then((o) => {
        if (cancelled) o()
        else off = o
      })
    return () => {
      cancelled = true
      off?.()
    }
  }, [])

  const Panel = panels[tab]

  return (
    <div className="flex h-full flex-col">
      <NavBar />
      <div className="grid min-h-0 flex-1 grid-cols-[2fr_3fr]">
        <Sidebar />
        <main className="flex min-h-0 flex-col">
          <TabBar />
          <div className="min-h-0 flex-1 overflow-y-auto p-5" role="tabpanel">
            {ready ? (
              <Panel />
            ) : (
              <div className="flex h-full items-center justify-center text-muted">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Connecting to devices…
              </div>
            )}
          </div>
        </main>
      </div>
      <Toasts />
    </div>
  )
}
