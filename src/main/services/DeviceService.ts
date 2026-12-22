import type { Device, LogEntry, LogLevel } from '@shared/types'

export interface DeviceService {
  list(): Promise<Device[]>
  get(id: string): Device
  /** Merge a patch into a device and broadcast it. */
  update(id: string, patch: Partial<Device>): Device
  getLogs(deviceId: string): Promise<LogEntry[]>
  log(deviceId: string, level: LogLevel, message: string): void
  vpnOff(deviceId: string): Promise<Device>
  dispose(): void
}
