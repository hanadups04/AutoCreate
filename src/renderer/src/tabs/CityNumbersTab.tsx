import { useState } from 'react'
import { Download, Plus, Trash2 } from 'lucide-react'
import type { Device } from '@shared/types'
import { locationLabel, useAppStore, versionLabel } from '../store/useAppStore'
import { Card, CardHeader, Empty, Field, SectionTitle } from '../components/ui/Card'
import { Select, inputClass } from '../components/ui/Select'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function AddAppleIdModal({ device, onClose }: { device: Device | null; onClose(): void }) {
  const run = useAppStore((s) => s.run)
  const busy = useAppStore((s) => s.busy.appleId)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [note, setNote] = useState('')
  const [touched, setTouched] = useState(false)

  const emailErr = !email ? 'Email is required' : !EMAIL_RE.test(email.trim()) ? 'Enter a valid email' : ''
  const pwErr = !password ? 'Password is required' : ''

  const close = () => {
    setEmail('')
    setPassword('')
    setNote('')
    setTouched(false)
    onClose()
  }

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setTouched(true)
    if (!device || emailErr || pwErr) return
    const res = await run('appleId', () =>
      window.api.invoke('appleIds:add', { deviceId: device.id, appleId: { email, password, note } })
    )
    if (res) close()
  }

  return (
    <Modal
      open={!!device}
      title={`Add Apple ID · ${device?.name ?? ''}`}
      onClose={close}
      footer={
        <>
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button variant="primary" loading={busy} onClick={() => submit()}>
            Add Apple ID
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Apple ID email">
          <input className={inputClass} type="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="qa-account@company.com" />
          {touched && emailErr && <p className="mt-1 text-xs text-bad">{emailErr}</p>}
        </Field>
        <Field label="Password">
          <input className={inputClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {touched && pwErr && <p className="mt-1 text-xs text-bad">{pwErr}</p>}
        </Field>
        <Field label="Note (optional)">
          <input className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. 2FA on ops phone" />
        </Field>
        <p className="text-xs text-muted">Use the Apple ID the phone is signed in with. ipatool can only download IPAs that account owns.</p>
        <button type="submit" hidden />
      </form>
    </Modal>
  )
}

function DeviceConfigCard({ d, onAddAppleId }: { d: Device; onAddAppleId(): void }) {
  const { versions, vpnProviders, run, busy } = useAppStore()
  const installBusy = busy[`install:${d.id}`]
  const cityBusy = busy[`city:${d.id}`]

  const cityOptions = vpnProviders.flatMap((p) =>
    p.locations.map((l) => ({
      value: l.id,
      label: `${l.city}, ${l.country} · ${p.name.split(' ')[0]}${l.available ? '' : ' (unavailable)'}`,
      disabled: !l.available
    }))
  )
  const versionOptions = versions.map((v) => ({
    value: v.id,
    label: `${v.version} · ${v.releasedAt}${v.archived ? ' · archived' : ''}`
  }))
  const needsInstall = d.selectedVersionId && d.selectedVersionId !== d.installedVersionId

  return (
    <Card>
      <CardHeader
        title={d.name}
        subtitle={`iOS ${d.iosVersion} · Installed ${versionLabel(versions, d.installedVersionId)}`}
        right={d.connection !== 'connected' && <Badge tone="bad">disconnected</Badge>}
      />
      <div className="grid grid-cols-2 gap-4">
        <Field label="VPN city">
          <Select
            value={d.vpnLocationId ?? ''}
            placeholder="Select a city"
            options={cityOptions}
            disabled={cityBusy}
            onChange={(locationId) => run(`city:${d.id}`, () => window.api.invoke('vpn:setCity', { deviceId: d.id, locationId }))}
          />
          <p className="mt-1 text-xs text-muted">
            {cityBusy ? 'Switching…' : d.vpnConnected ? `Connected · ${locationLabel(vpnProviders, d.vpnLocationId)} · ${d.exitIp}` : 'VPN off'}
          </p>
        </Field>
        <Field label="App version">
          <div className="flex gap-2">
            <Select
              value={d.selectedVersionId ?? ''}
              placeholder="Select a version"
              options={versionOptions}
              onChange={(versionId) => run(`select:${d.id}`, () => window.api.invoke('versions:select', { deviceId: d.id, versionId }))}
            />
            <Button
              variant={needsInstall ? 'primary' : 'secondary'}
              loading={installBusy}
              disabled={!needsInstall || d.connection !== 'connected'}
              onClick={() => run(`install:${d.id}`, () => window.api.invoke('versions:install', { deviceId: d.id }))}
              title="Uninstall current build and install the selected version"
            >
              <Download className="h-4 w-4" /> Install
            </Button>
          </div>
          <p className="mt-1 text-xs text-muted">{needsInstall ? 'Not installed yet' : 'Up to date'}</p>
        </Field>
      </div>

      <div className="mt-4 border-t border-line pt-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wide text-muted">Apple IDs ({d.appleIds.length})</span>
          <Button size="sm" onClick={onAddAppleId}>
            <Plus className="h-3.5 w-3.5" /> Add Apple ID
          </Button>
        </div>
        {d.appleIds.length === 0 ? (
          <p className="text-xs text-muted">No Apple ID linked.</p>
        ) : (
          <ul className="space-y-1">
            {d.appleIds.map((a) => (
              <li key={a.id} className="flex items-center justify-between rounded-lg bg-surface px-3 py-1.5 text-sm">
                <span>
                  {a.email}
                  {a.note && <span className="ml-2 text-xs text-muted">{a.note}</span>}
                </span>
                <button
                  className="rounded p-1 text-muted hover:text-bad"
                  aria-label={`Remove ${a.email}`}
                  onClick={() => run(`rmAppleId:${a.id}`, () => window.api.invoke('appleIds:remove', { deviceId: d.id, appleIdId: a.id }))}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}

export function CityNumbersTab() {
  const { devices, smsProviders, settings, run } = useAppStore()
  const [modalFor, setModalFor] = useState<string | null>(null)
  const modalDevice = devices.find((d) => d.id === modalFor) ?? null

  return (
    <div className="space-y-6">
      <Card>
        <Field label="SMS provider">
          <Select
            value={settings?.smsProviderId ?? ''}
            placeholder="Select an SMS provider"
            options={smsProviders.map((p) => ({
              value: p.id,
              label: p.balance == null ? p.name : `${p.name} · balance ${p.balance}`
            }))}
            onChange={(smsProviderId) => run('sms', () => window.api.invoke('settings:update', { smsProviderId }))}
          />
        </Field>
        <p className="mt-2 text-xs text-muted">Only needed where the backend can't skip OTP for flagged test accounts.</p>
      </Card>

      <div>
        <SectionTitle>VPN city &amp; app version per iPhone</SectionTitle>
        {devices.length === 0 ? (
          <Empty>No iPhones detected.</Empty>
        ) : (
          <div className="space-y-4">
            {devices.map((d) => (
              <DeviceConfigCard key={d.id} d={d} onAddAppleId={() => setModalFor(d.id)} />
            ))}
          </div>
        )}
      </div>
      <AddAppleIdModal device={modalDevice} onClose={() => setModalFor(null)} />
    </div>
  )
}
