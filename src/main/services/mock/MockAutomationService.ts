import type { AutomationService } from '../AutomationService'
import type { DeviceService } from '../DeviceService'
import { rand, sleep } from '../util'

export class MockAutomationService implements AutomationService {
  constructor(private devices: DeviceService) {}

  async signup(deviceId: string, signal?: AbortSignal): Promise<boolean> {
    const log = this.devices.log.bind(this.devices, deviceId)
    log('info', 'Attaching Frida to app')
    await sleep(rand(300, 700), signal)
    log('info', 'Sign-up: filling form')
    await sleep(rand(600, 1300), signal)
    if (Math.random() < 0.15) {
      log('error', 'Sign-up failed: element "Create account" not found (timeout 10s)')
      return false
    }
    log('success', 'Test account created')
    return true
  }

  async post(deviceId: string, folderId: string, index: number, signal?: AbortSignal): Promise<boolean> {
    const log = this.devices.log.bind(this.devices, deviceId)
    log('info', `Pushing media for ${folderId}/post-${String(index + 1).padStart(2, '0')}`)
    await sleep(rand(400, 900), signal)
    log('info', 'Composing post')
    await sleep(rand(500, 1100), signal)
    if (Math.random() < 0.08) {
      log('error', 'Post failed: upload did not finish')
      return false
    }
    log('success', `Posted item ${index + 1}`)
    return true
  }
}
