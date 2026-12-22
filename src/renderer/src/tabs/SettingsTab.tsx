import { useEffect, useState } from 'react'
import type { Settings } from '@shared/types'
import { useAppStore } from '../store/useAppStore'
import { Card, Field, SectionTitle } from '../components/ui/Card'
import { Toggle } from '../components/ui/Toggle'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { inputClass } from '../components/ui/Select'

export function SettingsTab() {
  const { settings, info, run, busy, refreshFolders } = useAppStore()
  const [draft, setDraft] = useState<Settings | null>(settings)
  useEffect(() => setDraft(settings), [settings])
  if (!settings || !draft) return null

  const dirty = JSON.stringify({ ...draft, farmEnabled: settings.farmEnabled }) !== JSON.stringify(settings)
  const save = async () => {
    const { farmEnabled: _f, ...rest } = draft
    const res = await run('settings', () => window.api.invoke('settings:update', rest))
    if (res && res.contentRoot !== settings.contentRoot) refreshFolders()
  }

  return (
    <div className="space-y-6">
      <div>
        <SectionTitle>Farm</SectionTitle>
        <Card className="flex items-center justify-between gap-4">
          <div>
            <div className="font-medium">Farm enabled</div>
            <p className="text-sm text-muted">Turning the farm off stops any active run and disables Start.</p>
          </div>
          <Toggle
            label="Farm enabled"
            checked={settings.farmEnabled}
            disabled={busy.farmToggle}
            onChange={(farmEnabled) => run('farmToggle', () => window.api.invoke('settings:update', { farmEnabled }))}
          />
        </Card>
      </div>

      <div>
        <SectionTitle right={<Badge tone={info?.mode === 'mock' ? 'warn' : 'ok'}>{info?.mode === 'mock' ? 'Mock devices' : 'Real devices'}</Badge>}>
          General
        </SectionTitle>
        <Card className="space-y-4">
          <Field label="Username">
            <input className={inputClass} value={draft.username} onChange={(e) => setDraft({ ...draft, username: e.target.value })} />
          </Field>
          <Field label="App bundle ID">
            <input className={inputClass} value={draft.bundleId} onChange={(e) => setDraft({ ...draft, bundleId: e.target.value })} />
          </Field>
          <Field label="Content folder root">
            <input className={inputClass} value={draft.contentRoot} onChange={(e) => setDraft({ ...draft, contentRoot: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="go-ios path (blank = bundled)">
              <input
                className={inputClass}
                value={draft.toolPaths.goIos}
                placeholder="resources/bin/ios.exe"
                onChange={(e) => setDraft({ ...draft, toolPaths: { ...draft.toolPaths, goIos: e.target.value } })}
              />
            </Field>
            <Field label="ipatool path (blank = bundled)">
              <input
                className={inputClass}
                value={draft.toolPaths.ipatool}
                placeholder="resources/bin/ipatool.exe"
                onChange={(e) => setDraft({ ...draft, toolPaths: { ...draft.toolPaths, ipatool: e.target.value } })}
              />
            </Field>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" disabled={!dirty} onClick={() => setDraft(settings)}>
              Reset
            </Button>
            <Button variant="primary" disabled={!dirty} loading={busy.settings} onClick={save}>
              Save
            </Button>
          </div>
        </Card>
      </div>
      <p className="text-xs text-muted">AutoCreate v{info?.version}</p>
    </div>
  )
}
