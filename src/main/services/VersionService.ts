import type { AppVersion, Device, NewAppleId } from '@shared/types'

export interface VersionService {
  listVersions(bundleId: string): Promise<AppVersion[]>
  select(deviceId: string, versionId: string): Promise<Device>
  /** Uninstall current build, install the selected one (clean data). */
  install(deviceId: string, signal?: AbortSignal): Promise<Device>
  addAppleId(deviceId: string, appleId: NewAppleId): Promise<Device>
  removeAppleId(deviceId: string, appleIdId: string): Promise<Device>
}
