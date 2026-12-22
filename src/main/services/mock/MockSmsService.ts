import type { SmsProvider } from '@shared/types'
import type { SmsService } from '../SmsService'
import { mockSmsProviders } from './data'

export class MockSmsService implements SmsService {
  async providers(): Promise<SmsProvider[]> {
    return mockSmsProviders
  }
}
