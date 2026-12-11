<template>
  <div class="min-h-screen flex flex-col">
    <!-- Navigation Bar -->
    <nav class="bg-gradient-to-r from-blue-900 to-violet-700 text-white px-4 sm:px-6 py-3 sm:py-4">
      <div class="flex items-center justify-between gap-3">
        <!-- Logo -->
        <a href="/" class="font-bold text-lg sm:text-xl flex items-center gap-2 shrink-0 min-w-0">
          <img src="/images/logo/Skyscraper_Logo.png" alt="" class="h-8 w-auto shrink-0" />
          <span class="truncate">Skyscraper Comics</span>
        </a>

        <!-- Search Bar (desktop only — mobile users use the menu's /products search) -->
        <div class="hidden md:block flex-1 max-w-md">
          <div class="relative">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 fill-gray-400 pointer-events-none" width="16" height="16" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <path fill-rule="evenodd" clip-rule="evenodd" d="M3.04175 9.37363C3.04175 5.87693 5.87711 3.04199 9.37508 3.04199C12.8731 3.04199 15.7084 5.87693 15.7084 9.37363C15.7084 12.8703 12.8731 15.7053 9.37508 15.7053C5.87711 15.7053 3.04175 12.8703 3.04175 9.37363ZM9.37508 1.54199C5.04902 1.54199 1.54175 5.04817 1.54175 9.37363C1.54175 13.6991 5.04902 17.2053 9.37508 17.2053C11.2674 17.2053 13.003 16.5344 14.357 15.4176L17.177 18.238C17.4699 18.5309 17.9448 18.5309 18.2377 18.238C18.5306 17.9451 18.5306 17.4703 18.2377 17.1774L15.418 14.3573C16.5365 13.0033 17.2084 11.2669 17.2084 9.37363C17.2084 5.04817 13.7011 1.54199 9.37508 1.54199Z" />
            </svg>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search comics, cards..."
              class="w-full rounded-lg bg-blue-800 border border-blue-700 py-2 pl-9 pr-4 text-sm text-white placeholder:text-blue-300 focus:outline-none focus:border-white focus:bg-blue-700 transition-colors"
            />
          </div>
        </div>

        <!-- Desktop links -->
        <div class="hidden md:flex gap-4 lg:gap-6 items-center">
          <RouterLink to="/" v-slot="{ isExactActive }">
            <span :class="['px-3 py-2 rounded-lg transition', isExactActive ? 'bg-white text-blue-900' : 'hover:bg-blue-800']">Home</span>
          </RouterLink>
          <RouterLink to="/products">
            <span :class="['px-3 py-2 rounded-lg transition', currentRoute.path.startsWith('/products') ? 'bg-white text-blue-900' : 'hover:bg-blue-800']">Products</span>
          </RouterLink>
          <RouterLink to="/events" v-slot="{ isActive }">
            <span :class="['px-3 py-2 rounded-lg transition', isActive ? 'bg-white text-blue-900' : 'hover:bg-blue-800']">Events</span>
          </RouterLink>
          <RouterLink to="/admin/login" class="border border-white px-3 py-1.5 rounded hover:bg-white hover:text-blue-900 text-white transition whitespace-nowrap">
            Admin
          </RouterLink>
        </div>

        <!-- Mobile hamburger -->
        <button
          type="button"
          class="md:hidden shrink-0 p-2 rounded-lg hover:bg-blue-800 transition-colors"
          :aria-expanded="mobileMenuOpen"
          aria-label="Toggle navigation menu"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <svg v-if="!mobileMenuOpen" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
          <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <!-- Mobile dropdown panel -->
      <div v-if="mobileMenuOpen" class="md:hidden mt-3 border-t border-blue-800 pt-3 flex flex-col gap-1">
        <RouterLink to="/" v-slot="{ isExactActive }">
          <span :class="['block px-3 py-2 rounded-lg', isExactActive ? 'bg-white text-blue-900' : 'hover:bg-blue-800']" @click="mobileMenuOpen = false">Home</span>
        </RouterLink>
        <RouterLink to="/products">
          <span :class="['block px-3 py-2 rounded-lg', currentRoute.path.startsWith('/products') ? 'bg-white text-blue-900' : 'hover:bg-blue-800']" @click="mobileMenuOpen = false">Products</span>
        </RouterLink>
        <RouterLink to="/events" v-slot="{ isActive }">
          <span :class="['block px-3 py-2 rounded-lg', isActive ? 'bg-white text-blue-900' : 'hover:bg-blue-800']" @click="mobileMenuOpen = false">Events</span>
        </RouterLink>
        <RouterLink to="/admin/login" class="block px-3 py-2 rounded-lg border border-white text-center mt-1 hover:bg-white hover:text-blue-900 transition-colors" @click="mobileMenuOpen = false">
          Admin Sign In
        </RouterLink>
      </div>
    </nav>

    <!-- Page Content -->
    <main class="flex-1">
      <RouterView />
    </main>

    <!-- Footer on every public page -->
    <AppFooter />
  </div>
</template>

<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import AppFooter from './AppFooter.vue'
import { useRoute } from 'vue-router'
import { initAnalytics, setAnalyticsEnabled, trackPageView } from '@/composables/useAnalytics'

const currentRoute = useRoute()
const searchQuery = ref('')
const mobileMenuOpen = ref(false)

// Close the mobile menu whenever the route changes (user tapped a link)
watch(() => currentRoute.fullPath, () => { mobileMenuOpen.value = false })

// GA4 is only loaded here so admin portal pages (which use a different layout) are never tracked
initAnalytics()
setAnalyticsEnabled(true)
onUnmounted(() => setAnalyticsEnabled(false))

watch(
  () => currentRoute.fullPath,
  () => trackPageView(currentRoute.fullPath, document.title),
  { immediate: true },
)
</script>
