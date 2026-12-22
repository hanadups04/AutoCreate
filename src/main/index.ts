import { app, BrowserWindow, shell } from "electron";
import path from "path";
import { EVENT_NAMES } from "@shared/ipc";
import { registerHandlers } from "./ipc/handlers";
import { bus } from "./services/bus";
import { createServices } from "./services";
import { ipcMain } from "electron";
import * as ipatool from "./device/ipatool";

function createWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    backgroundColor: "#0b0d12",
    title: "AutoCreate",
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  win.once("ready-to-show", () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
  if (process.env.ELECTRON_RENDERER_URL)
    win.loadURL(process.env.ELECTRON_RENDERER_URL);
  else win.loadFile(path.join(__dirname, "../renderer/index.html"));
  return win;
}

app.whenReady().then(() => {
  const services = createServices();
  registerHandlers(services);

  // Forward every bus event to all open windows.
  for (const name of EVENT_NAMES) {
    bus.on(name, (payload) => {
      for (const w of BrowserWindow.getAllWindows()) {
        if (!w.isDestroyed()) w.webContents.send(`event:${name}`, payload);
      }
    });
  }

  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
  app.on("before-quit", () => {
    services.farm.stop();
    services.devices.dispose();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

ipcMain.handle(
  "ipatool:login",
  (_e, email: string, password: string, code?: string) =>
    ipatool.login(email, password, code),
);
ipcMain.handle("ipatool:authInfo", () => ipatool.authInfo());
ipcMain.handle("ipatool:versions", (_e, bundleId: string) =>
  ipatool.listVersions(bundleId),
);
ipcMain.handle("ipatool:download", (_e, bundleId: string, versionId: string) =>
  ipatool.download(bundleId, versionId),
);
