import { contextBridge, ipcRenderer } from "electron";
import { EVENT_NAMES, INVOKE_CHANNELS, type Api } from "@shared/ipc";

const api: Api = {
  invoke: ((channel: string, req?: unknown) => {
    if (!(INVOKE_CHANNELS as string[]).includes(channel)) {
      return Promise.reject(new Error(`Blocked channel ${channel}`));
    }
    return ipcRenderer.invoke(channel, req);
  }) as Api["invoke"],
  on: ((event: string, cb: (payload: unknown) => void) => {
    if (!(EVENT_NAMES as string[]).includes(event))
      throw new Error(`Blocked event ${event}`);
    const listener = (_e: Electron.IpcRendererEvent, payload: unknown): void =>
      cb(payload);
    ipcRenderer.on(`event:${event}`, listener);
    return () => ipcRenderer.removeListener(`event:${event}`, listener);
  }) as Api["on"],
};

contextBridge.exposeInMainWorld("api", api);

contextBridge.exposeInMainWorld("ipatool", {
  login: (email: string, password: string, code?: string) =>
    ipcRenderer.invoke("ipatool:login", email, password, code),
  authInfo: () => ipcRenderer.invoke("ipatool:authInfo"),
  versions: (bundleId: string) =>
    ipcRenderer.invoke("ipatool:versions", bundleId),
  download: (bundleId: string, versionId: string) =>
    ipcRenderer.invoke("ipatool:download", bundleId, versionId),
});
