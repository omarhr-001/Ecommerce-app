import { supabase } from '@/lib/supabase'

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  if (!supabase) {
    return Response.json({ error: 'Database not configured' }, { status: 503 })
  }

  try {
    const body = await request.json()

    const { data, error } = await supabase
      .from('products')
      .update({
        name: body.name,
        description: body.description,
        price: parseFloat(body.price),
        stock: parseInt(body.stock),
        image_url: body.image_url,
        category: body.category,
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.id)
      .select()
      .single()

    if (error) throw error

    return Response.json(data)
  } catch (error) {
    console.error('Failed to update product:', error)
    return Response.json({ error: 'Failed to update product' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  if (!supabase) {
    return Response.json({ error: 'Database not configured' }, { status: 503 })
  }

  try {
    const { error } = await supabase.from('products').delete().eq('id', params.id)

    if (error) throw error

    return Response.json({ success: true })
  } catch (error) {
    console.error('Failed to delete product:', error)
    return Response.json({ error: 'Failed to delete product' }, { status: 500 })
  }
}
