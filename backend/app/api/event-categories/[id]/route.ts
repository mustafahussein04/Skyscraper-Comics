import { NextRequest, NextResponse } from 'next/server'
import { getClient } from '@/lib/db'
import { headersFor, handleOptions } from '@/lib/cors'
import { requireAdmin } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string }> }

export function OPTIONS(request: NextRequest) {
  return handleOptions(request)
}

// DELETE /api/event-categories/[id] — admin. Existing events keep their stored
// category string; they just fall back to the default color on the calendar.
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  const { id } = await params
  const db = await getClient()
  const existing = await db.execute({ sql: 'SELECT id FROM event_categories WHERE id = ?', args: [id] })
  if (existing.rows.length === 0) {
    return NextResponse.json({ error: 'Category not found.' }, { status: 404, headers: headersFor(request) })
  }
  await db.execute({ sql: 'DELETE FROM event_categories WHERE id = ?', args: [id] })
  return NextResponse.json({ success: true }, { headers: headersFor(request) })
}
