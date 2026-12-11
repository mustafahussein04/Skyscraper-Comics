<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div class="w-full max-w-4xl rounded-xl bg-white shadow-xl flex flex-col overflow-hidden">

        <!-- Header -->
        <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h2 class="text-lg font-bold text-gray-900">Frame your banner image</h2>
            <p class="text-xs text-gray-500">
              Drag the box, zoom with the scroll wheel, and position the crop so the important part stays visible on the banner.
            </p>
          </div>
          <button
            type="button"
            class="text-gray-400 hover:text-gray-600 transition-colors"
            @click="$emit('cancel')"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Cropper -->
        <div class="flex-1 bg-gray-900 p-4" style="max-height: 70vh;">
          <div class="relative mx-auto" style="max-height: 60vh;">
            <img
              ref="imgEl"
              :src="imageUrl"
              alt="Image to crop"
              class="block max-w-full"
              style="max-height: 60vh;"
            />
          </div>
        </div>

        <!-- Controls -->
        <div class="flex items-center justify-between gap-3 border-t border-gray-200 px-5 py-4 bg-gray-50">
          <div class="flex items-center gap-2 text-xs text-gray-600">
            <button
              type="button"
              class="rounded border border-gray-300 bg-white px-3 py-1.5 font-semibold hover:bg-gray-100 transition-colors"
              @click="cropper?.zoom(0.1)"
            >
              Zoom in
            </button>
            <button
              type="button"
              class="rounded border border-gray-300 bg-white px-3 py-1.5 font-semibold hover:bg-gray-100 transition-colors"
              @click="cropper?.zoom(-0.1)"
            >
              Zoom out
            </button>
            <button
              type="button"
              class="rounded border border-gray-300 bg-white px-3 py-1.5 font-semibold hover:bg-gray-100 transition-colors"
              @click="cropper?.reset()"
            >
              Reset
            </button>
          </div>
          <div class="flex items-center gap-3">
            <button
              type="button"
              class="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
              @click="$emit('cancel')"
            >
              Cancel
            </button>
            <button
              type="button"
              class="rounded-lg bg-blue-900 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
              :disabled="busy"
              @click="confirm"
            >
              {{ busy ? 'Processing…' : 'Use this crop' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Cropper from 'cropperjs'
import 'cropperjs/dist/cropper.css'
import { X } from 'lucide-vue-next'

const props = defineProps<{
  imageUrl: string
  // Aspect ratio for the crop box. Banners are wide; default 6:1 matches
  // the look of the TCGplayer-style strip rendered on the home page.
  aspectRatio?: number
  // Output canvas width/height in pixels for the cropped image.
  outputWidth?: number
  outputHeight?: number
}>()

const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'confirm', blob: Blob): void
}>()

const imgEl = ref<HTMLImageElement | null>(null)
const cropper = ref<Cropper | null>(null)
const busy = ref(false)

onMounted(() => {
  if (!imgEl.value) return
  cropper.value = new Cropper(imgEl.value, {
    aspectRatio: props.aspectRatio ?? 6 / 1,
    viewMode: 1,       // crop box cannot leave the image
    autoCropArea: 1,   // start with the largest possible crop box
    responsive: true,
    background: true,
    movable: true,
    zoomable: true,
    scalable: false,
    rotatable: false,
    dragMode: 'move',
  })
})

onBeforeUnmount(() => {
  cropper.value?.destroy()
})

function confirm() {
  if (!cropper.value) return
  busy.value = true
  const canvas = cropper.value.getCroppedCanvas({
    width: props.outputWidth ?? 1920,
    height: props.outputHeight ?? 320,
    imageSmoothingQuality: 'high',
    fillColor: '#000',
  })
  canvas.toBlob(
    (blob) => {
      busy.value = false
      if (blob) emit('confirm', blob)
      else emit('cancel')
    },
    'image/jpeg',
    0.92,
  )
}
</script>

<style>
/* Make the crop box corners visible against the dark modal background */
.cropper-view-box,
.cropper-face {
  border-radius: 0;
}
</style>
