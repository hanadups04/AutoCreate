import type { Device, VpnLocation, VpnProvider } from '@shared/types'
import type { DeviceService } from '../DeviceService'
import type { VpnService } from '../VpnService'
import { rand, sleep } from '../util'
import { mockVpnProviders } from './data'

const findLocation = (id: string): VpnLocation | undefined =>
  mockVpnProviders.flatMap((p) => p.locations).find((l) => l.id === id)

export class MockVpnService implements VpnService {
  constructor(private devices: DeviceService) {}

  async providers(): Promise<VpnProvider[]> {
    return mockVpnProviders
  }

  async setCity(deviceId: string, locationId: string, signal?: AbortSignal): Promise<Device> {
    const loc = findLocation(locationId)
    if (!loc) throw new Error('Unknown location')
    if (!loc.available) throw new Error(`${loc.city} is unavailable`)
    const d = this.devices.get(deviceId)
    if (d.connection !== 'connected') {
      // Remember the choice; it is applied when the run starts.
      return this.devices.update(deviceId, { vpnLocationId: locationId })
    }
    this.devices.log(deviceId, 'info', `Running shortcut "${loc.shortcutName}"`)
    await sleep(rand(700, 1400), signal)
    const ip = await this.exitIp(deviceId)
    this.devices.log(deviceId, 'success', `VPN connected: ${loc.city}, exit IP ${ip}`)
    this.devices.log(deviceId, 'info', 'Relaunching app after Shortcuts')
    return this.devices.update(deviceId, { vpnLocationId: locationId, vpnConnected: true, exitIp: ip })
  }

  async exitIp(_deviceId?: string): Promise<string> {
    return `${rand(23, 212)}.${rand(0, 255)}.${rand(0, 255)}.${rand(1, 254)}`
  }
}
