<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div class="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-xl">

        <!-- Header -->
        <div class="flex items-center justify-between border-b border-gray-200 px-6 py-4 sticky top-0 bg-white">
          <div>
            <h2 class="text-lg font-bold text-gray-900">Customize categories</h2>
            <p class="text-xs text-gray-500">
              Categories appear in the event create/edit dropdown and in the public calendar legend. Each one gets a color used on the calendar pill.
            </p>
          </div>
          <button type="button" class="text-gray-400 hover:text-gray-600 transition-colors" @click="$emit('close')">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="px-6 py-5 space-y-5">
          <p v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">{{ errorMessage }}</p>

          <!-- Existing categories -->
          <div class="rounded-lg border border-gray-200 divide-y divide-gray-100">
            <div v-if="list.length === 0" class="p-4 text-sm text-gray-400 text-center">No categories yet.</div>
            <div v-for="c in list" :key="c.id" class="flex items-center justify-between px-4 py-2.5">
              <div class="flex items-center gap-3">
                <span class="inline-block h-5 w-5 rounded-sm" :style="{ backgroundColor: c.color }" :title="c.color"></span>
                <span class="text-sm font-medium text-gray-800">{{ c.name }}</span>
                <span class="text-xs text-gray-400 font-mono">{{ c.color }}</span>
              </div>
              <button
                type="button"
                class="text-xs font-semibold text-red-600 hover:text-red-800 border border-red-200 hover:bg-red-50 rounded px-2.5 py-1 transition-colors"
                :disabled="busy"
                @click="remove(c)"
              >
                Delete
              </button>
            </div>
          </div>

          <!-- Add new category -->
          <form class="rounded-lg border border-gray-200 bg-gray-50 p-4" @submit.prevent="add">
            <h3 class="text-sm font-bold text-gray-900 mb-3">Add a new category</h3>
            <div class="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
              <input
                v-model="newName"
                type="text"
                placeholder="e.g. One Piece TCG"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100"
              />
              <label class="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm cursor-pointer">
                <input v-model="newColor" type="color" class="h-6 w-8 border-0 bg-transparent p-0 cursor-pointer" />
                <span class="font-mono text-xs text-gray-600">{{ newColor }}</span>
              </label>
              <button
                type="submit"
                class="rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
                :disabled="busy || !newName.trim()"
              >
                Add
              </button>
            </div>
          </form>
        </div>

        <div class="flex justify-end border-t border-gray-200 px-6 py-3">
          <button type="button" class="rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-colors" @click="$emit('close')">
            Done
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { X } from 'lucide-vue-next'
import { createEventCategory, deleteEventCategory, type EventCategoryRecord } from '@/services/api'
import { useEventCategories } from '@/composables/useEventCategories'

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'changed'): void
}>()

const { categories, refresh, apply } = useEventCategories()
const list = computed(() => categories.value as EventCategoryRecord[])

const busy = ref(false)
const errorMessage = ref('')
const newName = ref('')
const newColor = ref('#7c3aed')

onMounted(() => void refresh())

async function add() {
  if (!newName.value.trim()) return
  errorMessage.value = ''
  busy.value = true
  try {
    const created = await createEventCategory(newName.value.trim(), newColor.value)
    apply([...list.value, created].sort((a, b) => a.name.localeCompare(b.name)))
    newName.value = ''
    emit('changed')
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to add category.'
  } finally {
    busy.value = false
  }
}

async function remove(c: EventCategoryRecord) {
  if (c.id < 0) {
    // Seeded-default placeholder (not yet persisted) — just refresh to pick up the real list.
    await refresh()
    return
  }
  if (!window.confirm(`Delete category "${c.name}"? Existing events keep the name but fall back to the default color on the calendar.`)) return
  errorMessage.value = ''
  busy.value = true
  try {
    await deleteEventCategory(c.id)
    apply(list.value.filter(x => x.id !== c.id))
    emit('changed')
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to delete category.'
  } finally {
    busy.value = false
  }
}
</script>
