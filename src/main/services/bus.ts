import { EventEmitter } from 'events'
import type { EventMap, EventName } from '@shared/ipc'

/** Typed event bus. Main/index.ts forwards every event to the renderer. */
class Bus {
  private ee = new EventEmitter()
  emit<E extends EventName>(event: E, payload: EventMap[E]): void {
    this.ee.emit(event, payload)
  }
  on<E extends EventName>(event: E, cb: (payload: EventMap[E]) => void): () => void {
    this.ee.on(event, cb)
    return () => this.ee.off(event, cb)
  }
}

export const bus = new Bus()
