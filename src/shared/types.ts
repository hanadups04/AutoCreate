export type ConnectionState = 'connected' | 'disconnected' | 'busy'
export type StepId = 'install' | 'vpn' | 'signup' | 'post'
export type StepState = 'pending' | 'running' | 'done' | 'failed'
export type FarmDeviceStatus = 'idle' | 'running' | 'error' | 'stopped' | 'finished'
export type LogLevel = 'info' | 'warn' | 'error' | 'success'

export interface Device {
  id: string
  name: string
  udid: string
  model: string
  iosVersion: string
  connection: ConnectionState
  vpnConnected: boolean
  vpnLocationId: string | null
  exitIp: string | null
  installedVersionId: string | null
  selectedVersionId: string | null
  appleIds: AppleId[]
  contentFolderId: string | null
  postTarget: number
  postedCount: number
}

export interface AppleId {
  id: string
  email: string
  note?: string
  addedAt: number
}

export interface NewAppleId {
  email: string
  password: string
  note?: string
}

export interface AppVersion {
  id: string // ipatool external-version-id
  version: string
  releasedAt: string
  archived: boolean // IPA cached locally
}

export interface VpnLocation {
  id: string
  country: string
  city: string
  shortcutName: string
  latencyMs: number | null
  available: boolean
}

export interface VpnProvider {
  id: string
  name: string
  locations: VpnLocation[]
}

export interface SmsProvider {
  id: string
  name: string
  balance: number | null
}

export interface ContentFolder {
  id: string
  name: string
  path: string
  itemCount: number
}

export interface LogEntry {
  id: string
  deviceId: string
  ts: number
  level: LogLevel
  message: string
}

export interface TaskItem {
  id: StepId
  label: string
  state: StepState
}

export interface DeviceRunStatus {
  deviceId: string
  status: FarmDeviceStatus
  currentStep: StepId | null
  success: number
  failed: number
  avgStepMs: number
}

export interface Metrics {
  totalSuccess: number
  totalFailed: number
}

export interface Settings {
  username: string
  farmEnabled: boolean
  bundleId: string
  smsProviderId: string | null
  vpnProviderId: string
  contentRoot: string
  toolPaths: { goIos: string; ipatool: string }
}

export interface FarmState {
  running: boolean
  tasks: TaskItem[]
  metrics: Metrics
  devices: DeviceRunStatus[]
}

export interface AppInfo {
  mode: 'mock' | 'real'
  version: string
}
