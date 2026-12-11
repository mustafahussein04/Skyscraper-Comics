import { NextRequest, NextResponse } from 'next/server'
import { getClient, toObject, toObjects } from '@/lib/db'
import { headersFor, handleOptions } from '@/lib/cors'
import { parseProductInput, validateProduct } from '@/lib/product-input'
import { publicOrigin, storeProductImage, validateProductImage } from '@/lib/storage'
import { requireAdmin } from '@/lib/auth'

export function OPTIONS(request: NextRequest) {
  return handleOptions(request)
}

export async function GET(request: NextRequest) {
  const db = await getClient()
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')
  const brand = searchParams.get('brand')
  const search = searchParams.get('search')

  let sql = 'SELECT * FROM products WHERE 1=1'
  const args: (string | number)[] = []

  if (type && type.toLowerCase() !== 'all') {
    sql += ' AND type = ?'
    args.push(type)
  }
  if (brand && brand !== 'All') {
    sql += ' AND brand = ?'
    args.push(brand)
  }
  if (search) {
    sql += ' AND name LIKE ?'
    args.push(`%${search}%`)
  }

  const rs = await db.execute({ sql, args })
  return NextResponse.json(toObjects(rs), { headers: headersFor(request) })
}

export async function POST(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  const db = await getClient()
  const input = await parseProductInput(request)
  const validationError = validateProduct(input) ?? validateProductImage(input.imageFile)
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400, headers: headersFor(request) })
  }

  const image = input.imageFile
    ? (await storeProductImage(input.imageFile, publicOrigin(request))).url
    : input.image

  const rs = await db.execute({
    sql: 'INSERT INTO products (name, price, type, brand, stock, description, image) VALUES (?, ?, ?, ?, ?, ?, ?)',
    args: [input.name.trim(), Number(input.price), input.type, input.brand.trim(), Number(input.stock), input.description.trim(), image],
  })

  const product = toObject(await db.execute({ sql: 'SELECT * FROM products WHERE id = ?', args: [Number(rs.lastInsertRowid)] }))
  return NextResponse.json(product, { status: 201, headers: headersFor(request) })
}
