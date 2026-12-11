// Single source of truth for the product fallback image. Used anywhere a
// product's uploaded image may be missing or broken.
export const PRODUCT_PLACEHOLDER = '/images/product-placeholder.svg'

/** Returns the product's image URL, or the placeholder when empty/null. */
export function productImageSrc(image?: string | null): string {
  const trimmed = (image ?? '').trim()
  return trimmed || PRODUCT_PLACEHOLDER
}

/** <img @error="onProductImageError"> handler that swaps a broken image for the placeholder. */
export function onProductImageError(event: Event): void {
  const img = event.target as HTMLImageElement
  if (img && img.src && !img.src.endsWith(PRODUCT_PLACEHOLDER)) {
    img.src = PRODUCT_PLACEHOLDER
  }
}
