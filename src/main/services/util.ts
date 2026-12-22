export const uid = (): string => Math.random().toString(36).slice(2, 10)

export const rand = (min: number, max: number): number =>
  Math.floor(min + Math.random() * (max - min + 1))

export class AbortedError extends Error {
  constructor() {
    super('Aborted')
  }
}

/** setTimeout that rejects with AbortedError when the signal fires. */
export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new AbortedError())
    const t = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = (): void => {
      clearTimeout(t)
      reject(new AbortedError())
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}
