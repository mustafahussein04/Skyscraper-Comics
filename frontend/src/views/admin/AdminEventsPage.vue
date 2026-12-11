<template>
  <section class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-sm font-semibold uppercase tracking-widest text-violet-600">Management area</p>
        <h2 class="mt-2 text-3xl font-bold text-gray-900">Events</h2>
        <p class="mt-3 max-w-2xl text-gray-600">
          Create, edit, and manage upcoming store events, tournaments, and game nights.
        </p>
      </div>

      <div class="flex items-center gap-3">
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
          @click="showCategoriesModal = true"
        >
          <Tags class="h-4 w-4" aria-hidden="true" />
          Customize categories
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-800"
          @click="addingEvent = true"
        >
          <Plus class="h-5 w-5" aria-hidden="true" />
          Add new Event
        </button>
      </div>
    </div>

    <CustomizeCategoriesModal v-if="showCategoriesModal" @close="showCategoriesModal = false" @changed="refreshCategories" />

    <p v-if="successMessage" role="status" class="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-800">
      {{ successMessage }}
    </p>

    <p v-if="errorMessage" role="alert" class="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
      {{ errorMessage }}
    </p>

    <p v-if="loading" class="text-sm text-gray-500">Loading events…</p>

    <!-- Upcoming events list -->
    <div v-else class="space-y-4">
      <article
        v-for="event in upcomingEvents"
        :key="event.id"
        class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
      >
        <div class="flex gap-4">
          <!-- Event image, or monogram fallback -->
          <img
            v-if="event.image"
            :src="event.image"
            :alt="event.title"
            class="h-20 w-20 flex-shrink-0 rounded-xl object-cover"
          />
          <div
            v-else
            class="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-900 to-violet-700"
          >
            <span class="text-2xl font-bold text-white">{{ event.title.charAt(0) }}</span>
          </div>

          <div class="flex min-w-0 flex-1 flex-col">
            <h3 class="font-bold text-gray-900">{{ event.title }}</h3>
            <p class="mt-3 text-sm text-gray-500">{{ event.description }}</p>

            <div class="mt-auto flex items-center justify-between gap-2 pt-2">
              <p class="text-xs font-medium text-violet-600">{{ formatEventDate(event.date) }} · {{ event.time }}</p>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                  :aria-label="`Edit ${event.title}`"
                  @click="editingEvent = event"
                >
                  <Pencil class="h-4 w-4" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  :aria-label="`Delete ${event.title}`"
                  @click="handleDelete(event)"
                >
                  <Trash2 class="h-4 w-4" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </article>

      <div v-if="upcomingEvents.length === 0" class="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
        <p class="font-semibold text-gray-700">No upcoming events</p>
      </div>

      <!-- Past events (collapsed by default) — exposed so stale rows can be deleted -->
      <div v-if="pastEvents.length > 0" class="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <button
          type="button"
          class="flex w-full items-center justify-between gap-2 px-5 py-4 text-left hover:bg-gray-50 transition-colors rounded-2xl"
          :aria-expanded="showPast"
          @click="showPast = !showPast"
        >
          <div>
            <h3 class="text-sm font-bold text-gray-900">Past events</h3>
            <p class="text-xs text-gray-500">{{ pastEvents.length }} event{{ pastEvents.length === 1 ? '' : 's' }} that already happened</p>
          </div>
          <ChevronDown class="h-5 w-5 text-gray-400 transition-transform" :class="{ 'rotate-180': showPast }" aria-hidden="true" />
        </button>

        <div v-if="showPast" class="border-t border-gray-100 divide-y divide-gray-100">
          <div
            v-for="event in pastEvents"
            :key="event.id"
            class="flex items-center justify-between gap-3 px-5 py-3"
          >
            <div class="min-w-0">
              <p class="font-semibold text-gray-900 truncate">{{ event.title }}</p>
              <p class="text-xs text-gray-500">{{ formatEventDate(event.date) }} · {{ event.category || 'No category' }}</p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button
                type="button"
                class="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100"
                @click="editingEvent = event"
              >
                <Pencil class="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                class="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                @click="handleDelete(event)"
              >
                <Trash2 class="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit modal (also used for adding — id === 0 means new) -->
    <AdminEventEditModal
      v-if="editingEvent !== null || addingEvent"
      :event="editingEvent ?? blankEvent()"
      @close="editingEvent = null; addingEvent = false"
      @save="handleModalSave"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { ChevronDown, Pencil, Plus, Tags, Trash2 } from 'lucide-vue-next'
import type { AdminEvent } from '@/types/event'
import AdminEventEditModal from '@/components/admin/AdminEventEditModal.vue'
import CustomizeCategoriesModal from '@/components/admin/CustomizeCategoriesModal.vue'
import { getEvents, createEvent, updateEvent, deleteEvent as apiDeleteEvent } from '@/services/api'
import { useEventCategories } from '@/composables/useEventCategories'

const loading = ref(true)
const errorMessage = ref('')
const successMessage = ref('')
const events = ref<AdminEvent[]>([])

const editingEvent = ref<AdminEvent | null>(null)
const addingEvent = ref(false)
const showCategoriesModal = ref(false)
const showPast = ref(false)

const { load: loadCategories, refresh: refreshCategories } = useEventCategories()

onMounted(async () => {
  void loadCategories()
  try {
    events.value = await getEvents()
  } catch {
    errorMessage.value = 'Failed to load events. Is the backend running?'
  } finally {
    loading.value = false
  }
})

const blankEvent = (): AdminEvent => ({
  id: 0,
  title: '',
  description: '',
  date: '',
  category: '',
  time: '',
  game: '',
  capacity: '',
  entryFee: '',
  registrationLink: '',
})

const getLocalToday = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const isValidDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
}

const validateEvent = (event: AdminEvent): string | null => {
  if (!event.title.trim()) return 'Enter an event title.'
  if (!event.date || !isValidDate(event.date)) return 'Enter a valid event date.'
  const time = event.time.trim()
  const timePattern =
    /^(?:(?:0?[1-9]|1[0-2]):[0-5]\d\s?(?:AM|PM)|(?:[01]\d|2[0-3]):[0-5]\d)(?:\s*[-–]\s*(?:(?:0?[1-9]|1[0-2]):[0-5]\d\s?(?:AM|PM)|(?:[01]\d|2[0-3]):[0-5]\d))?$/i

  if (!timePattern.test(time)) {
    return 'Enter a time or range, such as 2:00 PM - 5:00 PM.'
}

  if (event.capacity.trim()) {
    const capacity = Number(event.capacity)
    if (!Number.isInteger(capacity) || capacity <= 0) {
      return 'Capacity must be a positive whole number.'
    }
  }

  if (event.entryFee.trim()) {
    const entryFee = Number(event.entryFee)
    if (!Number.isFinite(entryFee) || entryFee < 0) {
      return 'Entry fee must be zero or greater.'
    }
  }

  return null
}

const upcomingEvents = computed(() => {
  const today = getLocalToday()

  return events.value
    .filter(event => isValidDate(event.date) && event.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
})

const pastEvents = computed(() => {
  const today = getLocalToday()

  return events.value
    .filter(event => isValidDate(event.date) && event.date < today)
    .sort((a, b) => b.date.localeCompare(a.date)) // most recent first
})

const handleDelete = async (event: AdminEvent) => {
  if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return
  errorMessage.value = ''
  successMessage.value = ''
  try {
    await apiDeleteEvent(event.id)
    events.value = events.value.filter(e => e.id !== event.id)
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to delete event.'
  }
}

const handleModalSave = async (updated: AdminEvent) => {
  errorMessage.value = ''
  successMessage.value = ''
  try {
    if (updated.id === 0) {
      const { id: _id, ...data } = updated
      const created = await createEvent(data)
      events.value.push(created)
      addingEvent.value = false
      // SCRUM-87: success confirmation, list updates immediately above
      successMessage.value = `Event "${created.title}" created.`
    } else {
      const { id, ...data } = updated
      const saved = await updateEvent(id, data)
      events.value = events.value.map(event =>
        event.id === saved.id ? saved : event
      )
      editingEvent.value = null
      // SCRUM-87: success confirmation, updated event appears in the list below
      successMessage.value = `Event "${saved.title}" updated.`
    }
  } catch (err) {
    errorMessage.value = err instanceof Error
      ? err.message
      : 'Failed to save event.'
  }
}

const formatEventDate = (iso: string) => {
  const date = new Date(iso + 'T00:00:00')
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}
</script>
