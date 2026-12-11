<template>
    <div class="container mx-auto px-4 py-12">
        <!-- Page Header -->
        <h1 class="text-4xl font-bold mb-2">Our Products</h1>
        <p class="text-gray-600 mb-8">Browse our extensive collection of comics and trading card games.</p>

        <!-- Search Bar and Filters -->
        <div class="mb-8 bg-white rounded-lg shadow-sm">
            <div class="px-6 py-4 flex flex-col">
                <div class="flex items-center gap-4">
                    <!-- Search Bar -->
                    <div class="relative flex-1">
                        <!-- magnifying glass icon -->
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400">
                            <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                        </svg>
                        <input v-model="searchQuery" type="text" placeholder="Search products..." class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900">
                    </div>
                    <p class="text-gray-700 text-md">Filter:</p>
                    <button
                        type="button"
                        @click="showFilters = !showFilters"
                        :aria-expanded="showFilters"
                        aria-controls="product-filters"
                        class="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-all"
                    >
                        <!-- filter funnel icon -->
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6 text-gray-400">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
                        </svg>
                    </button>
                </div>
                
                <div
                    :class="[
                        'grid transition-all ease-in-out',
                        showFilters ? 'mt-4 grid-rows-[1fr] opacity-100 duration-500' : 'mt-0 grid-rows-[0fr] opacity-0 duration-200'
                    ]"
                >
                    <div class="overflow-hidden">
                        <div class="row-span-3 flex items-center gap-2">
                            <div class="flex items-center gap-2 transition-all">
                                <button
                                    v-for="filter in productsFilters"
                                    :key="filter"
                                    @click="selectedFilter = filter; selectedSubFilter = 'All'"
                                    :class="[
                                        'px-4 py-2 rounded-lg transition-all duration-200 whitespace-nowrap',
                                        (selectedFilter as string).toLowerCase() === filter.toLowerCase()
                                        ? 'bg-blue-900 text-white shadow-md'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'

                                    ]"
                                    >{{ filter }}</button>
                            </div>
                        </div>
                    </div>
                    <!-- code from Google Gemini, as well as the following `:key="selectedFilter" -->
                    <div
                        :class="[
                            'grid transition-all ease-in-out',
                            (selectedFilter === 'All' || !showFilters) ? 'mt-0 grid-rows-[0fr] opacity-0 duration-200' : 'mt-4 grid-rows-[1fr] opacity-100 duration-500'
                        ]"
                    >
                        <div class="overflow-hidden">
                            <Transition
                                mode="out-in"
                                enter-from-class="opacity-0 scale-y-0"
                                enter-active-class="transform origin-top transition-all duration-500 ease-out"
                                enter-to-class="opacity-100 scale-y-100"
                                leave-from-class="opacity-100 scale-y-100"
                                leave-active-class="transform origin-top transition-all duration-150 ease-in"
                                leave-to-class="opacity-0 scale-y-0"
                            >
                            <!-- end of code from Google Gemini -->
                                <div :key="selectedFilter.toString()" class="flex items-center gap-2">
                                    <button
                                        v-for="filter in currentSubFilters"
                                        :key="filter"
                                        @click="selectedSubFilter = filter"
                                        :class="[
                                            'px-4 py-2 rounded-lg transition-all duration-200 ease-in-out whitespace-nowrap',
                                            (selectedSubFilter as string).toLowerCase() ===
                                                filter
                                                .toLowerCase()
                                                .normalize('NFD')                  // Code provided by Google Gemini
                                                .replace(/[\u0300-\u036f]/g, ''    // Code provided by Google Gemini
                                            )
                                            ? 'bg-blue-900 text-white shadow-md'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        ]"
                                    >{{ filter }}</button>
                                </div>
                            </Transition>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Products Grid -->
         <p v-if="loading" class="text-gray-600">Loading products...</p>
         <p v-else-if="errorMessage" class="rounded-lg bg-red-50 px-4 py-3 text-red-800">
            {{ errorMessage }}
         </p>
         <div v-else-if="productList.length === 0" class="rounded-lg bg-white px-6 py-12 text-center shadow-sm">
            <p class="text-lg font-semibold text-gray-900">No products available</p>
            <p class="mt-1 text-gray-600">Check back soon for new comics and trading cards.</p>
        </div>
         <div v-else-if="filteredProducts.length==0" class="text-left text-black">
            No products match your search or filters.
        </div>
         <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6 margin-10 padding-10">
            <ProductCard
                v-for="Product in filteredProducts"
                :key="Product.id"
                :product="Product"
                @reserve="reservingProduct = $event" />
        </div>
    </div>

    <ReserveModal
      v-if="reservingProduct"
      :product="reservingProduct"
      @close="reservingProduct = null"
      @reserved="onReserved"
    />
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import type { Product } from '@/types/product'
import ProductCard from '@/components/products/ProductCard.vue'
import ReserveModal from '@/components/products/ReserveModal.vue'
import { useRoute, useRouter } from 'vue-router'
import { getProducts, getProductTypes, getProductBrands, type ProductType, type ProductBrand } from '@/services/api'
import { productAnalyticsParams, trackEvent } from '@/composables/useAnalytics'

const route = useRoute()
const router = useRouter()

const showFilters = ref(false)
const reservingProduct = ref<Product | null>(null)

const onReserved = async () => {
  try {
    productList.value = await getProducts()
  } catch { /* ignore */ }
}

const searchQuery = ref('')
// Keep display values Title-cased in state; the URL uses lowercase + encoded brand.
const selectedFilter = ref(decodeTypeSegment((route.params.filter as string) || ''))
const selectedSubFilter = ref(decodeBrandSegment((route.params.brand as string) || ''))

function decodeTypeSegment(segment: string): string {
    if (!segment) return 'All'
    return segment.charAt(0).toUpperCase() + segment.slice(1)
}

function decodeBrandSegment(segment: string): string {
    if (!segment) return 'All'
    return decodeURIComponent(segment)
}

function encodeBrandSegment(brand: string): string {
    return encodeURIComponent(brand)
}

function syncUrlFromState() {
    const type = (selectedFilter.value as string).toLowerCase()
    const brand = selectedSubFilter.value
    let path = '/products'
    if (type && type !== 'all') {
        path += `/${type}`
        if (brand && brand !== 'All') path += `/${encodeBrandSegment(brand)}`
    }
    if (path !== route.path) router.push({ path })
}

// Top-level filter changes: clear brand sub-filter and update the URL
watch(() => selectedFilter.value, (newFilter, oldFilter) => {
    if (newFilter !== oldFilter) selectedSubFilter.value = 'All'
    syncUrlFromState()
})

// Brand sub-filter changes: update the URL
watch(() => selectedSubFilter.value, syncUrlFromState)

// Keep state in sync with the URL (back/forward buttons, deep links)
watch(() => [route.params.filter, route.params.brand] as const, ([newType, newBrand]) => {
    selectedFilter.value = decodeTypeSegment((newType as string) || '')
    selectedSubFilter.value = decodeBrandSegment((newBrand as string) || '')
})
const productList = ref<Product[]>([])
const loading = ref(true)
const errorMessage = ref('')

const productTypes = ref<ProductType[]>([])
const productBrands = ref<ProductBrand[]>([])

onMounted(async () => {
    try {
        const [prods, types, brands] = await Promise.all([
            getProducts(),
            getProductTypes().catch(() => []),
            getProductBrands().catch(() => []),
        ])
        productList.value = prods
        productTypes.value = types
        productBrands.value = brands
    } catch (error) {
        errorMessage.value = error instanceof Error ? error.message : 'Failed to load products.'
    } finally {
        loading.value = false
    }
})

// Filter buttons are built from the live admin-managed taxonomy. Display is
// title-case for user-friendliness; comparisons still use the lowercase name
// that products are tagged with in the database.
const productsFilters = computed<string[]>(() => [
    'All',
    ...productTypes.value.map(t => t.name.charAt(0).toUpperCase() + t.name.slice(1)),
])

const currentSubFilters = computed<string[]>(() => {
    const currentType = (selectedFilter.value as string).toLowerCase()
    if (currentType === 'all') return []
    return ['All', ...productBrands.value.filter(b => b.type_name === currentType).map(b => b.name)]
})

const filteredProducts = computed(() => {
    return productList.value.filter((p: Product) => {
        const matchesType = p.type === (selectedFilter.value as string).toLowerCase() || selectedFilter.value === 'All'
        const matchesBrand = p.brand === selectedSubFilter.value || selectedSubFilter.value === 'All'
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.value.toLowerCase())
        return matchesType && matchesBrand && matchesSearch
    })
})


</script>
