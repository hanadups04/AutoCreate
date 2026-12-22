import { create } from 'zustand'
import type {
  AppInfo,
  AppVersion,
  ContentFolder,
  Device,
  DeviceRunStatus,
  FarmState,
  LogEntry,
  Settings,
  SmsProvider,
  VpnLocation,
  VpnProvider
} from '@shared/types'
import { errMessage } from '../lib'

export type TabId = 'iphones' | 'city' | 'vpn' | 'content' | 'farm' | 'settings'

const MAX_LOGS = 300

interface Toast {
  id: number
  kind: 'error' | 'info'
  text: string
}

interface AppState {
  ready: boolean
  info: AppInfo | null
  tab: TabId
  devices: Device[]
  logs: Record<string, LogEntry[]>
  versions: AppVersion[]
  vpnProviders: VpnProvider[]
  smsProviders: SmsProvider[]
  folders: ContentFolder[]
  farm: FarmState
  settings: Settings | null
  busy: Record<string, boolean>
  toasts: Toast[]

  init(): Promise<() => void>
  setTab(t: TabId): void
  /** Run an IPC action, tracking a busy key and surfacing errors as toasts. */
  run<T>(key: string, fn: () => Promise<T>): Promise<T | undefined>
  toast(kind: Toast['kind'], text: string): void
  dismiss(id: number): void
  refreshFolders(): Promise<void>
}

const upsert = (list: Device[], d: Device): Device[] => {
  const i = list.findIndex((x) => x.id === d.id)
  if (i === -1) return [...list, d]
  const next = list.slice()
  next[i] = d
  return next
}

const upsertRun = (farm: FarmState, r: DeviceRunStatus): FarmState => {
  const i = farm.devices.findIndex((x) => x.deviceId === r.deviceId)
  const devices = farm.devices.slice()
  if (i === -1) devices.push(r)
  else devices[i] = r
  return { ...farm, devices }
}

let toastId = 0

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  info: null,
  tab: 'iphones',
  devices: [],
  logs: {},
  versions: [],
  vpnProviders: [],
  smsProviders: [],
  folders: [],
  farm: { running: false, tasks: [], metrics: { totalSuccess: 0, totalFailed: 0 }, devices: [] },
  settings: null,
  busy: {},
  toasts: [],

  async init() {
    const api = window.api
    const offs = [
      api.on('device', (d) => set((s) => ({ devices: upsert(s.devices, d) }))),
      api.on('log', (l) =>
        set((s) => {
          const arr = [...(s.logs[l.deviceId] ?? []), l].slice(-MAX_LOGS)
          return { logs: { ...s.logs, [l.deviceId]: arr } }
        })
      ),
      api.on('deviceRun', (r) => set((s) => ({ farm: upsertRun(s.farm, r) }))),
      api.on('tasks', (tasks) => set((s) => ({ farm: { ...s.farm, tasks } }))),
      api.on('metrics', (metrics) => set((s) => ({ farm: { ...s.farm, metrics } }))),
      api.on('farm', (farm) => set({ farm })),
      api.on('settings', (settings) => set({ settings }))
    ]
    try {
      const [info, devices, versions, vpnProviders, smsProviders, folders, farm, settings] =
        await Promise.all([
          api.invoke('app:info'),
          api.invoke('devices:list'),
          api.invoke('versions:list'),
          api.invoke('vpn:providers'),
          api.invoke('sms:providers'),
          api.invoke('content:folders'),
          api.invoke('farm:state'),
          api.invoke('settings:get')
        ])
      const logPairs = await Promise.all(
        devices.map(async (d) => [d.id, await api.invoke('devices:logs', { deviceId: d.id })] as const)
      )
      set({
        info,
        devices,
        versions,
        vpnProviders,
        smsProviders,
        folders,
        farm,
        settings,
        logs: Object.fromEntries(logPairs),
        ready: true
      })
    } catch (e) {
      set({ ready: true })
      get().toast('error', errMessage(e))
    }
    return () => offs.forEach((off) => off())
  },

  setTab: (tab) => set({ tab }),

  async run(key, fn) {
    set((s) => ({ busy: { ...s.busy, [key]: true } }))
    try {
      return await fn()
    } catch (e) {
      get().toast('error', errMessage(e))
      return undefined
    } finally {
      set((s) => ({ busy: { ...s.busy, [key]: false } }))
    }
  },

  toast(kind, text) {
    const id = ++toastId
    set((s) => ({ toasts: [...s.toasts, { id, kind, text }] }))
    setTimeout(() => get().dismiss(id), 5000)
  },

  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  async refreshFolders() {
    const folders = await get().run('folders', () => window.api.invoke('content:folders'))
    if (folders) set({ folders })
  }
}))

/** Helpers */
export const allLocations = (providers: VpnProvider[]): VpnLocation[] =>
  providers.flatMap((p) => p.locations)

export const locationLabel = (providers: VpnProvider[], id: string | null): string => {
  if (!id) return '—'
  const l = allLocations(providers).find((x) => x.id === id)
  return l ? `${l.city}, ${l.country}` : id
}

export const versionLabel = (versions: AppVersion[], id: string | null): string =>
  (id && versions.find((v) => v.id === id)?.version) || '—'
