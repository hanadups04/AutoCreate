import type { AppVersion, Device, SmsProvider, VpnProvider } from '@shared/types'

export const mockVersions: AppVersion[] = [
  { id: '869412001', version: '5.4.0', releasedAt: '2026-11-28', archived: true },
  { id: '868904117', version: '5.3.2', releasedAt: '2026-10-14', archived: true },
  { id: '867550230', version: '5.2.0', releasedAt: '2026-08-30', archived: true },
  { id: '865118742', version: '4.9.1', releasedAt: '2026-05-02', archived: false },
  { id: '861003355', version: '4.5.0', releasedAt: '2025-12-11', archived: false },
  { id: '855210981', version: '3.2.0', releasedAt: '2025-04-19', archived: true }
]

const loc = (id: string, country: string, city: string, latencyMs: number | null, available = true) => ({
  id,
  country,
  city,
  shortcutName: `ExpressVPN ${city}`,
  latencyMs,
  available
})

export const mockVpnProviders: VpnProvider[] = [
  {
    id: 'expressvpn',
    name: 'ExpressVPN',
    locations: [
      loc('ev-us-nyc', 'United States', 'New York', 182),
      loc('ev-us-la', 'United States', 'Los Angeles', 164),
      loc('ev-uk-lon', 'United Kingdom', 'London', 221),
      loc('ev-de-fra', 'Germany', 'Frankfurt', 236),
      loc('ev-jp-tyo', 'Japan', 'Tokyo', 58),
      loc('ev-sg-sg', 'Singapore', 'Singapore', 41),
      loc('ev-au-syd', 'Australia', 'Sydney', 112),
      loc('ev-br-sao', 'Brazil', 'São Paulo', null, false)
    ]
  },
  {
    id: 'openvpn',
    name: 'OpenVPN Connect (.ovpn fallback)',
    locations: [
      loc('ov-us-chi', 'United States', 'Chicago', 190),
      loc('ov-nl-ams', 'Netherlands', 'Amsterdam', 228),
      loc('ov-hk-hk', 'Hong Kong', 'Hong Kong', 47)
    ]
  }
]

export const mockSmsProviders: SmsProvider[] = [
  { id: 'none', name: 'None (backend OTP bypass for test accounts)', balance: null },
  { id: 'mailosaur', name: 'Mailosaur SMS', balance: 120 },
  { id: 'twilio', name: 'Twilio test numbers', balance: 54.2 }
]

const base = (i: number, name: string, ios: string): Device => ({
  id: `dev-${i}`,
  name,
  udid: `00008020-00${i}A3C2E1F${i}0B${i}E`,
  model: 'iPhone X',
  iosVersion: ios,
  connection: 'connected',
  vpnConnected: false,
  vpnLocationId: null,
  exitIp: null,
  installedVersionId: mockVersions[0].id,
  selectedVersionId: mockVersions[0].id,
  appleIds: [],
  contentFolderId: null,
  postTarget: 5,
  postedCount: 0
})

export const seedDevices = (): Device[] => [
  { ...base(1, 'QA iPhone 1', '16.7.10'), vpnConnected: true, vpnLocationId: 'ev-jp-tyo', exitIp: '45.14.71.22' },
  { ...base(2, 'QA iPhone 2', '16.7.8'), installedVersionId: mockVersions[2].id, selectedVersionId: mockVersions[2].id },
  { ...base(3, 'QA iPhone 3', '16.7.10'), connection: 'disconnected' }
]
