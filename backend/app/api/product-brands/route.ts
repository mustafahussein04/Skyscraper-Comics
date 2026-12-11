import { NextRequest, NextResponse } from 'next/server'
import { getClient, toObjects } from '@/lib/db'
import { headersFor, handleOptions } from '@/lib/cors'
import { requireAdmin } from '@/lib/auth'

export function OPTIONS(request: NextRequest) {
  return handleOptions(request)
}

// GET /api/product-brands?type=<type_name> — public list of brands. Optional type filter.
export async function GET(request: NextRequest) {
  const db = await getClient()
  const type = new URL(request.url).searchParams.get('type')
  const rs = type
    ? await db.execute({ sql: 'SELECT id, name, type_name FROM product_brands WHERE type_name = ? ORDER BY name ASC', args: [type] })
    : await db.execute('SELECT id, name, type_name FROM product_brands ORDER BY type_name ASC, name ASC')
  return NextResponse.json(toObjects(rs), { headers: headersFor(request) })
}

// POST /api/product-brands — admin, adds a brand scoped to a type.
export async function POST(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  const body = await request.json().catch(() => ({}))
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const typeName = typeof body?.type_name === 'string' ? body.type_name.trim().toLowerCase() : ''
  if (!name || !typeName) {
    return NextResponse.json({ error: 'Name and type are required.' }, { status: 400, headers: headersFor(request) })
  }

  const db = await getClient()
  const typeExists = await db.execute({ sql: 'SELECT id FROM product_types WHERE name = ?', args: [typeName] })
  if (typeExists.rows.length === 0) {
    return NextResponse.json({ error: 'That product type does not exist.' }, { status: 400, headers: headersFor(request) })
  }
  const dupe = await db.execute({
    sql: 'SELECT id FROM product_brands WHERE name = ? AND type_name = ?',
    args: [name, typeName],
  })
  if (dupe.rows.length > 0) {
    return NextResponse.json({ error: 'That brand already exists for that type.' }, { status: 409, headers: headersFor(request) })
  }
  const rs = await db.execute({
    sql: 'INSERT INTO product_brands (name, type_name) VALUES (?, ?)',
    args: [name, typeName],
  })
  return NextResponse.json(
    { id: Number(rs.lastInsertRowid), name, type_name: typeName },
    { status: 201, headers: headersFor(request) },
  )
}
