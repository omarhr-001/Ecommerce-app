import { getProductCategories } from '@/lib/db-queries'

export async function GET() {
  try {
    const categories = await getProductCategories()
    return Response.json(categories)
  } catch (error) {
    console.error('Failed to fetch categories:', error)
    return Response.json({ error: 'Failed to fetch categories' }, { status: 500 })
  }
}
