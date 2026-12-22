import type { AutomationService } from '../AutomationService'
import { notImplemented } from './notImplemented'

/**
 * TODO(real): frida (npm, rebuilt with @electron/rebuild) attached via frida.getUsbDevice().
 * Agent compiled with frida-compile + frida-objc-bridge exports tap/type/exists/dump/importToPhotos.
 * Media is sent with script.post({ type: 'file', name }, buffer). Selector maps per version range.
 */
export class RealAutomationService implements AutomationService {
  async signup(): Promise<boolean> {
    return notImplemented('Frida sign-up flow')
  }
  async post(): Promise<boolean> {
    return notImplemented('Frida post flow')
  }
}
