import { NextRequest, NextResponse } from 'next/server'
import { getClient, toObjects } from '@/lib/db'
import { headersFor, handleOptions } from '@/lib/cors'
import { requireAdmin } from '@/lib/auth'

export function OPTIONS(request: NextRequest) {
  return handleOptions(request)
}

// GET /api/product-types — public list of catalog types (used by filters + admin dropdowns)
export async function GET(request: NextRequest) {
  const db = await getClient()
  const rs = await db.execute('SELECT id, name FROM product_types ORDER BY name ASC')
  return NextResponse.json(toObjects(rs), { headers: headersFor(request) })
}

// POST /api/product-types — admin, adds a new type. 400 on empty, 409 on duplicate.
export async function POST(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  const body = await request.json().catch(() => ({}))
  const name = typeof body?.name === 'string' ? body.name.trim().toLowerCase() : ''
  if (!name) {
    return NextResponse.json({ error: 'Name is required.' }, { status: 400, headers: headersFor(request) })
  }

  const db = await getClient()
  const existing = await db.execute({ sql: 'SELECT id FROM product_types WHERE name = ?', args: [name] })
  if (existing.rows.length > 0) {
    return NextResponse.json({ error: 'That type already exists.' }, { status: 409, headers: headersFor(request) })
  }
  const rs = await db.execute({ sql: 'INSERT INTO product_types (name) VALUES (?)', args: [name] })
  return NextResponse.json({ id: Number(rs.lastInsertRowid), name }, { status: 201, headers: headersFor(request) })
}
