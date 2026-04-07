import { getOrders } from '@/lib/db-queries'

export async function GET() {
  try {
    const orders = await getOrders(50)

    const ordersWithSummary = orders.map((order) => ({
      id: order.id,
      orderNumber: order.id.slice(0, 8).toUpperCase(),
      customerName: order.customer_name,
      customerEmail: order.customer_email,
      total: order.total,
      status: order.status,
      createdAt: order.created_at,
    }))

    return Response.json(ordersWithSummary)
  } catch (error) {
    console.error('Failed to fetch orders:', error)
    return Response.json({ error: 'Failed to fetch orders' }, { status: 500 })
  }
}
