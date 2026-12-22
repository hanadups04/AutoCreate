import type { AppVersion, Device } from '@shared/types'
import type { VersionService } from '../VersionService'
import { notImplemented } from './notImplemented'

/**
 * TODO(real):
 * - listVersions(): `ipatool list-versions -b <bundleId> --format json`.
 * - install(): if not archived, `ipatool download -b <id> --external-version-id <v> -o %AppData%/ipas/<bundle>/<ver>.ipa`;
 *   then `ios uninstall <bundleId> --udid X` and `ios install --path <ipa> --udid X`.
 * - Apple IDs: store passwords with Electron safeStorage, never in plain settings.
 */
export class RealVersionService implements VersionService {
  async listVersions(): Promise<AppVersion[]> {
    return notImplemented('ipatool list-versions')
  }
  async select(): Promise<Device> {
    return notImplemented('version select')
  }
  async install(): Promise<Device> {
    return notImplemented('ipatool download + go-ios install')
  }
  async addAppleId(): Promise<Device> {
    return notImplemented('Apple ID storage')
  }
  async removeAppleId(): Promise<Device> {
    return notImplemented('Apple ID storage')
  }
}
