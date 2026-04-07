'use client'

import { CheckCircle, Download } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { getOrderById, getOrderItems, Order, OrderItem, Product } from '@/lib/db-queries'

interface OrderWithItems {
  order: Order
  items: (OrderItem & { products?: Product })[]
}

export default function OrderConfirmationPage({ params }: { params: { id: string } }) {
  const [orderData, setOrderData] = useState<OrderWithItems | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchOrder() {
      try {
        const order = await getOrderById(params.id)
        const items = await getOrderItems(params.id)
        setOrderData({ order, items })
      } catch (error) {
        console.error('Failed to fetch order:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchOrder()
  }, [params.id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fcfdfd]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#415444] mx-auto mb-4" />
          <p>Loading order details...</p>
        </div>
      </div>
    )
  }

  if (!orderData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fcfdfd]">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Order not found</h1>
          <Link href="/shop">
            <Button className="bg-[#415444] hover:bg-[#415444]/90">Back to Shop</Button>
          </Link>
        </div>
      </div>
    )
  }

  const { order, items } = orderData
  const formattedDate = new Date(order.created_at).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="min-h-screen bg-[#fcfdfd] py-12">
      <div className="max-w-3xl mx-auto px-8">
        {/* Success Banner */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-[#338838]" />
          </div>
          <h1 className="text-4xl font-bold mb-2">Order Confirmed!</h1>
          <p className="text-gray-600 mb-2">Thank you for your purchase</p>
          <p className="text-sm text-gray-500">Order ID: {order.id}</p>
        </div>

        {/* Order Details */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <Card className="border-0 rounded-2xl">
            <CardContent className="p-6">
              <h3 className="text-sm font-semibold text-gray-600 mb-2">Order Date</h3>
              <p className="text-lg font-semibold">{formattedDate}</p>
            </CardContent>
          </Card>
          <Card className="border-0 rounded-2xl">
            <CardContent className="p-6">
              <h3 className="text-sm font-semibold text-gray-600 mb-2">Order Status</h3>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <p className="text-lg font-semibold capitalize">{order.status}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Shipping Information */}
        <Card className="border-0 rounded-2xl mb-8">
          <CardHeader className="p-6 border-b">
            <h2 className="text-xl font-semibold">Shipping Information</h2>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-1">Name</p>
              <p className="font-semibold">{order.customer_name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Email</p>
              <p className="font-semibold">{order.customer_email}</p>
            </div>
            {order.customer_phone && (
              <div>
                <p className="text-sm text-gray-600 mb-1">Phone</p>
                <p className="font-semibold">{order.customer_phone}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-600 mb-1">Address</p>
              <p className="font-semibold">{order.shipping_address}</p>
            </div>
          </CardContent>
        </Card>

        {/* Order Items */}
        <Card className="border-0 rounded-2xl mb-8">
          <CardHeader className="p-6 border-b">
            <h2 className="text-xl font-semibold">Order Items</h2>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={item.id}>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{item.products?.name || 'Product'}</p>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${item.price.toFixed(2)} each</p>
                      <p className="text-sm text-gray-600">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                  {index < items.length - 1 && <Separator className="my-4" />}
                </div>
              ))}
            </div>

            <Separator className="my-6" />

            <div className="space-y-2">
              <div className="flex justify-between">
                <p className="text-gray-600">Subtotal</p>
                <p className="font-semibold">${order.total.toFixed(2)}</p>
              </div>
              <div className="flex justify-between">
                <p className="text-gray-600">Shipping</p>
                <p className="text-[#338838]">FREE</p>
              </div>
            </div>

            <Separator className="my-6" />

            <div className="flex justify-between text-lg font-bold">
              <p>Total</p>
              <p>${order.total.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4 justify-center">
          <Link href="/shop">
            <Button className="bg-[#415444] hover:bg-[#415444]/90 rounded-xl h-12 px-8">
              Continue Shopping
            </Button>
          </Link>
          <Button variant="outline" className="rounded-xl h-12 px-8">
            <Download className="h-4 w-4 mr-2" />
            Download Invoice
          </Button>
        </div>

        {/* Additional Info */}
        <div className="mt-12 p-6 bg-[#e0e5ce] rounded-2xl text-center">
          <p className="text-sm text-gray-700">
            We&apos;ve sent a confirmation email to <strong>{order.customer_email}</strong>
          </p>
          <p className="text-sm text-gray-600 mt-2">
            You&apos;ll receive tracking information as soon as your order ships!
          </p>
        </div>
      </div>
    </div>
  )
}
