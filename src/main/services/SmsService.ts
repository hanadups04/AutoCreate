import type { SmsProvider } from '@shared/types'

export interface SmsService {
  providers(): Promise<SmsProvider[]>
}
