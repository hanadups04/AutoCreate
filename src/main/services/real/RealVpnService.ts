import type { Device, VpnProvider } from '@shared/types'
import type { VpnService } from '../VpnService'
import { notImplemented } from './notImplemented'

/**
 * TODO(real):
 * - providers(): load the location → shortcut-name map from a config file.
 * - setCity(): ssh `uiopen "shortcuts://run-shortcut?name=<encoded>"`, poll exitIp() until it changes,
 *   then relaunch the app (`uiopen <scheme>://` or `ios launch <bundleId>`).
 * - exitIp(): ssh `curl -s https://ipinfo.io/json`.
 */
export class RealVpnService implements VpnService {
  async providers(): Promise<VpnProvider[]> {
    return notImplemented('VPN location config')
  }
  async setCity(): Promise<Device> {
    return notImplemented('VPN shortcut over SSH')
  }
  async exitIp(): Promise<string> {
    return notImplemented('exit IP check')
  }
}
