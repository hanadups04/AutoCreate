import { useEffect, useState } from 'react'
import { FolderOpen, RefreshCw } from 'lucide-react'
import type { Device } from '@shared/types'
import { useAppStore } from '../store/useAppStore'
import { Card, CardHeader, Empty, Field, SectionTitle } from '../components/ui/Card'
import { Select, inputClass } from '../components/ui/Select'
import { Button } from '../components/ui/Button'
import { Progress } from '../components/ui/Progress'

function ContentCard({ d }: { d: Device }) {
  const folders = useAppStore((s) => s.folders)
  const running = useAppStore((s) => s.farm.running)
  const run = useAppStore((s) => s.run)
  const [target, setTarget] = useState(String(d.postTarget))
  useEffect(() => setTarget(String(d.postTarget)), [d.postTarget])

  const folder = folders.find((f) => f.id === d.contentFolderId)
  const remaining = Math.max(0, d.postTarget - d.postedCount)
  const assign = (folderId: string | null, postTarget: number) =>
    run(`content:${d.id}`, () => window.api.invoke('content:assign', { deviceId: d.id, folderId, postTarget }))

  const commitTarget = () => {
    const n = Math.max(0, Math.floor(Number(target) || 0))
    setTarget(String(n))
    if (n !== d.postTarget) assign(d.contentFolderId, n)
  }

  return (
    <Card>
      <CardHeader title={d.name} subtitle={folder ? `${folder.itemCount} items in ${folder.name}` : 'No folder selected'} />
      <div className="grid grid-cols-[2fr_1fr] gap-4">
        <Field label="Content folder">
          <Select
            value={d.contentFolderId ?? ''}
            placeholder="Select a folder"
            disabled={running}
            options={folders.map((f) => ({ value: f.id, label: `${f.name} (${f.itemCount})` }))}
            onChange={(id) => assign(id, d.postTarget)}
          />
        </Field>
        <Field label="Posts on this iPhone">
          <input
            className={inputClass}
            type="number"
            min={0}
            value={target}
            disabled={running}
            onChange={(e) => setTarget(e.target.value)}
            onBlur={commitTarget}
            onKeyDown={(e) => e.key === 'Enter' && commitTarget()}
          />
        </Field>
      </div>
      {folder && d.postTarget > folder.itemCount && (
        <p className="mt-2 text-xs text-warn">The target is larger than the folder ({folder.itemCount} items). Items will be reused.</p>
      )}
      <div className="mt-4">
        <Progress value={d.postedCount} max={d.postTarget} />
        <div className="mt-2 grid grid-cols-3 text-center text-sm">
          <Stat label="Total" value={d.postTarget} />
          <Stat label="Posted" value={d.postedCount} className="text-ok" />
          <Stat label="Remaining" value={remaining} className="text-warn" />
        </div>
      </div>
    </Card>
  )
}

function Stat({ label, value, className }: { label: string; value: number; className?: string }) {
  return (
    <div>
      <div className={`text-lg font-semibold tabular-nums ${className ?? ''}`}>{value}</div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  )
}

export function ContentTab() {
  const devices = useAppStore((s) => s.devices)
  const folders = useAppStore((s) => s.folders)
  const root = useAppStore((s) => s.settings?.contentRoot)
  const refresh = useAppStore((s) => s.refreshFolders)
  const busy = useAppStore((s) => s.busy.folders)

  return (
    <div>
      <SectionTitle
        right={
          <Button size="sm" variant="ghost" loading={busy} onClick={refresh}>
            <RefreshCw className="h-3.5 w-3.5" /> Rescan folders
          </Button>
        }
      >
        Content per iPhone
      </SectionTitle>
      <p className="mb-4 flex items-center gap-2 text-xs text-muted">
        <FolderOpen className="h-3.5 w-3.5" /> {root} · {folders.length} folder{folders.length === 1 ? '' : 's'}
      </p>
      {devices.length === 0 ? (
        <Empty>No iPhones detected.</Empty>
      ) : (
        <div className="space-y-4">
          {devices.map((d) => (
            <ContentCard key={d.id} d={d} />
          ))}
        </div>
      )}
    </div>
  )
}
