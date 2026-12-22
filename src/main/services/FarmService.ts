import type { FarmState } from '@shared/types'

export interface FarmService {
  state(): FarmState
  start(): Promise<FarmState>
  stop(): Promise<FarmState>
}
