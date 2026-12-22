import type {
  AppInfo,
  AppVersion,
  ContentFolder,
  Device,
  DeviceRunStatus,
  FarmState,
  LogEntry,
  Metrics,
  NewAppleId,
  Settings,
  SmsProvider,
  TaskItem,
  VpnProvider
} from './types'

/** Request/response channels: renderer -> main (ipcRenderer.invoke). */
export interface InvokeMap {
  'app:info': { req: void; res: AppInfo }
  'devices:list': { req: void; res: Device[] }
  'devices:logs': { req: { deviceId: string }; res: LogEntry[] }
  'devices:vpnOff': { req: { deviceId: string }; res: Device }
  'versions:list': { req: void; res: AppVersion[] }
  'versions:select': { req: { deviceId: string; versionId: string }; res: Device }
  'versions:install': { req: { deviceId: string }; res: Device }
  'appleIds:add': { req: { deviceId: string; appleId: NewAppleId }; res: Device }
  'appleIds:remove': { req: { deviceId: string; appleIdId: string }; res: Device }
  'vpn:providers': { req: void; res: VpnProvider[] }
  'vpn:setCity': { req: { deviceId: string; locationId: string }; res: Device }
  'sms:providers': { req: void; res: SmsProvider[] }
  'content:folders': { req: void; res: ContentFolder[] }
  'content:assign': {
    req: { deviceId: string; folderId: string | null; postTarget: number }
    res: Device
  }
  'farm:state': { req: void; res: FarmState }
  'farm:start': { req: void; res: FarmState }
  'farm:stop': { req: void; res: FarmState }
  'settings:get': { req: void; res: Settings }
  'settings:update': { req: Partial<Settings>; res: Settings }
}

/** Push events: main -> renderer (webContents.send). */
export interface EventMap {
  log: LogEntry
  device: Device
  deviceRun: DeviceRunStatus
  tasks: TaskItem[]
  metrics: Metrics
  farm: FarmState
  settings: Settings
}

export type InvokeChannel = keyof InvokeMap
export type EventName = keyof EventMap

export const INVOKE_CHANNELS: InvokeChannel[] = [
  'app:info',
  'devices:list',
  'devices:logs',
  'devices:vpnOff',
  'versions:list',
  'versions:select',
  'versions:install',
  'appleIds:add',
  'appleIds:remove',
  'vpn:providers',
  'vpn:setCity',
  'sms:providers',
  'content:folders',
  'content:assign',
  'farm:state',
  'farm:start',
  'farm:stop',
  'settings:get',
  'settings:update'
]

export const EVENT_NAMES: EventName[] = [
  'log',
  'device',
  'deviceRun',
  'tasks',
  'metrics',
  'farm',
  'settings'
]

export interface Api {
  invoke<C extends InvokeChannel>(
    channel: C,
    ...args: InvokeMap[C]['req'] extends void ? [] : [InvokeMap[C]['req']]
  ): Promise<InvokeMap[C]['res']>
  on<E extends EventName>(event: E, cb: (payload: EventMap[E]) => void): () => void
}
