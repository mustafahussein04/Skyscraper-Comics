import { NextRequest, NextResponse } from 'next/server'
import { headersFor, handleOptions } from '@/lib/cors'
import { requireAdmin } from '@/lib/auth'
import { getAllSettings, updateSettings } from '@/lib/settings'

export function OPTIONS(request: NextRequest) {
  return handleOptions(request)
}

// GET /api/settings — public, returns every site setting with defaults applied
export async function GET(request: NextRequest) {
  const settings = await getAllSettings()
  return NextResponse.json(settings, { headers: headersFor(request) })
}

// PUT /api/settings — admin only, upserts the provided keys and returns the merged result
export async function PUT(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  const body = await request.json().catch(() => ({}))
  if (typeof body !== 'object' || body === null) {
    return NextResponse.json({ error: 'Request body must be an object.' }, { status: 400, headers: headersFor(request) })
  }
  await updateSettings(body as Record<string, unknown>)
  const settings = await getAllSettings()
  return NextResponse.json(settings, { headers: headersFor(request) })
}
