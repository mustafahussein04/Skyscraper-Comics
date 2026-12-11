import { readonly, ref } from 'vue'
import {
  getEventCategories,
  type EventCategoryRecord,
} from '@/services/api'
import { EVENT_CATEGORIES, DEFAULT_CATEGORY_COLOR } from '@/config/eventCategories'

// Live list of event categories, shared across the admin editor, the public
// calendar legend, and anywhere else that colors an event. Seeded from the
// hardcoded config so the UI isn't blank during the initial API call.
const categories = ref<EventCategoryRecord[]>(
  EVENT_CATEGORIES.map((c, i) => ({ id: -(i + 1), name: c.name, color: c.color })),
)
let loading: Promise<EventCategoryRecord[]> | null = null

export function useEventCategories() {
  return {
    categories: readonly(categories),
    load: async () => {
      if (loading) return loading
      loading = getEventCategories()
        .then(list => {
          categories.value = list
          return list
        })
        .catch(() => categories.value)
      return loading
    },
    refresh: async () => {
      loading = null
      const list = await getEventCategories().catch(() => null)
      if (list) categories.value = list
      return categories.value
    },
    apply: (list: EventCategoryRecord[]) => {
      categories.value = list
    },
    colorFor: (name: string): string =>
      categories.value.find(c => c.name === name)?.color ?? DEFAULT_CATEGORY_COLOR,
  }
}
