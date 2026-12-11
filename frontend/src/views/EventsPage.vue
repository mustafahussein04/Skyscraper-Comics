<template>
  <div class="min-h-screen bg-white">

    <!-- Page Header -->
    <div class="px-4 sm:px-6 pt-8 sm:pt-10 pb-6 max-w-screen-xl mx-auto">
      <h1 class="text-3xl sm:text-4xl font-bold text-gray-900 mb-1">Events Calendar</h1>
      <p class="text-blue-600 text-sm">Join us for tournaments, game nights, and special events</p>
    </div>

    <!-- Two-row layout: calendar & upcoming events top, event category filtering bottom -->
    <div class="max-w-screen-xl mx-auto px-4 sm:px-6 pb-16">

      <!-- Stacks on mobile, side-by-side on lg+ -->
      <div class="flex flex-col gap-6 lg:flex-row lg:gap-8 lg:items-start">

        <!-- Calendar column: the legend lives inside it, so its right edge aligns with the calendar's -->
        <div class="flex-1 min-w-0">

          <!-- FullCalendar with custom header (FullCalendar's own toolbar buttons
               render chrome that resists CSS overrides — we own the header instead) -->
          <div class="rounded-lg overflow-hidden border border-gray-200 shadow-sm">
            <div class="flex items-center justify-between bg-blue-900 px-5 py-4">
              <button
                type="button"
                class="p-1 rounded hover:bg-white/15 transition-colors text-white"
                @click="calendarApi?.prev()"
                aria-label="Previous month"
              >
                <ChevronLeft class="w-5 h-5" />
              </button>
              <h2 class="text-white text-lg font-bold">{{ calendarTitle }}</h2>
              <button
                type="button"
                class="p-1 rounded hover:bg-white/15 transition-colors text-white"
                @click="calendarApi?.next()"
                aria-label="Next month"
              >
                <ChevronRight class="w-5 h-5" />
              </button>
            </div>
            <div class="overflow-x-auto">
              <!-- Minimum width keeps the 7 day columns legible; users can pan on narrow screens -->
              <div class="min-w-[560px]">
                <FullCalendar ref="calendarRef" :options="calendarOptions" />
              </div>
            </div>
          </div>

          <!-- Category filters -->
          <div class="mt-5 border border-gray-200 rounded-lg px-5 py-4">
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">

              <span class="text-sm font-semibold text-gray-700">
                Event Categories:
              </span>

              <button
                v-for="category in categories"
                :key="category.name"
                type="button"
                class="flex items-center gap-2 text-sm text-gray-700"
                @click="toggleCategory(category.name)"
              >
                <!-- Colored checkbox -->
                <span
                  class="w-4 h-4 rounded-sm flex items-center justify-center flex-shrink-0"
                  :style="{ backgroundColor: category.color }"
                >
                  <Check
                    v-if="selectedCategories.includes(category.name)"
                    class="w-3 h-3 text-white"
                    :stroke-width="3"
                  />
                </span>

                <span>{{ category.name }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Sidebar column: the day/upcoming box, with the admin button beneath it -->
        <div class="w-full lg:w-72 lg:flex-shrink-0 flex flex-col gap-4">

          <!-- Sidebar: toggles between Upcoming Events and Day Events -->
          <div class="border border-gray-200 rounded-lg p-5 overflow-y-auto max-h-[720px]">

          <!-- Day Events Panel -->
          <template v-if="selectedDate && selectedDayEvents.length > 0">
            <p class="text-sm font-bold text-gray-900 mb-4">Events on {{ formattedSelectedDate }}</p>

            <div v-for="(event, index) in selectedDayEvents" :key="event.title">
              <div :class="index > 0 ? 'mt-6 pt-6 border-t border-gray-200' : ''">
                <h3 class="text-xl font-bold text-gray-900 mb-4">{{ event.title }}</h3>

                <div class="flex flex-col gap-3 mb-4">
                  <div class="flex items-start gap-3">
                    <Clock class="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p class="text-sm font-semibold text-gray-900">Time</p>
                      <p class="text-sm text-gray-600">{{ event.extendedProps.time }}</p>
                    </div>
                  </div>
                  <div class="flex items-start gap-3">
                    <Gamepad2 class="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p class="text-sm font-semibold text-gray-900">Game</p>
                      <p class="text-sm text-gray-600">{{ event.extendedProps.game }}</p>
                    </div>
                  </div>
                  <div class="flex items-start gap-3">
                    <Users class="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p class="text-sm font-semibold text-gray-900">Capacity</p>
                      <p class="text-sm text-gray-600">{{ event.extendedProps.capacity }}</p>
                    </div>
                  </div>
                  <div class="flex items-start gap-3">
                    <DollarSign class="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p class="text-sm font-semibold text-gray-900">Entry Fee</p>
                      <p class="text-sm text-gray-600">{{ event.extendedProps.entryFee }}</p>
                    </div>
                  </div>
                </div>

                <div class="bg-gray-50 rounded-lg p-3 mb-4 text-sm text-gray-500">
                  {{ event.extendedProps.description }}
                </div>

                <a
                  v-if="event.extendedProps.registrationLink"
                  :href="event.extendedProps.registrationLink"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="block w-full bg-blue-900 text-white text-center font-semibold py-3 rounded-lg hover:bg-blue-800 transition-colors"
                >
                  Register for Event
                </a>
                <button v-else disabled class="w-full bg-gray-100 text-gray-500 font-semibold py-3 rounded-lg cursor-not-allowed">
                  Registration not available
                </button>
              </div>
            </div>

            <div class="text-center mt-6">
              <button
                @click="selectedDate = null; clearSelectionOutline()"
                class="text-blue-600 text-sm hover:underline"
              >
                View all events
              </button>
            </div>
          </template>

          <!-- Upcoming Events Panel -->
          <template v-else>
            <h2 class="text-lg font-bold text-gray-900 mb-5">Upcoming Events</h2>
            <p v-if="loading" class="text-sm text-gray-400">Loading…</p>
            <div v-else class="flex flex-col gap-5">
              <div v-for="event in sidebarEvents" :key="event.title + event.day" class="flex gap-3 items-start">
                <div class="flex-shrink-0 bg-blue-900 text-white rounded text-center w-14 py-2 leading-none">
                  <div class="text-2xl font-bold">{{ event.day }}</div>
                  <div class="text-xs uppercase tracking-wide mt-1">{{ event.month }}</div>
                </div>
                <div>
                  <p class="font-bold text-gray-900 text-sm leading-snug">{{ event.title }}</p>
                  <p class="text-gray-500 text-xs mt-0.5">{{ event.time }}</p>
                  <p class="text-gray-400 text-xs">{{ event.category }}</p>
                </div>
              </div>
              <p v-if="sidebarEvents.length === 0 && !loading" class="text-sm text-gray-400">No upcoming events.</p>
            </div>
          </template>
          </div>

          <!-- Admin: Manage Events — its own element under the sidebar box, independent of the two panels -->
          <div v-if="isAdmin" class="flex justify-center">
            <button
              type="button"
              class="bg-blue-900 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-800 transition-colors"
              @click="showManageModal = true"
            >
              Manage Events
            </button>
          </div>
        </div>
      </div>

    </div>
  </div>

  <!-- Manage Events Modal -->
  <Teleport to="body">
    <div
      v-if="showManageModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      @click.self="showManageModal = false"
    >
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 max-h-[90vh] flex flex-col">
        <!-- Modal header -->
        <div class="flex items-center justify-between px-6 py-5 border-b border-gray-200">
          <h2 class="text-2xl font-bold text-gray-900">Manage Events</h2>
          <button
            type="button"
            class="text-gray-400 hover:text-gray-600 transition-colors"
            @click="showManageModal = false"
          >
            <X class="w-6 h-6" />
          </button>
        </div>

        <!-- Modal body -->
        <div class="flex-1 overflow-y-auto px-6 py-5">
          <div class="flex items-center justify-between mb-4">
            <p class="text-sm text-gray-500">{{ rawEvents.length }} event{{ rawEvents.length !== 1 ? 's' : '' }} total</p>
            <button
              type="button"
              class="flex items-center gap-2 bg-blue-900 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors"
              @click="addingEvent = true"
            >
              <Plus class="w-4 h-4" />
              Add Event
            </button>
          </div>

          <div class="space-y-3">
            <div
              v-for="event in rawEvents"
              :key="event.id"
              class="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3"
            >
              <div>
                <p class="font-semibold text-gray-900">{{ event.title }}</p>
                <p class="text-sm text-gray-500">{{ event.date }} &middot; {{ event.category }}</p>
              </div>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="text-sm font-medium text-red-600 hover:text-red-800 px-3 py-1 rounded border border-red-200 hover:bg-red-50 transition-colors"
                  @click="handleDeleteEvent(event.id)"
                >
                  Delete
                </button>
              </div>
            </div>
            <p v-if="rawEvents.length === 0" class="text-sm text-gray-400 text-center py-4">No events.</p>
          </div>
        </div>

        <!-- Modal footer -->
        <div class="flex justify-end px-6 py-4 border-t border-gray-200">
          <button
            type="button"
            class="px-5 py-2 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            @click="showManageModal = false"
          >
            Close
          </button>
        </div>
      </div>
    </div>

    <AdminEventEditModal
      v-if="addingEvent"
      :event="blankEvent()"
      @close="addingEvent = false"
      @save="handleCreateEvent"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import { Check, ChevronLeft, ChevronRight, Clock, DollarSign, Gamepad2, Plus, Users, X } from 'lucide-vue-next'
import { isAdminAuthenticated } from '@/composables/useAdminAuth'
import { getEvents, createEvent, deleteEvent } from '@/services/api'
import AdminEventEditModal from '@/components/admin/AdminEventEditModal.vue'
import { isValidRegistrationLink } from '@/utils/registrationLink'
import { trackEventLinkClick } from '@/composables/usePageTracking'
import type { AdminEvent } from '@/types/event'
import { useEventCategories } from '@/composables/useEventCategories'
import { trackEvent } from '@/composables/useAnalytics'

const isAdmin = isAdminAuthenticated()
const showManageModal = ref(false)
const addingEvent = ref(false)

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
const selectedDate = ref<string | null>(null)
const loading = ref(true)
const rawEvents = ref<AdminEvent[]>([])
const calendarRef = ref<InstanceType<typeof FullCalendar> | null>(null)
const calendarTitle = ref('')
const calendarApi = computed(() => calendarRef.value?.getApi())

const { categories, load: loadCategories, colorFor } = useEventCategories()

onMounted(async () => {
  void loadCategories()
  try {
    rawEvents.value = await getEvents()
  } finally {
    loading.value = false
  }
})

const selectedCategories = ref<string[]>([])

const toggleCategory = (category: string) => {
  if (selectedCategories.value.includes(category)) {
    selectedCategories.value = selectedCategories.value.filter(item => item !== category)
  } else {
    selectedCategories.value.push(category)
    trackEvent('event_category_view', { event_category: category })
  }
}

const getCategoryColor = (category: string) => colorFor(category)

const handleRegisterClick = (event: ReturnType<typeof toCalendarEvent>) => {
  trackEvent('register_event_click', {
    event_title: event.title,
    event_category: event.extendedProps.category,
    event_date: event.start,
  })
  trackEventLinkClick(event.title)
}

const calendarEvents = computed(() => {
  const source = selectedCategories.value.length === 0
    ? rawEvents.value
    : rawEvents.value.filter(e => selectedCategories.value.includes(e.category))

  return source.map(e => ({
    title: e.title,
    start: e.date,
    backgroundColor: getCategoryColor(e.category),
    borderColor: getCategoryColor(e.category),
    extendedProps: {
      category: e.category,
      time: e.time,
      game: e.game,
      capacity: e.capacity,
      entryFee: e.entryFee,
      description: e.description,
      registrationLink: isValidRegistrationLink(e.registrationLink) ? e.registrationLink : '',
    },
  }))
})

const selectedDayEvents = computed(() => {
  if (!selectedDate.value) return []
  const matches = rawEvents.value.filter(e => e.date === selectedDate.value)
  if (selectedCategories.value.length === 0) return matches.map(toCalendarEvent)
  return matches
    .filter(e => selectedCategories.value.includes(e.category))
    .map(toCalendarEvent)
})

function toCalendarEvent(e: AdminEvent) {
  return {
    title: e.title,
    start: e.date,
    extendedProps: {
      category: e.category,
      time: e.time,
      game: e.game,
      capacity: e.capacity,
      entryFee: e.entryFee,
      description: e.description,
      registrationLink: isValidRegistrationLink(e.registrationLink) ? e.registrationLink : '',
    },
  }
}

const formattedSelectedDate = computed(() => {
  if (!selectedDate.value) return ''
  const date = new Date(selectedDate.value + 'T00:00:00')
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
})

// SCRUM-167: one cell outlined at a time — clear the old class, mark the clicked cell.
// Cells carry a data-date attribute, so they're addressable without holding stale DOM refs.
const applySelectionOutline = (dateStr: string) => {
  document.querySelectorAll('.fc-day-selected-cell').forEach(el => el.classList.remove('fc-day-selected-cell'))
  document.querySelector(`.fc-daygrid-day[data-date="${dateStr}"]`)?.classList.add('fc-day-selected-cell')
}

const clearSelectionOutline = () => {
  document.querySelectorAll('.fc-day-selected-cell').forEach(el => el.classList.remove('fc-day-selected-cell'))
}

const handleDateClick = (info: any) => {
  selectedDate.value = info.dateStr
  applySelectionOutline(info.dateStr)
}

// SCRUM-167 (criterion 4): FullCalendar rebuilds all day cells on month change,
// wiping the outline class. Re-apply it if the selected date is in the new range;
// if it isn't, clear the outline (the sidebar also falls back to Upcoming Events).
const handleDatesSet = (arg: any) => {
  // Mirror FullCalendar's current view title into our custom header
  calendarTitle.value = arg.view.title
  if (!selectedDate.value) return
  const start = arg.startStr.slice(0, 10)
  const end = arg.endStr.slice(0, 10) // exclusive
  if (selectedDate.value >= start && selectedDate.value < end) {
    applySelectionOutline(selectedDate.value)
  } else {
    // Consistent clear: outline gone AND sidebar returns to Upcoming Events
    selectedDate.value = null
    clearSelectionOutline()
  }
}

const calendarOptions = computed(() => ({
  plugins: [dayGridPlugin, interactionPlugin],
  initialView: 'dayGridMonth',
  contentHeight: 680,
  headerToolbar: false as const,
  dateClick: handleDateClick,
  eventClick: (info: { event: { startStr: string } }) => {
    selectedDate.value = info.event.startStr.slice(0, 10)
  },
  datesSet: handleDatesSet,
  events: calendarEvents.value,
}))

const handleDeleteEvent = async (id: number) => {
  if (!window.confirm('Delete this event? This cannot be undone.')) return
  await deleteEvent(id)
  rawEvents.value = rawEvents.value.filter(e => e.id !== id)
}

const handleCreateEvent = async (newEvent: AdminEvent) => {
  const { id: _id, ...data } = newEvent
  const created = await createEvent(data)
  rawEvents.value.push(created)
  addingEvent.value = false
}

const sidebarEvents = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return rawEvents.value
    .filter(e => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(e => {
      const d = new Date(e.date + 'T00:00:00')
      return {
        day: d.getDate().toString(),
        month: d.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
        title: e.title,
        time: e.time,
        category: e.category,
      }
    })
})
</script>

<style scoped>
/* Day name headers */
:deep(.fc-col-header-cell) {
  background: white;
  padding: 10px 0;
  border-color: #e5e7eb;
}

:deep(.fc-col-header-cell-cushion) {
  color: #6b7280;
  font-weight: 500;
  font-size: 0.875rem;
  text-decoration: none;
}

/* Day cells */
:deep(.fc-daygrid-day) {
  border-color: #e5e7eb;
}

:deep(.fc-daygrid-day-frame) {
  min-height: 110px;
}

:deep(.fc-daygrid-day-number) {
  color: #374151;
  font-size: 0.875rem;
  text-decoration: none;
  padding: 6px 10px;
}

/* Today highlight */
:deep(.fc-day-today) {
  background-color: #eff6ff !important;
}

/* SCRUM-167: selected day cell outline — inset box-shadow so the outline never
   shifts the cell or the calendar layout (criterion 3) */
:deep(.fc-day-selected-cell) {
  box-shadow: inset 0 0 0 2px #1e3a8a;
}

:deep(.fc-day-today .fc-daygrid-day-number) {
  color: #1e3a8a;
  font-weight: 700;
}

/* Event pills */
:deep(.fc-daygrid-event) {
  border: none !important;
  border-radius: 4px !important;
  padding: 2px 6px !important;
  margin-bottom: 2px !important;
}

:deep(.fc-event-title) {
  color: white;
  font-size: 0.75rem;
  font-weight: 500;
}

/* Grid borders */
:deep(.fc-scrollgrid) {
  border-color: #e5e7eb !important;
}

:deep(.fc-scrollgrid td),
:deep(.fc-scrollgrid th) {
  border-color: #e5e7eb !important;
}
</style>

