import { NextRequest, NextResponse } from 'next/server'
import { getClient, toObject } from '@/lib/db'
import { headersFor, handleOptions } from '@/lib/cors'
import { requireAdmin } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string }> }

export function OPTIONS(request: NextRequest) {
  return handleOptions(request)
}

// DELETE /api/product-types/[id] — admin, deletes the type and every brand scoped to it.
// Existing products keep their original text value even if the type is removed.
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  const { id } = await params
  const db = await getClient()
  const row = toObject<{ id: number; name: string }>(
    await db.execute({ sql: 'SELECT id, name FROM product_types WHERE id = ?', args: [id] }),
  )
  if (!row) {
    return NextResponse.json({ error: 'Type not found.' }, { status: 404, headers: headersFor(request) })
  }
  await db.batch([
    { sql: 'DELETE FROM product_brands WHERE type_name = ?', args: [row.name] },
    { sql: 'DELETE FROM product_types WHERE id = ?', args: [id] },
  ], 'write')
  return NextResponse.json({ success: true }, { headers: headersFor(request) })
}
