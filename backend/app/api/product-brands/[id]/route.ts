import { NextRequest, NextResponse } from 'next/server'
import { getClient } from '@/lib/db'
import { headersFor, handleOptions } from '@/lib/cors'
import { requireAdmin } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string }> }

export function OPTIONS(request: NextRequest) {
  return handleOptions(request)
}

// DELETE /api/product-brands/[id] — admin, removes a brand. Existing products
// retain their original brand string even after deletion.
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  const { id } = await params
  const db = await getClient()
  const existing = await db.execute({ sql: 'SELECT id FROM product_brands WHERE id = ?', args: [id] })
  if (existing.rows.length === 0) {
    return NextResponse.json({ error: 'Brand not found.' }, { status: 404, headers: headersFor(request) })
  }
  await db.execute({ sql: 'DELETE FROM product_brands WHERE id = ?', args: [id] })
  return NextResponse.json({ success: true }, { headers: headersFor(request) })
}
