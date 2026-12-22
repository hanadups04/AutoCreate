import type { Device, VpnProvider } from '@shared/types'

export interface VpnService {
  providers(): Promise<VpnProvider[]>
  /** Run the location shortcut, wait for the tunnel and verify the exit IP. */
  setCity(deviceId: string, locationId: string, signal?: AbortSignal): Promise<Device>
  exitIp(deviceId: string): Promise<string>
}
