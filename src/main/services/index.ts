import type { AutomationService } from './AutomationService'
import { ContentService } from './ContentService'
import type { DeviceService } from './DeviceService'
import { FarmRunner } from './FarmRunner'
import type { FarmService } from './FarmService'
import { SettingsService } from './SettingsService'
import type { SmsService } from './SmsService'
import type { VersionService } from './VersionService'
import type { VpnService } from './VpnService'
import { MockAutomationService } from './mock/MockAutomationService'
import { MockDeviceService } from './mock/MockDeviceService'
import { MockSmsService } from './mock/MockSmsService'
import { MockVersionService } from './mock/MockVersionService'
import { MockVpnService } from './mock/MockVpnService'
import { RealAutomationService } from './real/RealAutomationService'
import { RealDeviceService } from './real/RealDeviceService'
import { RealVersionService } from './real/RealVersionService'
import { RealVpnService } from './real/RealVpnService'

export interface Services {
  mode: 'mock' | 'real'
  settings: SettingsService
  devices: DeviceService
  versions: VersionService
  vpn: VpnService
  sms: SmsService
  content: ContentService
  automation: AutomationService
  farm: FarmService
}

export function createServices(): Services {
  const mode = process.env.USE_MOCK === '0' ? 'real' : 'mock'
  const settings = new SettingsService()
  let devices: DeviceService, versions: VersionService, vpn: VpnService, automation: AutomationService
  if (mode === 'mock') {
    devices = new MockDeviceService()
    versions = new MockVersionService(devices)
    vpn = new MockVpnService(devices)
    automation = new MockAutomationService(devices)
  } else {
    devices = new RealDeviceService()
    versions = new RealVersionService()
    vpn = new RealVpnService()
    automation = new RealAutomationService()
  }
  const sms = new MockSmsService() // SMS providers are config-driven; real API clients come later.
  const content = new ContentService(devices, () => settings.get().contentRoot)
  const farm = new FarmRunner(devices, versions, vpn, automation, settings)
  return { mode, settings, devices, versions, vpn, sms, content, automation, farm }
}
