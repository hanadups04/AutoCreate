import type { Device, LogEntry, LogLevel } from '@shared/types'
import type { DeviceService } from '../DeviceService'
import { notImplemented } from './notImplemented'

/**
 * TODO(real):
 * - list(): `ios.exe list --details` (go-ios) → udid, name, iOS version. Poll or `ios listen` for hot-plug.
 * - On connect: `ios forward 2222 22` and open an ssh2 client (root@localhost:2222).
 * - vpnOff(): ssh `uiopen "shortcuts://run-shortcut?name=ExpressVPN%20Disconnect"`, then check the exit IP.
 * - Keep log buffers and the bus emits as in MockDeviceService.
 */
export class RealDeviceService implements DeviceService {
  async list(): Promise<Device[]> {
    return notImplemented('device discovery (go-ios)')
  }
  get(): Device {
    return notImplemented('device lookup')
  }
  update(): Device {
    return notImplemented('device update')
  }
  async getLogs(): Promise<LogEntry[]> {
    return []
  }
  log(_id: string, _l: LogLevel, _m: string): void {}
  async vpnOff(): Promise<Device> {
    return notImplemented('VPN off over SSH')
  }
  dispose(): void {}
}
