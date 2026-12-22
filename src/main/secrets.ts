import { app, safeStorage } from "electron";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const file = () => path.join(app.getPath("userData"), "ipatool.key");
let cached: string | null = null;

export function getPassphrase(): string {
  if (cached) return cached;
  if (fs.existsSync(file())) {
    cached = safeStorage.decryptString(fs.readFileSync(file()));
  } else {
    cached = crypto.randomBytes(24).toString("hex");
    fs.writeFileSync(file(), safeStorage.encryptString(cached));
  }
  return cached;
}
