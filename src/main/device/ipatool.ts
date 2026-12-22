import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { bin, ipaDir } from "../paths";
import { getPassphrase } from "../secrets";

type Json = Record<string, any>;

// Run ipatool with the flags every call needs; return the last JSON line it prints
function ipatool(args: string[], timeoutMs = 10 * 60_000): Promise<Json> {
  const full = [
    ...args,
    "--format",
    "json",
    "--non-interactive",
    "--keychain-passphrase",
    getPassphrase(),
  ];
  return new Promise((resolve, reject) => {
    execFile(
      bin("ipatool.exe"),
      full,
      { windowsHide: true, timeout: timeoutMs, maxBuffer: 16 * 1024 * 1024 },
      (err, stdout, stderr) => {
        const lines = stdout.trim().split(/\r?\n/).filter(Boolean);
        let last: Json = {};
        try {
          last = lines.length ? JSON.parse(lines[lines.length - 1]) : {};
        } catch {
          /* not JSON */
        }
        if (err)
          return reject(
            new Error(last.error ?? (stderr.trim() || err.message)),
          );
        resolve(last);
      },
    );
  });
}

export async function login(
  email: string,
  password: string,
  authCode?: string,
) {
  const args = ["auth", "login", "--email", email, "--password", password];
  if (authCode) args.push("--auth-code", authCode);
  try {
    return { ok: true as const, info: await ipatool(args, 60_000) };
  } catch (e: any) {
    // Adjust this test to match the 2FA message you saw in Step 1
    if (/auth.?code|2fa|two.?factor/i.test(e.message))
      return { ok: false as const, needsCode: true };
    throw e;
  }
}

export const authInfo = () => ipatool(["auth", "info"], 30_000);

export const listVersions = (bundleId: string) =>
  ipatool(["list-versions", "-b", bundleId], 60_000);

export async function download(bundleId: string, versionId: string) {
  const dir = ipaDir(bundleId);
  const file = path.join(dir, `${versionId}.ipa`);
  await fs.mkdir(dir, { recursive: true });
  try {
    await fs.access(file);
    return file;
  } catch {
    /* not archived yet */
  } // reuse the saved copy
  await ipatool([
    "download",
    "-b",
    bundleId,
    "--external-version-id",
    versionId,
    "--purchase",
    "-o",
    file,
  ]);
  return file;
}
