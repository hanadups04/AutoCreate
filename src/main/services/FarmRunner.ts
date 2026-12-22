import type {
  DeviceRunStatus,
  FarmState,
  Metrics,
  StepId,
  StepState,
  TaskItem
} from '@shared/types'
import type { AutomationService } from './AutomationService'
import type { DeviceService } from './DeviceService'
import type { FarmService } from './FarmService'
import type { SettingsService } from './SettingsService'
import type { VersionService } from './VersionService'
import type { VpnService } from './VpnService'
import { bus } from './bus'
import { AbortedError, sleep } from './util'

const STEPS: { id: StepId; label: string }[] = [
  { id: 'install', label: 'Install selected app version' },
  { id: 'vpn', label: 'Connect VPN city & verify exit IP' },
  { id: 'signup', label: 'Sign up test account' },
  { id: 'post', label: 'Post test content' }
]

/**
 * Runs the test loop (tech summary §7) on every connected device in parallel:
 *   install selected version → VPN city → [sign-up → post] until the post target is reached.
 * It only depends on service interfaces, so mock and real modes share it.
 */
export class FarmRunner implements FarmService {
  private running = false
  private abort: AbortController | null = null
  private metrics: Metrics = { totalSuccess: 0, totalFailed: 0 }
  private runs = new Map<string, DeviceRunStatus>()
  private stepStates = new Map<string, Record<StepId, StepState>>()
  private stepTimes = new Map<string, number[]>()

  constructor(
    private devices: DeviceService,
    private versions: VersionService,
    private vpn: VpnService,
    private automation: AutomationService,
    private settings: SettingsService
  ) {}

  state(): FarmState {
    return {
      running: this.running,
      tasks: this.tasks(),
      metrics: this.metrics,
      devices: [...this.runs.values()]
    }
  }

  async start(): Promise<FarmState> {
    if (!this.settings.get().farmEnabled) throw new Error('The farm is turned off in Settings')
    if (this.running) return this.state()
    const targets = (await this.devices.list()).filter((d) => d.connection === 'connected')
    if (targets.length === 0) throw new Error('No connected iPhones')

    this.running = true
    this.abort = new AbortController()
    this.runs.clear()
    this.stepStates.clear()
    for (const d of targets) {
      this.devices.update(d.id, { postedCount: 0 })
      this.stepStates.set(d.id, { install: 'pending', vpn: 'pending', signup: 'pending', post: 'pending' })
      this.stepTimes.set(d.id, [])
      this.setRun(d.id, { status: 'running', currentStep: null, success: 0, failed: 0, avgStepMs: 0 })
    }
    this.emitAll()

    const signal = this.abort.signal
    Promise.allSettled(targets.map((d) => this.runDevice(d.id, signal))).then(() => {
      if (this.abort?.signal === signal) {
        this.running = false
        this.abort = null
        this.emitAll()
      }
    })
    return this.state()
  }

  async stop(): Promise<FarmState> {
    if (!this.running) return this.state()
    this.abort?.abort()
    this.abort = null
    this.running = false
    // Steps interrupted mid-flight go back to pending so the checklist doesn't keep spinning.
    for (const s of this.stepStates.values()) {
      for (const k of Object.keys(s) as StepId[]) if (s[k] === 'running') s[k] = 'pending'
    }
    for (const [id, r] of this.runs) {
      if (r.status === 'running') {
        this.setRun(id, { status: 'stopped', currentStep: null })
        this.devices.log(id, 'warn', 'Run stopped by operator')
      }
    }
    this.emitAll()
    return this.state()
  }

  private async runDevice(id: string, signal: AbortSignal): Promise<void> {
    try {
      await this.step(id, 'install', () => this.versions.install(id, signal))

      const d = this.devices.get(id)
      if (d.vpnLocationId) {
        await this.step(id, 'vpn', () => this.vpn.setCity(id, d.vpnLocationId!, signal))
      } else {
        this.devices.log(id, 'warn', 'No VPN city selected, skipping VPN step')
        this.setStep(id, 'vpn', 'done')
      }

      const folder = this.devices.get(id).contentFolderId
      if (!folder) {
        this.devices.log(id, 'warn', 'No content folder assigned, nothing to post')
        this.setStep(id, 'signup', 'done')
        this.setStep(id, 'post', 'done')
        this.setRun(id, { status: 'finished', currentStep: null })
        return
      }

      let attempts = 0
      while (this.devices.get(id).postedCount < this.devices.get(id).postTarget) {
        if (++attempts > this.devices.get(id).postTarget * 3) {
          throw new Error('Too many failures, giving up on this device')
        }
        const ok = await this.step(id, 'signup', () => this.automation.signup(id, signal), true)
        this.bumpMetrics(id, ok)
        if (!ok) {
          await sleep(800, signal)
          continue
        }
        const idx = this.devices.get(id).postedCount
        const posted = await this.step(id, 'post', () => this.automation.post(id, folder, idx, signal), true)
        if (posted) this.devices.update(id, { postedCount: idx + 1 })
        await sleep(500, signal)
      }
      this.setRun(id, { status: 'finished', currentStep: null })
      this.devices.log(id, 'success', 'Run finished')
    } catch (e) {
      if (e instanceof AbortedError) return
      const msg = e instanceof Error ? e.message : String(e)
      this.devices.log(id, 'error', msg)
      this.setRun(id, { status: 'error', currentStep: null })
    }
  }

  /** Run one step, tracking timing and checklist state. `soft` = boolean result, failure is not fatal. */
  private async step<T>(id: string, stepId: StepId, fn: () => Promise<T>, soft = false): Promise<T> {
    this.setStep(id, stepId, 'running')
    this.setRun(id, { currentStep: stepId })
    const t0 = Date.now()
    try {
      const res = await fn()
      this.recordTime(id, Date.now() - t0)
      this.setStep(id, stepId, soft && res === false ? 'failed' : 'done')
      return res
    } catch (e) {
      if (!(e instanceof AbortedError)) this.setStep(id, stepId, 'failed')
      throw e
    }
  }

  private bumpMetrics(id: string, ok: boolean): void {
    const r = this.runs.get(id)!
    if (ok) this.metrics = { ...this.metrics, totalSuccess: this.metrics.totalSuccess + 1 }
    else this.metrics = { ...this.metrics, totalFailed: this.metrics.totalFailed + 1 }
    this.setRun(id, ok ? { success: r.success + 1 } : { failed: r.failed + 1 })
    bus.emit('metrics', this.metrics)
  }

  private recordTime(id: string, ms: number): void {
    const arr = this.stepTimes.get(id) ?? []
    arr.push(ms)
    this.stepTimes.set(id, arr)
    this.setRun(id, { avgStepMs: Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) })
  }

  private setRun(id: string, patch: Partial<DeviceRunStatus>): void {
    const prev: DeviceRunStatus = this.runs.get(id) ?? {
      deviceId: id,
      status: 'idle',
      currentStep: null,
      success: 0,
      failed: 0,
      avgStepMs: 0
    }
    const next = { ...prev, ...patch }
    this.runs.set(id, next)
    bus.emit('deviceRun', next)
  }

  private setStep(id: string, stepId: StepId, state: StepState): void {
    const s = this.stepStates.get(id)
    if (!s) return
    s[stepId] = state
    bus.emit('tasks', this.tasks())
  }

  /** Aggregate per-device step states into one checklist. */
  private tasks(): TaskItem[] {
    const all = [...this.stepStates.values()]
    return STEPS.map(({ id, label }) => {
      const states = all.map((s) => s[id])
      let state: StepState = 'pending'
      if (states.length === 0) state = 'pending'
      else if (states.includes('running')) state = 'running'
      else if (states.every((x) => x === 'done')) state = 'done'
      else if (states.includes('failed')) state = 'failed'
      else if (states.some((x) => x === 'done')) state = 'running'
      return { id, label, state }
    })
  }

  private emitAll(): void {
    bus.emit('farm', this.state())
  }
}
