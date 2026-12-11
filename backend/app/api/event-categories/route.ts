import { NextRequest, NextResponse } from 'next/server'
import { getClient, toObjects } from '@/lib/db'
import { headersFor, handleOptions } from '@/lib/cors'
import { requireAdmin } from '@/lib/auth'

export function OPTIONS(request: NextRequest) {
  return handleOptions(request)
}

// GET /api/event-categories — public list of categories and their colors (used
// by both the public calendar legend and the admin event create/edit dropdown).
export async function GET(request: NextRequest) {
  const db = await getClient()
  const rs = await db.execute('SELECT id, name, color FROM event_categories ORDER BY name ASC')
  return NextResponse.json(toObjects(rs), { headers: headersFor(request) })
}

// POST /api/event-categories — admin, add a new category. 400 on empty / bad color, 409 on duplicate.
export async function POST(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  const body = await request.json().catch(() => ({}))
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const color = typeof body?.color === 'string' ? body.color.trim() : ''
  if (!name) {
    return NextResponse.json({ error: 'Name is required.' }, { status: 400, headers: headersFor(request) })
  }
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) {
    return NextResponse.json({ error: 'Color must be a hex value like #7c3aed.' }, { status: 400, headers: headersFor(request) })
  }

  const db = await getClient()
  const dupe = await db.execute({ sql: 'SELECT id FROM event_categories WHERE name = ?', args: [name] })
  if (dupe.rows.length > 0) {
    return NextResponse.json({ error: 'That category already exists.' }, { status: 409, headers: headersFor(request) })
  }
  const rs = await db.execute({
    sql: 'INSERT INTO event_categories (name, color) VALUES (?, ?)',
    args: [name, color],
  })
  return NextResponse.json(
    { id: Number(rs.lastInsertRowid), name, color },
    { status: 201, headers: headersFor(request) },
  )
}
