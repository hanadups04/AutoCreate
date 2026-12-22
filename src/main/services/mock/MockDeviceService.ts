import type { Device, LogEntry, LogLevel } from '@shared/types'
import type { DeviceService } from '../DeviceService'
import { bus } from '../bus'
import { uid } from '../util'
import { seedDevices } from './data'

const MAX_LOGS = 500

export class MockDeviceService implements DeviceService {
  private devices = new Map<string, Device>()
  private logs = new Map<string, LogEntry[]>()
  private heartbeat: NodeJS.Timeout

  constructor() {
    for (const d of seedDevices()) {
      this.devices.set(d.id, d)
      this.logs.set(d.id, [])
      this.log(d.id, 'info', d.connection === 'connected' ? 'Device detected over USB' : 'Device not detected')
      if (d.connection === 'connected') {
        this.log(d.id, 'info', 'SSH tunnel ready (localhost:2222 → 22)')
        this.log(d.id, 'info', 'frida-server reachable')
      }
    }
    // Idle health checks so the logs show activity even before a run.
    this.heartbeat = setInterval(() => {
      for (const d of this.devices.values()) {
        if (d.connection === 'connected' && Math.random() < 0.35) this.log(d.id, 'info', 'Health check OK')
      }
    }, 9000)
  }

  async list(): Promise<Device[]> {
    return [...this.devices.values()]
  }

  get(id: string): Device {
    const d = this.devices.get(id)
    if (!d) throw new Error(`Unknown device ${id}`)
    return d
  }

  update(id: string, patch: Partial<Device>): Device {
    const next = { ...this.get(id), ...patch }
    this.devices.set(id, next)
    bus.emit('device', next)
    return next
  }

  async getLogs(deviceId: string): Promise<LogEntry[]> {
    return this.logs.get(deviceId) ?? []
  }

  log(deviceId: string, level: LogLevel, message: string): void {
    const entry: LogEntry = { id: uid(), deviceId, ts: Date.now(), level, message }
    const arr = this.logs.get(deviceId) ?? []
    arr.push(entry)
    if (arr.length > MAX_LOGS) arr.splice(0, arr.length - MAX_LOGS)
    this.logs.set(deviceId, arr)
    bus.emit('log', entry)
  }

  async vpnOff(deviceId: string): Promise<Device> {
    const d = this.get(deviceId)
    if (!d.vpnConnected) {
      this.log(deviceId, 'warn', 'VPN already off')
      return d
    }
    this.log(deviceId, 'info', 'Running shortcut "ExpressVPN Disconnect"')
    this.log(deviceId, 'success', 'VPN disconnected')
    return this.update(deviceId, { vpnConnected: false, exitIp: null })
  }

  dispose(): void {
    clearInterval(this.heartbeat)
  }
}
