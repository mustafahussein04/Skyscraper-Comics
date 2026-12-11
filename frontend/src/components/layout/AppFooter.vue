<template>
  <footer class="bg-gray-900 text-white px-6 py-12">
    <div class="grid grid-cols-1 sm:grid-cols-4 gap-8 max-w-6xl mx-auto mb-8">
      <div>
        <h4 class="font-bold mb-2">Skyscraper Comics</h4>
        <p class="text-gray-400 text-sm">{{ settings.footer_tagline }}</p>
      </div>
      <div>
        <h4 class="font-bold mb-2">Hours</h4>
        <p class="text-gray-400 text-sm">{{ settings.footer_hours }}</p>
      </div>
      <div>
        <h4 class="font-bold mb-2">Contact</h4>
        <p v-if="settings.footer_address_line1" class="text-gray-400 text-sm">{{ settings.footer_address_line1 }}</p>
        <p v-if="settings.footer_address_line2" class="text-gray-400 text-sm">{{ settings.footer_address_line2 }}</p>
        <p v-if="settings.footer_phone" class="text-gray-400 text-sm">{{ settings.footer_phone }}</p>
        <p v-if="settings.footer_email" class="text-gray-400 text-sm">{{ settings.footer_email }}</p>
      </div>
      <div>
        <h4 class="font-bold mb-2">Social Media</h4>
        <p v-if="settings.footer_facebook_url" class="text-gray-400 text-sm">
          Facebook:
          <a :href="settings.footer_facebook_url" target="_blank" rel="noopener noreferrer" class="hover:text-white underline">{{ settings.footer_facebook_label }}</a>
        </p>
        <p v-if="settings.footer_instagram_url" class="text-gray-400 text-sm">
          Instagram:
          <a :href="settings.footer_instagram_url" target="_blank" rel="noopener noreferrer" class="hover:text-white underline">{{ settings.footer_instagram_label }}</a>
        </p>
      </div>
    </div>
    <div class="border-t border-gray-700 pt-6">
      <p class="text-center text-gray-500 text-sm">{{ settings.footer_copyright }}</p>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useSiteSettings } from '@/composables/useSiteSettings'

const { settings, load } = useSiteSettings()
onMounted(() => void load())
</script>
