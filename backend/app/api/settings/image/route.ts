import { NextRequest, NextResponse } from 'next/server'
import { headersFor, handleOptions } from '@/lib/cors'
import { requireAdmin } from '@/lib/auth'
import { publicOrigin, storeSettingImage, validateSettingImage } from '@/lib/storage'

export function OPTIONS(request: NextRequest) {
  return handleOptions(request)
}

// POST /api/settings/image — admin only, multipart upload returning a public image URL
export async function POST(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  const form = await request.formData().catch(() => null)
  if (!form) {
    return NextResponse.json({ error: 'Multipart form data required.' }, { status: 400, headers: headersFor(request) })
  }
  const file = form.get('image')
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'Image file is required.' }, { status: 400, headers: headersFor(request) })
  }
  const validationError = validateSettingImage(file)
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400, headers: headersFor(request) })
  }

  const uploaded = await storeSettingImage(file, publicOrigin(request))
  return NextResponse.json({ url: uploaded.url }, { headers: headersFor(request) })
}
