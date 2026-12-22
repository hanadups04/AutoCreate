import fs from 'fs'
import path from 'path'
import { app } from 'electron'
import type { Settings } from '@shared/types'
import { bus } from './bus'

const defaults = (): Settings => ({
  username: 'QA Operator',
  farmEnabled: true,
  bundleId: 'com.yourco.app',
  smsProviderId: null,
  vpnProviderId: 'expressvpn',
  contentRoot: app.isPackaged
    ? path.join(app.getPath('userData'), 'test-content')
    : path.join(process.cwd(), 'test-content'),
  toolPaths: { goIos: '', ipatool: '' }
})

/** Settings persisted as JSON in %AppData%/<app>/settings.json. */
export class SettingsService {
  private file = path.join(app.getPath('userData'), 'settings.json')
  private value: Settings

  constructor() {
    const base = defaults()
    try {
      const saved = JSON.parse(fs.readFileSync(this.file, 'utf8')) as Partial<Settings>
      this.value = { ...base, ...saved, toolPaths: { ...base.toolPaths, ...saved.toolPaths } }
    } catch {
      this.value = base
    }
  }

  get(): Settings {
    return this.value
  }

  update(patch: Partial<Settings>): Settings {
    this.value = {
      ...this.value,
      ...patch,
      toolPaths: { ...this.value.toolPaths, ...(patch.toolPaths ?? {}) }
    }
    fs.mkdirSync(path.dirname(this.file), { recursive: true })
    fs.writeFileSync(this.file, JSON.stringify(this.value, null, 2))
    bus.emit('settings', this.value)
    return this.value
  }
}
