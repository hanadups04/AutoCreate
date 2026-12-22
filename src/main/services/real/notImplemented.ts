export const notImplemented = (what: string): never => {
  throw new Error(`Real mode: ${what} is not implemented yet. Run with USE_MOCK=1.`)
}
