import type { AppVersion, Device, NewAppleId } from '@shared/types'
import type { DeviceService } from '../DeviceService'
import type { VersionService } from '../VersionService'
import { rand, sleep, uid } from '../util'
import { mockVersions } from './data'

export class MockVersionService implements VersionService {
  constructor(private devices: DeviceService) {}

  async listVersions(): Promise<AppVersion[]> {
    return mockVersions
  }

  async select(deviceId: string, versionId: string): Promise<Device> {
    const v = mockVersions.find((x) => x.id === versionId)
    if (!v) throw new Error('Unknown version')
    this.devices.log(deviceId, 'info', `Selected app version ${v.version}`)
    return this.devices.update(deviceId, { selectedVersionId: versionId })
  }

  async install(deviceId: string, signal?: AbortSignal): Promise<Device> {
    const d = this.devices.get(deviceId)
    if (d.connection !== 'connected') throw new Error('Device is not connected')
    const v = mockVersions.find((x) => x.id === d.selectedVersionId)
    if (!v) throw new Error('No version selected')
    if (d.installedVersionId === v.id) {
      this.devices.log(deviceId, 'info', `Version ${v.version} already installed`)
      return d
    }
    const log = (m: string, l: 'info' | 'success' = 'info'): void => this.devices.log(deviceId, l, m)
    if (!v.archived) {
      log(`Downloading ${v.version} with ipatool (id ${v.id})`)
      await sleep(rand(900, 1600), signal)
    }
    log('Uninstalling current build')
    await sleep(rand(400, 800), signal)
    log(`Installing ${v.version}`)
    await sleep(rand(900, 1700), signal)
    log(`Installed ${v.version}`, 'success')
    return this.devices.update(deviceId, { installedVersionId: v.id })
  }

  async addAppleId(deviceId: string, appleId: NewAppleId): Promise<Device> {
    const email = appleId.email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Invalid email')
    if (!appleId.password) throw new Error('Password is required')
    const d = this.devices.get(deviceId)
    if (d.appleIds.some((a) => a.email === email)) throw new Error('Apple ID already added')
    // Mock: the password is dropped. The real impl stores it in the OS keychain (keytar/safeStorage).
    const entry = { id: uid(), email, note: appleId.note?.trim() || undefined, addedAt: Date.now() }
    this.devices.log(deviceId, 'info', `Apple ID added: ${email}`)
    return this.devices.update(deviceId, { appleIds: [...d.appleIds, entry] })
  }

  async removeAppleId(deviceId: string, appleIdId: string): Promise<Device> {
    const d = this.devices.get(deviceId)
    return this.devices.update(deviceId, { appleIds: d.appleIds.filter((a) => a.id !== appleIdId) })
  }
}
