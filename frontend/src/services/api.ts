import type { Product } from '@/types/product'
import type { AdminEvent } from '@/types/event'
import type { Reservation } from '@/types/reservation'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'
const ADMIN_TOKEN_KEY = 'skyscraper-comics-admin-token'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {}
  if (!(init?.body instanceof FormData)) headers['Content-Type'] = 'application/json'
  const token = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(ADMIN_TOKEN_KEY) : null
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, { ...init, headers: { ...headers, ...(init?.headers as Record<string, string>) } })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`)
  return data as T
}

// ── Products ─────────────────────────────────────────────────────────────────

export const getProducts = (params?: { type?: string; brand?: string; search?: string }) => {
  const qs = new URLSearchParams()
  if (params?.type) qs.set('type', params.type)
  if (params?.brand) qs.set('brand', params.brand)
  if (params?.search) qs.set('search', params.search)
  return request<Product[]>(`/api/products${qs.toString() ? '?' + qs : ''}`)
}

export const getProduct = (id: number) =>
  request<Product>(`/api/products/${id}`)

export type ProductFormData = Omit<Product, 'id' | 'image'> & { image?: string; imageFile?: File | null }

const productForm = (data: ProductFormData) => {
  const form = new FormData()
  form.append('name', data.name)
  form.append('price', String(data.price))
  form.append('type', data.type)
  form.append('brand', data.brand)
  form.append('stock', String(data.stock))
  form.append('description', data.description)
  if (data.image) form.append('image', data.image)
  if (data.imageFile) form.append('productImage', data.imageFile)
  return form
}

export const createProduct = (data: ProductFormData) =>
  request<Product>('/api/products', { method: 'POST', body: productForm(data) })

export const updateProduct = (id: number, data: ProductFormData) =>
  request<Product>(`/api/products/${id}`, { method: 'PUT', body: productForm(data) })

export const deleteProduct = (id: number) =>
  request<{ success: boolean }>(`/api/products/${id}`, { method: 'DELETE' })

// ── Events ────────────────────────────────────────────────────────────────────

export const getEvents = () =>
  request<AdminEvent[]>('/api/events')

export const createEvent = (data: Omit<AdminEvent, 'id'>) =>
  request<AdminEvent>('/api/events', { method: 'POST', body: JSON.stringify(data) })

export const updateEvent = (id: number, data: Omit<AdminEvent, 'id'>) =>
  request<AdminEvent>(`/api/events/${id}`, { method: 'PUT', body: JSON.stringify(data) })

export const deleteEvent = (id: number) =>
  request<{ success: boolean }>(`/api/events/${id}`, { method: 'DELETE' })

// ── Reservations ──────────────────────────────────────────────────────────────

export const getReservations = (search?: string) => {
  const qs = search ? `?search=${encodeURIComponent(search)}` : ''
  return request<Reservation[]>(`/api/reservations${qs}`)
}

export const createReservation = (data: {
  productId: number
  firstName: string
  lastName: string
  phoneNumber: string
}) =>
  request<{ success: boolean; message?: string; confirmationNumber: string; productName: string; expiresAt: string }>(
    '/api/reservations',
    { method: 'POST', body: JSON.stringify(data) }
  )

// ── Auth ──────────────────────────────────────────────────────────────────────

export const adminLogin = (email: string, password: string) =>
  request<{ success: boolean; token?: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })

// ── Site Settings ─────────────────────────────────────────────────────────────

export type SiteSettings = Record<string, string>

export const getSettings = () => request<SiteSettings>('/api/settings')

export const updateSettings = (updates: Partial<SiteSettings>) =>
  request<SiteSettings>('/api/settings', { method: 'PUT', body: JSON.stringify(updates) })

export const uploadSettingImage = (file: File) => {
  const form = new FormData()
  form.append('image', file)
  return request<{ url: string }>('/api/settings/image', { method: 'POST', body: form })
}

// ── Product taxonomy (admin-managed) ─────────────────────────────────────────

export type ProductType = { id: number; name: string }
export type ProductBrand = { id: number; name: string; type_name: string }

export const getProductTypes = () => request<ProductType[]>('/api/product-types')

export const createProductType = (name: string) =>
  request<ProductType>('/api/product-types', { method: 'POST', body: JSON.stringify({ name }) })

export const deleteProductType = (id: number) =>
  request<{ success: boolean }>(`/api/product-types/${id}`, { method: 'DELETE' })

export const getProductBrands = (typeName?: string) => {
  const qs = typeName ? `?type=${encodeURIComponent(typeName)}` : ''
  return request<ProductBrand[]>(`/api/product-brands${qs}`)
}

export const createProductBrand = (name: string, type_name: string) =>
  request<ProductBrand>('/api/product-brands', { method: 'POST', body: JSON.stringify({ name, type_name }) })

export const deleteProductBrand = (id: number) =>
  request<{ success: boolean }>(`/api/product-brands/${id}`, { method: 'DELETE' })

// ── Event categories (admin-managed, drives the calendar legend) ────────────

export type EventCategoryRecord = { id: number; name: string; color: string }

export const getEventCategories = () => request<EventCategoryRecord[]>('/api/event-categories')

export const createEventCategory = (name: string, color: string) =>
  request<EventCategoryRecord>('/api/event-categories', { method: 'POST', body: JSON.stringify({ name, color }) })

export const deleteEventCategory = (id: number) =>
  request<{ success: boolean }>(`/api/event-categories/${id}`, { method: 'DELETE' })
