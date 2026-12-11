<template>
  <section class="space-y-8">

    <!-- Header -->
    <header class="flex items-start justify-between gap-4">
      <div>
        <p class="text-sm font-semibold uppercase tracking-widest text-violet-600">Home page</p>
        <h2 class="mt-1 text-3xl font-bold text-gray-900">Customize the storefront</h2>
        <p class="mt-1 text-sm text-gray-500">
          Edit the promo banner that appears above the main welcome hero, and the footer that appears on every page.
        </p>
      </div>
      <button
        type="button"
        class="shrink-0 rounded-lg bg-blue-900 text-white px-5 py-2 text-sm font-semibold hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
        :disabled="saving || loading"
        @click="save"
      >
        {{ saving ? 'Saving…' : 'Save changes' }}
      </button>
    </header>

    <p v-if="loading" class="text-sm text-gray-500">Loading…</p>
    <p v-if="successMessage" class="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{{ successMessage }}</p>
    <p v-if="errorMessage" class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{{ errorMessage }}</p>

    <!-- Promo Banner -->
    <div v-if="!loading" class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-5">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-bold text-gray-900">Promo banner</h3>
        <label class="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
          <input type="checkbox" v-model="banner_enabled" class="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-900" />
          Show on home page
        </label>
      </div>
      <p class="text-xs text-gray-500 -mt-3">
        Appears above the "Welcome to Skyscraper Comics" hero. Leave unchecked to hide it entirely.
      </p>

      <div class="grid gap-5 md:grid-cols-2">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Eyebrow label</label>
          <input v-model="form.promo_banner_eyebrow" type="text" maxlength="40" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" placeholder="POKÉMON" />
          <p class="mt-1 text-xs text-gray-400">Short category tag shown above the title in small emerald text.</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">CTA button text</label>
          <input v-model="form.promo_banner_cta_text" type="text" maxlength="40" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" placeholder="Shop Now" />
        </div>
        <div class="md:col-span-2">
          <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input v-model="form.promo_banner_title" type="text" maxlength="100" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" placeholder="ME06: Delta Reign" />
        </div>
        <div class="md:col-span-2">
          <label class="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
          <input v-model="form.promo_banner_subtitle" type="text" maxlength="140" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" placeholder="Available Now" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">CTA button URL</label>
          <input v-model="form.promo_banner_cta_url" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" placeholder="/products" />
          <p class="mt-1 text-xs text-gray-400">Where the Shop Now button links. Use /products, /events, or a full URL.</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Background image</label>
          <input
            ref="fileInput"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="w-full text-sm text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-blue-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-blue-800 file:cursor-pointer"
            @change="onImagePicked"
          />
          <p class="mt-1 text-xs text-gray-400">JPG, PNG, or WEBP. Replaces the current image on save.</p>
        </div>
      </div>

      <div v-if="form.promo_banner_image" class="mt-2">
        <p class="text-xs font-medium text-gray-600 mb-1">Current image</p>
        <img :src="form.promo_banner_image" alt="Current promo banner" class="h-28 rounded border border-gray-200 object-cover" />
      </div>

      <!-- Live preview -->
      <div>
        <p class="text-xs font-medium text-gray-600 mb-2">Preview</p>
        <div
          class="relative overflow-hidden rounded-lg bg-black text-white"
          :style="form.promo_banner_image ? { backgroundImage: `url(${form.promo_banner_image})`, backgroundSize: 'cover', backgroundPosition: 'center right' } : {}"
        >
          <div class="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent"></div>
          <div class="relative px-6 py-8">
            <p v-if="form.promo_banner_eyebrow" class="text-emerald-400 text-xs font-bold tracking-widest mb-2">{{ form.promo_banner_eyebrow }}</p>
            <h4 v-if="form.promo_banner_title" class="text-2xl font-extrabold">{{ form.promo_banner_title }}</h4>
            <p v-if="form.promo_banner_subtitle" class="mt-1 text-sm text-gray-200">{{ form.promo_banner_subtitle }}</p>
            <span v-if="form.promo_banner_cta_text" class="mt-4 inline-block bg-emerald-400 text-black font-semibold px-5 py-1.5 rounded-md text-sm">{{ form.promo_banner_cta_text }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Crop modal -->
    <ImageCropModal
      v-if="pendingImagePreview"
      :image-url="pendingImagePreview"
      :aspect-ratio="6 / 1"
      :output-width="1920"
      :output-height="320"
      @cancel="closeCropModal"
      @confirm="onCropConfirmed"
    />

    <!-- Footer -->
    <div v-if="!loading" class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-6">
      <div>
        <h3 class="text-lg font-bold text-gray-900">Footer</h3>
        <p class="text-xs text-gray-500">Shown at the bottom of every public page.</p>
      </div>

      <div>
        <h4 class="text-sm font-semibold text-gray-800 mb-2">Store information</h4>
        <div class="grid gap-4 md:grid-cols-2">
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-1">Tagline</label>
            <input v-model="form.footer_tagline" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Hours</label>
            <input v-model="form.footer_hours" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Copyright line</label>
            <input v-model="form.footer_copyright" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" />
          </div>
        </div>
      </div>

      <div>
        <h4 class="text-sm font-semibold text-gray-800 mb-2">Contact</h4>
        <div class="grid gap-4 md:grid-cols-2">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Address line 1</label>
            <input v-model="form.footer_address_line1" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Address line 2</label>
            <input v-model="form.footer_address_line2" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input v-model="form.footer_phone" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input v-model="form.footer_email" type="email" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" />
          </div>
        </div>
      </div>

      <div>
        <h4 class="text-sm font-semibold text-gray-800 mb-2">Social media</h4>
        <div class="grid gap-4 md:grid-cols-2">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Facebook URL</label>
            <input v-model="form.footer_facebook_url" type="url" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Facebook display label</label>
            <input v-model="form.footer_facebook_label" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Instagram URL</label>
            <input v-model="form.footer_instagram_url" type="url" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Instagram display label</label>
            <input v-model="form.footer_instagram_label" type="text" class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-900 focus:outline-none" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { getSettings, updateSettings, uploadSettingImage, type SiteSettings } from '@/services/api'
import { useSiteSettings } from '@/composables/useSiteSettings'
import ImageCropModal from '@/components/admin/ImageCropModal.vue'

const loading = ref(true)
const saving = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const fileInput = ref<HTMLInputElement | null>(null)

const banner_enabled = ref(false)
const form = reactive<SiteSettings>({})

// When the admin picks a file we pop open the cropper first; the actual
// upload happens only after they hit "Use this crop".
const pendingImagePreview = ref<string | null>(null)

const { apply } = useSiteSettings()

onMounted(async () => {
  try {
    const s = await getSettings()
    Object.assign(form, s)
    banner_enabled.value = s.promo_banner_enabled === 'true'
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Failed to load settings.'
  } finally {
    loading.value = false
  }
})

function onImagePicked(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  errorMessage.value = ''
  // Hand the raw file to the cropper modal as a blob URL; we clear the
  // native file input immediately so re-selecting the same file re-opens it.
  pendingImagePreview.value = URL.createObjectURL(file)
  if (fileInput.value) fileInput.value.value = ''
}

function closeCropModal() {
  if (pendingImagePreview.value) URL.revokeObjectURL(pendingImagePreview.value)
  pendingImagePreview.value = null
}

async function onCropConfirmed(blob: Blob) {
  const previewUrl = pendingImagePreview.value
  closeCropModal()
  try {
    saving.value = true
    const file = new File([blob], `banner-${Date.now()}.jpg`, { type: 'image/jpeg' })
    const result = await uploadSettingImage(file)
    form.promo_banner_image = result.url
    successMessage.value = 'Image cropped and uploaded. Click "Save changes" to publish.'
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Image upload failed.'
  } finally {
    saving.value = false
    // previewUrl is already revoked by closeCropModal; silence unused warning
    void previewUrl
  }
}

async function save() {
  errorMessage.value = ''
  successMessage.value = ''
  saving.value = true
  try {
    const payload: Partial<SiteSettings> = { ...form, promo_banner_enabled: banner_enabled.value ? 'true' : 'false' }
    const updated = await updateSettings(payload)
    Object.assign(form, updated)
    apply(updated)
    successMessage.value = 'Saved. Public site updated.'
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Save failed.'
  } finally {
    saving.value = false
  }
}
</script>
