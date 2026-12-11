<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div class="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-xl">

        <!-- Header -->
        <div class="flex items-center justify-between border-b border-gray-200 px-6 py-4 sticky top-0 bg-white z-10">
          <div>
            <h2 class="text-lg font-bold text-gray-900">Customize catalog</h2>
            <p class="text-xs text-gray-500">Manage the product types and brands that appear in the add/edit dropdowns and in the public filters.</p>
          </div>
          <button type="button" class="text-gray-400 hover:text-gray-600 transition-colors" @click="$emit('close')">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="px-6 py-5 space-y-8">
          <p v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">{{ errorMessage }}</p>

          <!-- Product types -->
          <section>
            <h3 class="text-sm font-bold uppercase tracking-widest text-violet-600 mb-2">Product types</h3>
            <p class="text-xs text-gray-500 mb-3">Top-level categories like "comics" or "tcg". Deleting a type also deletes every brand under it.</p>

            <div class="rounded-lg border border-gray-200 divide-y divide-gray-100">
              <div v-if="types.length === 0" class="p-4 text-sm text-gray-400 text-center">No types yet.</div>
              <div v-for="t in types" :key="t.id" class="flex items-center justify-between px-4 py-2">
                <span class="text-sm font-medium text-gray-800 capitalize">{{ t.name }}</span>
                <button
                  type="button"
                  class="text-xs font-semibold text-red-600 hover:text-red-800 border border-red-200 hover:bg-red-50 rounded px-2.5 py-1 transition-colors"
                  :disabled="busy"
                  @click="removeType(t)"
                >
                  Delete
                </button>
              </div>
            </div>

            <form class="mt-3 flex gap-2" @submit.prevent="addType">
              <input
                v-model="newTypeName"
                type="text"
                placeholder="New type (e.g. figures)"
                class="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100"
              />
              <button
                type="submit"
                class="rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
                :disabled="busy || !newTypeName.trim()"
              >
                Add type
              </button>
            </form>
          </section>

          <!-- Brands -->
          <section>
            <h3 class="text-sm font-bold uppercase tracking-widest text-violet-600 mb-2">Brands</h3>
            <p class="text-xs text-gray-500 mb-3">Each brand belongs to one type. Admins pick the brand from a dropdown when adding a product.</p>

            <div class="rounded-lg border border-gray-200 divide-y divide-gray-100">
              <div v-if="brands.length === 0" class="p-4 text-sm text-gray-400 text-center">No brands yet.</div>
              <div v-for="b in brands" :key="b.id" class="flex items-center justify-between px-4 py-2">
                <span class="text-sm text-gray-800">
                  <span class="font-medium">{{ b.name }}</span>
                  <span class="text-xs text-gray-400 ml-2 capitalize">{{ b.type_name }}</span>
                </span>
                <button
                  type="button"
                  class="text-xs font-semibold text-red-600 hover:text-red-800 border border-red-200 hover:bg-red-50 rounded px-2.5 py-1 transition-colors"
                  :disabled="busy"
                  @click="removeBrand(b)"
                >
                  Delete
                </button>
              </div>
            </div>

            <form class="mt-3 flex gap-2" @submit.prevent="addBrand">
              <input
                v-model="newBrandName"
                type="text"
                placeholder="Brand name (e.g. Konami)"
                class="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100"
              />
              <select
                v-model="newBrandType"
                class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100"
              >
                <option value="">Type…</option>
                <option v-for="t in types" :key="t.id" :value="t.name" class="capitalize">{{ t.name }}</option>
              </select>
              <button
                type="submit"
                class="rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
                :disabled="busy || !newBrandName.trim() || !newBrandType"
              >
                Add brand
              </button>
            </form>
          </section>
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
import { onMounted, ref } from 'vue'
import { X } from 'lucide-vue-next'
import {
  getProductTypes,
  getProductBrands,
  createProductType,
  deleteProductType,
  createProductBrand,
  deleteProductBrand,
  type ProductType,
  type ProductBrand,
} from '@/services/api'

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'changed'): void
}>()

const types = ref<ProductType[]>([])
const brands = ref<ProductBrand[]>([])
const busy = ref(false)
const errorMessage = ref('')
const newTypeName = ref('')
const newBrandName = ref('')
const newBrandType = ref('')

async function load() {
  try {
    const [t, b] = await Promise.all([getProductTypes(), getProductBrands()])
    types.value = t
    brands.value = b
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to load catalog taxonomy.'
  }
}

onMounted(load)

async function addType() {
  if (!newTypeName.value.trim()) return
  errorMessage.value = ''
  busy.value = true
  try {
    const t = await createProductType(newTypeName.value.trim())
    types.value = [...types.value, t].sort((a, b) => a.name.localeCompare(b.name))
    newTypeName.value = ''
    emit('changed')
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to add type.'
  } finally {
    busy.value = false
  }
}

async function removeType(t: ProductType) {
  if (!window.confirm(`Delete type "${t.name}"? Every brand under it will also be removed.`)) return
  errorMessage.value = ''
  busy.value = true
  try {
    await deleteProductType(t.id)
    types.value = types.value.filter(x => x.id !== t.id)
    brands.value = brands.value.filter(b => b.type_name !== t.name)
    emit('changed')
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to delete type.'
  } finally {
    busy.value = false
  }
}

async function addBrand() {
  if (!newBrandName.value.trim() || !newBrandType.value) return
  errorMessage.value = ''
  busy.value = true
  try {
    const b = await createProductBrand(newBrandName.value.trim(), newBrandType.value)
    brands.value = [...brands.value, b].sort((a, b) =>
      a.type_name.localeCompare(b.type_name) || a.name.localeCompare(b.name),
    )
    newBrandName.value = ''
    emit('changed')
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to add brand.'
  } finally {
    busy.value = false
  }
}

async function removeBrand(b: ProductBrand) {
  if (!window.confirm(`Delete brand "${b.name}"?`)) return
  errorMessage.value = ''
  busy.value = true
  try {
    await deleteProductBrand(b.id)
    brands.value = brands.value.filter(x => x.id !== b.id)
    emit('changed')
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to delete brand.'
  } finally {
    busy.value = false
  }
}
</script>
