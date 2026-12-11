import { NextRequest, NextResponse } from 'next/server'
import { getClient, toObject } from '@/lib/db'
import { isValidRegistrationLink } from '@/lib/registrationLink'
import { headersFor, handleOptions } from '@/lib/cors'
import { requireAdmin } from '@/lib/auth'

type RouteContext = { params: Promise<{ id: string }> }

export function OPTIONS(request: NextRequest) {
  return handleOptions(request)
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  const db = await getClient()
  const event = toObject(await db.execute({ sql: 'SELECT * FROM events WHERE id = ?', args: [id] }))
  if (!event) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404, headers: headersFor(request) })
  }
  return NextResponse.json(event, { headers: headersFor(request) })
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  const { id } = await params
  const db = await getClient()
  const { title, description, date, category, time, game, capacity, entryFee, image, registrationLink } = await request.json()

  const link = registrationLink ?? ''
  if (!isValidRegistrationLink(link)) {
    return NextResponse.json(
      { error: 'Enter a valid Registration Link starting with http:// or https://.' },
      { status: 400, headers: headersFor(request) },
    )
  }

  const existing = toObject(await db.execute({ sql: 'SELECT id FROM events WHERE id = ?', args: [id] }))
  if (!existing) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404, headers: headersFor(request) })
  }

  await db.execute({
    sql: 'UPDATE events SET title=?, description=?, date=?, category=?, time=?, game=?, capacity=?, entryFee=?, image=?, registrationLink=? WHERE id=?',
    args: [title, description ?? '', date, category ?? '', time ?? '', game ?? '', capacity ?? '', entryFee ?? '', image ?? '', link, id],
  })

  const updated = toObject(await db.execute({ sql: 'SELECT * FROM events WHERE id = ?', args: [id] }))
  return NextResponse.json(updated, { headers: headersFor(request) })
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  const { id } = await params
  const db = await getClient()
  const existing = toObject(await db.execute({ sql: 'SELECT id FROM events WHERE id = ?', args: [id] }))
  if (!existing) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404, headers: headersFor(request) })
  }
  await db.execute({ sql: 'DELETE FROM events WHERE id = ?', args: [id] })
  return NextResponse.json({ success: true }, { headers: headersFor(request) })
}
