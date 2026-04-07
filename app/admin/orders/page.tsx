'use client'

import { LogOut } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAdminAuth } from '@/hooks/use-admin-auth'
import { getOrders, updateOrderStatus, Order, getOrderItems, OrderItem, Product } from '@/lib/db-queries'
import { Badge } from '@/components/ui/badge'

interface OrderWithItems {
  order: Order
  items: (OrderItem & { products?: Product })[]
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function AdminOrdersPage() {
  const { isAuthenticated, loading, logout } = useAdminAuth()
  const router = useRouter()
  const [ordersWithItems, setOrdersWithItems] = useState<OrderWithItems[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null)

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders()
    }
  }, [isAuthenticated])

  const fetchOrders = async () => {
    try {
      const orders = await getOrders(100)
      const ordersData = await Promise.all(
        orders.map(async (order) => {
          const items = await getOrderItems(order.id)
          return { order, items }
        }),
      )
      setOrdersWithItems(ordersData)
    } catch (error) {
      console.error('Failed to fetch orders:', error)
    } finally {
      setOrdersLoading(false)
    }
  }

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await updateOrderStatus(orderId, newStatus)
      fetchOrders()
    } catch (error) {
      console.error('Failed to update order status:', error)
      alert('Failed to update order status')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fcfdfd]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#415444] mx-auto mb-4" />
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-[#fcfdfd]">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#415444]">Orders</h1>
            <p className="text-sm text-gray-500">Manage customer orders</p>
          </div>
          <Button
            variant="outline"
            className="text-red-600 hover:bg-red-50"
            onClick={logout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-8">
        {/* Navigation */}
        <div className="flex gap-4 mb-8">
          <Link href="/admin/dashboard">
            <Button variant="outline">Dashboard</Button>
          </Link>
          <Link href="/admin/products">
            <Button variant="outline">Products</Button>
          </Link>
          <Link href="/admin/orders">
            <Button className="bg-[#415444] hover:bg-[#415444]/90">Orders</Button>
          </Link>
        </div>

        {/* Orders List */}
        {ordersLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#415444] mx-auto mb-4" />
            <p>Loading orders...</p>
          </div>
        ) : ordersWithItems.length === 0 ? (
          <Card className="border-0 rounded-xl text-center py-12">
            <p className="text-gray-500">No orders found</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {ordersWithItems.map(({ order, items }) => (
              <Card key={order.id} className="border-0 rounded-xl">
                <CardContent className="p-6">
                  {/* Order Header */}
                  <div className="flex items-center justify-between gap-6 mb-4">
                    <div>
                      <div className="flex items-center gap-4 mb-2">
                        <h3 className="font-semibold text-lg">Order #{order.id.slice(0, 8)}</h3>
                        <Badge className={STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-800'}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">
                        {new Date(order.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#415444]">${order.total.toFixed(2)}</p>
                      <p className="text-sm text-gray-600">{items.length} items</p>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="grid grid-cols-2 gap-4 mb-4 py-4 border-t border-b">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Customer Name</p>
                      <p className="font-medium">{order.customer_name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Email</p>
                      <p className="font-medium">{order.customer_email}</p>
                    </div>
                    {order.customer_phone && (
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Phone</p>
                        <p className="font-medium">{order.customer_phone}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Address</p>
                      <p className="font-medium text-sm">{order.shipping_address}</p>
                    </div>
                  </div>

                  {/* Expand/Collapse */}
                  <button
                    onClick={() =>
                      setExpandedOrder(expandedOrder === order.id ? null : order.id)
                    }
                    className="text-[#338838] font-semibold text-sm hover:underline mb-4"
                  >
                    {expandedOrder === order.id ? 'Hide items' : 'Show items'}
                  </button>

                  {/* Order Items */}
                  {expandedOrder === order.id && (
                    <div className="space-y-3 mb-4 p-4 bg-[#f7f7f7] rounded-lg">
                      {items.map((item) => (
                        <div key={item.id} className="flex justify-between items-center">
                          <div>
                            <p className="font-medium">{item.products?.name || 'Product'}</p>
                            <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                          </div>
                          <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Status Update */}
                  <div className="flex items-center gap-4">
                    <label className="text-sm font-medium">Update Status:</label>
                    <Select
                      value={order.status}
                      onValueChange={(value) => handleStatusChange(order.id, value)}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
