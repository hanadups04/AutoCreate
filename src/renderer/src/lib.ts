/** Strip Electron's "Error invoking remote method 'x': Error: " prefix. */
export function errMessage(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e)
  return msg.replace(/^Error invoking remote method '[^']+': (Error: )?/, '')
}

export const cx = (...c: (string | false | null | undefined)[]): string => c.filter(Boolean).join(' ')

export const shortUdid = (u: string): string => (u.length > 12 ? `${u.slice(0, 8)}…${u.slice(-4)}` : u)

export const time = (ts: number): string =>
  new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
