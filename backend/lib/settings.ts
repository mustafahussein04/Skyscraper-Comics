import { getClient, toObjects } from './db'

export const DEFAULT_SETTINGS = {
  // Promo banner (TCGplayer-style strip above the main hero)
  promo_banner_enabled: 'false',
  promo_banner_eyebrow: 'FEATURED',
  promo_banner_title: 'New arrivals this week',
  promo_banner_subtitle: 'Fresh releases in-store now',
  promo_banner_cta_text: 'Shop Now',
  promo_banner_cta_url: '/products',
  promo_banner_image: '',

  // Footer
  footer_tagline: 'Here in Natomas for your Comic and Trading Card game needs! Buy • Sell • Trade!!',
  footer_hours: 'Every Day: 12pm - 10pm',
  footer_address_line1: '3291 Truxel Rd. Suite 11',
  footer_address_line2: 'Sacramento, California 95833',
  footer_phone: '(916) 515-8293',
  footer_email: 'skyscrapercomics1@gmail.com',
  footer_facebook_url: 'https://www.facebook.com/Skyscrapercomics/',
  footer_facebook_label: 'Skyscrapercomics',
  footer_instagram_url: 'https://www.instagram.com/skyscraper_comics/',
  footer_instagram_label: '@skyscraper_comics',
  footer_copyright: '© 2026 Skyscraper Comics. All rights reserved.',
}

export type SettingKey = keyof typeof DEFAULT_SETTINGS

export async function getAllSettings(): Promise<Record<string, string>> {
  const db = await getClient()
  const rs = await db.execute('SELECT key, value FROM site_settings')
  const rows = toObjects<{ key: string; value: string }>(rs)
  const stored = Object.fromEntries(rows.map(r => [r.key, r.value]))
  return { ...DEFAULT_SETTINGS, ...stored }
}

export async function updateSettings(updates: Record<string, unknown>): Promise<void> {
  const db = await getClient()
  const valid = new Set(Object.keys(DEFAULT_SETTINGS))
  for (const [key, value] of Object.entries(updates)) {
    if (!valid.has(key)) continue
    await db.execute({
      sql: 'INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)',
      args: [key, String(value ?? '')],
    })
  }
}
