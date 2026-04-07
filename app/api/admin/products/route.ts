import { supabase } from '@/lib/supabase'
import { getProducts } from '@/lib/db-queries'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')

    const products = await getProducts({
      search: search || undefined,
    })

    return Response.json(products)
  } catch (error) {
    console.error('Failed to fetch products:', error)
    return Response.json({ error: 'Failed to fetch products' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  if (!supabase) {
    return Response.json({ error: 'Database not configured' }, { status: 503 })
  }

  try {
    const body = await request.json()

    const { data, error } = await supabase
      .from('products')
      .insert([
        {
          name: body.name,
          description: body.description,
          price: parseFloat(body.price),
          stock: parseInt(body.stock),
          image_url: body.image_url,
          category: body.category,
        },
      ])
      .select()
      .single()

    if (error) throw error

    return Response.json(data)
  } catch (error) {
    console.error('Failed to create product:', error)
    return Response.json({ error: 'Failed to create product' }, { status: 500 })
  }
}
