/** In-app automation (Frida RPC in the real impl: tap/type/exists/dump/importToPhotos). */
export interface AutomationService {
  /** Create a flagged test account. Resolves true on success. */
  signup(deviceId: string, signal?: AbortSignal): Promise<boolean>
  /** Push media + post the next content item. Resolves true on success. */
  post(deviceId: string, folderId: string, index: number, signal?: AbortSignal): Promise<boolean>
}
