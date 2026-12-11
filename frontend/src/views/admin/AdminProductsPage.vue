<template>
  <div class="space-y-6">

    <!-- Header -->
    <div class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <div class="flex items-start justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase tracking-widest text-violet-600">Management area</p>
          <h2 class="mt-2 text-3xl font-bold text-gray-900">Products</h2>
          <p class="mt-3 max-w-2xl text-gray-600">Manage the comic book and trading card catalog from this area.</p>
        </div>
        <button
          type="button"
          class="shrink-0 inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          @click="showCustomizeModal = true"
        >
          <Settings class="h-4 w-4" />
          Customize
        </button>
      </div>
    </div>

    <CustomizeProductsModal v-if="showCustomizeModal" @close="showCustomizeModal = false" @changed="loadCatalogTaxonomy" />

    <!-- Add New Product form -->
    <div v-if="showAddForm" class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <h3 class="text-xl font-bold text-gray-900 mb-6">Add New Product</h3>

      <form novalidate @submit.prevent="handleAddProduct" class="space-y-5">
        <div class="grid gap-5 sm:grid-cols-2">
          <div>
            <label for="prod-name" class="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
            <input
              id="prod-name"
              v-model="form.name"
              type="text"
              required
              placeholder="e.g. Amazing Spider-Man #1"
              class="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            />
          </div>

          <div>
            <label for="prod-price" class="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
            <input
              id="prod-price"
              v-model="form.price"
              type="number"
              min="0"
              step="0.01"
              required
              placeholder="0.00"
              class="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            />
          </div>

          <div>
            <label for="prod-type" class="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              id="prod-type"
              v-model="form.type"
              required
              class="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 capitalize outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
              @change="form.brand = ''"
            >
              <option value="">Select a type</option>
              <option v-for="t in productTypes" :key="t.id" :value="t.name" class="capitalize">{{ t.name }}</option>
            </select>
          </div>

          <div>
            <label for="prod-brand" class="block text-sm font-medium text-gray-700 mb-1">Brand</label>
            <select
              id="prod-brand"
              v-model="form.brand"
              required
              :disabled="!form.type"
              class="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:bg-gray-50 disabled:text-gray-400"
            >
              <option value="">{{ form.type ? 'Select a brand' : 'Choose a type first' }}</option>
              <option v-for="b in brandsForSelectedType" :key="b.id" :value="b.name">{{ b.name }}</option>
            </select>
          </div>

          <div>
            <label for="prod-stock" class="block text-sm font-medium text-gray-700 mb-1">Stock</label>
            <input
              id="prod-stock"
              v-model="form.stock"
              type="number"
              min="0"
              required
              placeholder="0"
              class="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            />
          </div>

          <div>
            <label for="prod-image" class="block text-sm font-medium text-gray-700 mb-1">Product Image</label>
            <input
              id="prod-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              @change="handleImageChange"
              class="sr-only"
            />
            <div class="flex min-h-11 items-center gap-3 rounded-lg border border-gray-300 bg-white px-3 py-2">
              <label
                for="prod-image"
                class="inline-flex cursor-pointer items-center rounded-md bg-blue-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 focus-within:outline-none focus-within:ring-4 focus-within:ring-blue-100"
              >
                Choose File
              </label>
              <span class="min-w-0 truncate text-sm text-gray-600">
                {{ form.imageFile?.name ?? 'No file chosen' }}
              </span>
            </div>
            <img v-if="form.imagePreview" :src="form.imagePreview" alt="Selected product preview" class="mt-3 h-32 w-32 rounded-lg object-cover" />
            <p class="mt-1 text-xs text-gray-500">JPG, PNG, or WEBP. Maximum 5 MB.</p>
          </div>
        </div>

        <div>
          <label for="prod-desc" class="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            id="prod-desc"
            v-model="form.description"
            rows="3"
            required
            placeholder="Brief description of the product..."
            class="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 resize-none"
          ></textarea>
        </div>

        <p v-if="successMessage" class="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-800">
          {{ successMessage }}
        </p>
        <p v-if="errorMessage" role="alert" aria-live="polite" class="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
          {{ errorMessage }}
        </p>

        <div class="flex gap-3 pt-2">
          <button
            type="submit"
            :disabled="saving"
            class="rounded-lg bg-violet-700 px-6 py-3 font-semibold text-white transition hover:bg-violet-800 focus:outline-none focus:ring-4 focus:ring-violet-200 disabled:opacity-60"
          >
            {{ saving ? 'Adding…' : 'Add Product' }}
          </button>
          <button
            type="button"
            class="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-gray-100"
            @click="cancelAddProduct"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>

    <!-- Product list -->
    <div class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-bold text-gray-900">Product Catalog</h3>
        <button
          v-if="!showAddForm"
          type="button"
          class="flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-800"
          @click="showAddForm = true"
        >
          <Plus class="h-4 w-4" />
          Add New Product
        </button>
      </div>

      <p v-if="loading" class="text-sm text-gray-500">Loading products…</p>

      <div v-else-if="products.length === 0" class="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
        <p class="font-semibold text-gray-700">No products yet</p>
        <p class="mt-2 text-sm text-gray-500">Click "Add New Product" to add the first item.</p>
      </div>

      <div v-else class="divide-y divide-gray-100">
        <div
          v-for="product in products"
          :key="product.id"
          class="flex items-center justify-between py-4 gap-4"
        >
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-gray-900 truncate">{{ product.name }}</p>
            <p class="text-sm text-gray-500 capitalize">{{ product.type }} &middot; {{ product.brand }} &middot; ${{ Number(product.price).toFixed(2) }}</p>
          </div>
          <span class="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800 flex-shrink-0">
            Stock: {{ product.stock }}
          </span>
          <div class="flex gap-2 flex-shrink-0">
            <AdminEditProduct :product="product" @save="handleSaveProduct" />
            <AdminDeleteProduct :product="product" @delete="handleDeleteProduct" />
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { Plus, Settings } from 'lucide-vue-next'
import type { Product } from '@/types/product'
import {
  getProducts, createProduct, updateProduct, deleteProduct,
  getProductTypes, getProductBrands,
  type ProductType, type ProductBrand,
} from '@/services/api'
import AdminEditProduct from '@/components/admin/AdminEditProduct.vue'
import AdminDeleteProduct from '@/components/admin/AdminDeleteProduct.vue'
import CustomizeProductsModal from '@/components/admin/CustomizeProductsModal.vue'

const showAddForm = ref(false)
const showCustomizeModal = ref(false)
const successMessage = ref('')
const errorMessage = ref('')
const saving = ref(false)
const loading = ref(true)
const products = ref<Product[]>([])
const productTypes = ref<ProductType[]>([])
const productBrands = ref<ProductBrand[]>([])

const brandsForSelectedType = computed(() =>
  productBrands.value.filter(b => b.type_name === form.value.type),
)

async function loadCatalogTaxonomy() {
  try {
    const [types, brands] = await Promise.all([getProductTypes(), getProductBrands()])
    productTypes.value = types
    productBrands.value = brands
  } catch {
    // leave dropdowns empty; errorMessage already handled for the products load
  }
}

onMounted(async () => {
  try {
    await Promise.all([
      getProducts().then(p => (products.value = p)),
      loadCatalogTaxonomy(),
    ])
  } catch {
    errorMessage.value = 'Failed to load products. Is the backend running?'
  } finally {
    loading.value = false
  }
})

const emptyForm = () => ({
  name: '',
  price: '',
  type: '',
  brand: '',
  stock: '',
  description: '',
  imageFile: null as File | null,
  imagePreview: '',
})

const form = ref(emptyForm())

const handleImageChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] ?? null
  if (form.value.imagePreview) URL.revokeObjectURL(form.value.imagePreview)
  form.value.imageFile = file
  form.value.imagePreview = file ? URL.createObjectURL(file) : ''
}

const handleAddProduct = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  const { name, price, type, brand, stock, description } = form.value
  if (!name.trim()) {
    errorMessage.value = 'Product name is required.'
    return
  }
  if (!description.trim()) {
    errorMessage.value = 'Description is required.'
    return
  }
  if (!type) {
    errorMessage.value = 'Type is required.'
    return
  }
  if (!brand.trim()) {
    errorMessage.value = 'Brand is required.'
    return
  }
  const parsedPrice = Number(price)
  const parsedStock = Number(stock)
  const priceText = String(price ?? '').trim()
  const stockText = String(stock ?? '').trim()
  if (!form.value.imageFile) {
    errorMessage.value = 'Product image is required.'
    return
  }
  if (form.value.imageFile && !['image/jpeg', 'image/png', 'image/webp'].includes(form.value.imageFile.type)) {
    errorMessage.value = 'Product image must be a JPG, PNG, or WEBP file.'
    return
  }
  if (form.value.imageFile && form.value.imageFile.size > 5 * 1024 * 1024) {
    errorMessage.value = 'Product image must be 5 MB or smaller.'
    return
  }
  if (!priceText || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
    errorMessage.value = 'Price must be a valid non-negative number.'
    return
  }
  if (!stockText || !Number.isInteger(parsedStock) || parsedStock < 0) {
    errorMessage.value = 'Stock must be a non-negative whole number.'
    return
  }
  saving.value = true
  try {
    const created = await createProduct({
      name: form.value.name,
      price: parsedPrice,
      type: form.value.type as 'comics' | 'tcg',
      brand: form.value.brand,
      stock: parsedStock,
      description: form.value.description,
      imageFile: form.value.imageFile,
    })
    products.value.push(created)
    successMessage.value = `"${created.name}" has been added to the catalog.`
    form.value = emptyForm()
    setTimeout(() => {
      successMessage.value = ''
      showAddForm.value = false
    }, 1500)
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to add product.'
  } finally {
    saving.value = false
  }
}

const handleSaveProduct = async (updated: Product, imageFile: File | null) => {
  try {
    const saved = await updateProduct(updated.id, {
      name: updated.name,
      price: updated.price,
      type: updated.type,
      brand: updated.brand,
      stock: updated.stock,
      description: updated.description,
      image: updated.image,
      imageFile,
    })
    const idx = products.value.findIndex(p => p.id === saved.id)
    if (idx !== -1) products.value[idx] = saved
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to save product.'
  }
}

const handleDeleteProduct = async (productId: number) => {
  try {
    await deleteProduct(productId)
    products.value = products.value.filter(p => p.id !== productId)
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to delete product.'
  }
}

const cancelAddProduct = () => {
  form.value = emptyForm()
  successMessage.value = ''
  errorMessage.value = ''
  showAddForm.value = false
}
</script>
