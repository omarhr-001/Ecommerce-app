import { getOrders } from '@/lib/db-queries'

export async function GET() {
  try {
    const orders = await getOrders(1000) // Fetch up to 1000 orders for analytics

    // Calculate analytics
    const totalOrders = orders.length
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0)
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

    // Orders by status
    const statusBreakdown = orders.reduce(
      (acc, order) => {
        const status = order.status || 'pending'
        acc[status] = (acc[status] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    // Revenue by date (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const revenueByDate: Record<string, number> = {}
    orders.forEach((order) => {
      const orderDate = new Date(order.created_at)
      if (orderDate >= thirtyDaysAgo) {
        const dateKey = orderDate.toISOString().split('T')[0]
        revenueByDate[dateKey] = (revenueByDate[dateKey] || 0) + order.total
      }
    })

    const chartData = Object.entries(revenueByDate)
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([date, revenue]) => ({
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: Math.round(revenue * 100) / 100,
      }))

    return Response.json({
      totalOrders,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      averageOrderValue: Math.round(averageOrderValue * 100) / 100,
      statusBreakdown,
      revenueChart: chartData,
    })
  } catch (error) {
    console.error('Failed to fetch analytics:', error)
    return Response.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}
