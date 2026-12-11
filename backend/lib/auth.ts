import crypto from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { headersFor } from './cors'

const SECRET = process.env.ADMIN_TOKEN_SECRET ?? 'change-me-in-production-set-ADMIN_TOKEN_SECRET'
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000

function sign(payload: string): string {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('hex')
}

export function issueAdminToken(): string {
  const payload = `admin:${Date.now()}`
  const sig = sign(payload)
  return `${Buffer.from(payload).toString('base64url')}.${sig}`
}

export function verifyAdminToken(token: string | null | undefined): boolean {
  if (!token) return false
  const [b64, sig] = token.split('.')
  if (!b64 || !sig) return false
  try {
    const payload = Buffer.from(b64, 'base64url').toString()
    const expected = sign(payload)
    const a = Buffer.from(sig)
    const b = Buffer.from(expected)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false
    const ts = Number(payload.split(':')[1])
    if (!Number.isFinite(ts)) return false
    return Date.now() - ts < TOKEN_TTL_MS
  } catch {
    return false
  }
}

export function isAdminRequest(request: NextRequest): boolean {
  const auth = request.headers.get('authorization') ?? ''
  const match = auth.match(/^Bearer (.+)$/)
  return match ? verifyAdminToken(match[1]) : false
}

/** Returns a 401 NextResponse when the caller is not an authenticated admin;
 *  returns null when the request should proceed. Usage:
 *
 *    const unauthorized = requireAdmin(request)
 *    if (unauthorized) return unauthorized
 */
export function requireAdmin(request: NextRequest): NextResponse | null {
  if (isAdminRequest(request)) return null
  return NextResponse.json(
    { error: 'Admin authentication required.' },
    { status: 401, headers: headersFor(request) },
  )
}
