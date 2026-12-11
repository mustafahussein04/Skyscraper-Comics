import { NextRequest, NextResponse } from 'next/server'
import { getClient, toObject } from '@/lib/db'
import { headersFor, handleOptions } from '@/lib/cors'
import { requireAdmin } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string }> }

export function OPTIONS(request: NextRequest) {
  return handleOptions(request)
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  const { id } = await params
  const db = await getClient()
  const reservation = toObject<{ productId: number }>(
    await db.execute({ sql: 'SELECT * FROM reservations WHERE id = ?', args: [id] })
  )
  if (!reservation) {
    return NextResponse.json({ error: 'Reservation not found' }, { status: 404, headers: headersFor(request) })
  }

  // Restore stock when cancelling
  await db.batch([
    { sql: 'DELETE FROM reservations WHERE id = ?', args: [id] },
    { sql: 'UPDATE products SET stock = stock + 1 WHERE id = ?', args: [reservation.productId] },
  ], 'write')

  return NextResponse.json({ success: true }, { headers: headersFor(request) })
}
