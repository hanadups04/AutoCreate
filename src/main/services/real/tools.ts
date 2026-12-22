import path from 'path'
import { app } from 'electron'

/**
 * Bundled CLI tools live in resources/bin (electron-builder extraResources),
 * outside the asar so they can run. A path set in Settings wins.
 */
export function toolPath(name: 'ios.exe' | 'ipatool.exe', override?: string): string {
  if (override) return override
  const base = app.isPackaged
    ? path.join(process.resourcesPath, 'bin')
    : path.join(app.getAppPath(), 'resources', 'bin')
  return path.join(base, name)
}
