import { ref, readonly } from 'vue'
import { getSettings, type SiteSettings } from '@/services/api'

// Shared reactive site settings — one fetch per page load, then any caller
// (HomePage, AppFooter, admin editor) stays in sync via the same ref.
const DEFAULT_SETTINGS: SiteSettings = {
  promo_banner_enabled: 'false',
  promo_banner_eyebrow: 'FEATURED',
  promo_banner_title: 'New arrivals this week',
  promo_banner_subtitle: 'Fresh releases in-store now',
  promo_banner_cta_text: 'Shop Now',
  promo_banner_cta_url: '/products',
  promo_banner_image: '',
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

const settings = ref<SiteSettings>({ ...DEFAULT_SETTINGS })
let loading: Promise<SiteSettings> | null = null

export function useSiteSettings() {
  return {
    settings: readonly(settings),
    load: async () => {
      if (loading) return loading
      loading = getSettings()
        .then(s => {
          settings.value = { ...DEFAULT_SETTINGS, ...s }
          return settings.value
        })
        .catch(() => settings.value) // keep defaults on failure; don't block the page
      return loading
    },
    refresh: async () => {
      loading = null
      const fresh = await getSettings().catch(() => null)
      if (fresh) settings.value = { ...DEFAULT_SETTINGS, ...fresh }
      return settings.value
    },
    // Applied immediately after an admin save so the page updates without a reload
    apply: (next: SiteSettings) => {
      settings.value = { ...DEFAULT_SETTINGS, ...next }
    },
  }
}
