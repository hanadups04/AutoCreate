import { app, ipcMain } from 'electron'
import type { InvokeChannel, InvokeMap } from '@shared/ipc'
import type { Services } from '../services'

type Handler<C extends InvokeChannel> = (req: InvokeMap[C]['req']) => Promise<InvokeMap[C]['res']> | InvokeMap[C]['res']
type Handlers = { [C in InvokeChannel]: Handler<C> }

export function registerHandlers(s: Services): void {
  const handlers: Handlers = {
    'app:info': () => ({ mode: s.mode, version: app.getVersion() }),
    'devices:list': () => s.devices.list(),
    'devices:logs': ({ deviceId }) => s.devices.getLogs(deviceId),
    'devices:vpnOff': ({ deviceId }) => s.devices.vpnOff(deviceId),
    'versions:list': () => s.versions.listVersions(s.settings.get().bundleId),
    'versions:select': ({ deviceId, versionId }) => s.versions.select(deviceId, versionId),
    'versions:install': ({ deviceId }) => s.versions.install(deviceId),
    'appleIds:add': ({ deviceId, appleId }) => s.versions.addAppleId(deviceId, appleId),
    'appleIds:remove': ({ deviceId, appleIdId }) => s.versions.removeAppleId(deviceId, appleIdId),
    'vpn:providers': () => s.vpn.providers(),
    'vpn:setCity': ({ deviceId, locationId }) => s.vpn.setCity(deviceId, locationId),
    'sms:providers': () => s.sms.providers(),
    'content:folders': () => s.content.folders(),
    'content:assign': ({ deviceId, folderId, postTarget }) => s.content.assign(deviceId, folderId, postTarget),
    'farm:state': () => s.farm.state(),
    'farm:start': () => s.farm.start(),
    'farm:stop': () => s.farm.stop(),
    'settings:get': () => s.settings.get(),
    'settings:update': async (patch) => {
      const next = s.settings.update(patch)
      if (patch.farmEnabled === false) await s.farm.stop()
      return next
    }
  }

  for (const channel of Object.keys(handlers) as InvokeChannel[]) {
    const h = handlers[channel] as (req: unknown) => unknown
    ipcMain.handle(channel, (_e, req) => h(req))
  }
}
