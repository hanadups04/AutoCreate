import fs from 'fs/promises'
import path from 'path'
import type { ContentFolder, Device } from '@shared/types'
import type { DeviceService } from './DeviceService'

/**
 * Content folders live under settings.contentRoot. Each subfolder is a set:
 *   <root>/<set>/posts.json   [{ id, text, media: ["media/x.jpg"] }]
 *   <root>/<set>/media/...
 * This implementation is real (filesystem only) and used in both modes.
 */
export class ContentService {
  constructor(
    private devices: DeviceService,
    private getRoot: () => string
  ) {}

  async folders(): Promise<ContentFolder[]> {
    const root = this.getRoot()
    let entries: string[] = []
    try {
      entries = (await fs.readdir(root, { withFileTypes: true }))
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
    } catch {
      return []
    }
    const out: ContentFolder[] = []
    for (const name of entries) {
      const dir = path.join(root, name)
      out.push({ id: name, name, path: dir, itemCount: await countPosts(dir) })
    }
    return out
  }

  async assign(deviceId: string, folderId: string | null, postTarget: number): Promise<Device> {
    const target = Math.max(0, Math.floor(postTarget || 0))
    return this.devices.update(deviceId, { contentFolderId: folderId, postTarget: target })
  }
}

async function countPosts(dir: string): Promise<number> {
  try {
    const raw = await fs.readFile(path.join(dir, 'posts.json'), 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.length : 0
  } catch {
    return 0
  }
}
