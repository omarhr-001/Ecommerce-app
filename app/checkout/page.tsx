'use client'

import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { useCart } from '@/hooks/use-cart'
import { createOrder, createOrderItems, decrementProductStock } from '@/lib/db-queries'

export default function CheckoutPage() {
  const router = useRouter()
  const { cartItems, getTotal, clearCart } = useCart()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  })

  if (cartItems.length === 0 && !loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fcfdfd]">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Your cart is empty</h1>
          <Link href="/shop">
            <Button className="bg-[#415444] hover:bg-[#415444]/90">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    )
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.name || !formData.email || !formData.address) {
      alert('Please fill in all required fields')
      return
    }

    setLoading(true)

    try {
      // Create order
      const order = await createOrder({
        customer_name: formData.name,
        customer_email: formData.email,
        customer_phone: formData.phone,
        shipping_address: formData.address,
        total: getTotal(),
        status: 'pending',
      })

      // Create order items and decrement stock
      const orderItems = cartItems.map((item) => ({
        order_id: order.id,
        product_id: item.id,
        quantity: item.quantity,
        price: item.price,
      }))

      await createOrderItems(orderItems)

      // Decrement stock for each product
      for (const item of cartItems) {
        await decrementProductStock(item.id, item.quantity)
      }

      // Clear cart and redirect
      clearCart()
      router.push(`/order-confirmation/${order.id}`)
    } catch (error) {
      console.error('Failed to create order:', error)
      alert('Failed to create order. Please try again.')
      setLoading(false)
    }
  }

  const cartTotal = getTotal()

  return (
    <div className="min-h-screen bg-[#fcfdfd]">
      <div className="max-w-7xl mx-auto px-8 py-8">
        <Link href="/shop" className="flex items-center gap-2 text-[#415444] mb-8 hover:text-[#415444]/80">
          <ChevronLeft className="h-5 w-5" />
          Back to Shop
        </Link>

        <div className="grid grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="col-span-2">
            <Card className="border-0 rounded-2xl">
              <CardHeader className="p-6 border-b">
                <h2 className="text-2xl font-semibold">Shipping Information</h2>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="name" className="mb-2 block">
                        Full Name *
                      </Label>
                      <Input
                        id="name"
                        name="name"
                        required
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={handleChange}
                        className="rounded-lg"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email" className="mb-2 block">
                        Email *
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        required
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        className="rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="phone" className="mb-2 block">
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      value={formData.phone}
                      onChange={handleChange}
                      className="rounded-lg"
                    />
                  </div>

                  <div>
                    <Label htmlFor="address" className="mb-2 block">
                      Shipping Address *
                    </Label>
                    <Input
                      id="address"
                      name="address"
                      required
                      placeholder="123 Main St, Apt 4B, New York, NY 10001"
                      value={formData.address}
                      onChange={handleChange}
                      className="rounded-lg"
                    />
                  </div>

                  <Separator />

                  <h3 className="text-lg font-semibold mt-8">Order Summary</h3>
                  <div className="space-y-3 max-h-64 overflow-auto">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <p className="text-gray-600">Subtotal</p>
                      <p className="font-semibold">${cartTotal.toFixed(2)}</p>
                    </div>
                    <div className="flex justify-between">
                      <p className="text-gray-600">Shipping</p>
                      <p className="text-[#338838]">FREE</p>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <p>Total</p>
                    <p>${cartTotal.toFixed(2)}</p>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#415444] hover:bg-[#415444]/90 rounded-xl h-12 text-base font-semibold mt-8"
                  >
                    {loading ? 'Processing...' : 'Complete Purchase'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary Sidebar */}
          <div>
            <Card className="border-0 rounded-2xl bg-[#e0e5ce] sticky top-8">
              <CardHeader className="p-6">
                <h3 className="text-xl font-semibold">Order Summary</h3>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-3 max-h-64 overflow-auto">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <div>
                        <p className="font-medium line-clamp-1">{item.name}</p>
                        <p className="text-gray-600">x{item.quantity}</p>
                      </div>
                      <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <p className="text-gray-600">Subtotal</p>
                    <p>${cartTotal.toFixed(2)}</p>
                  </div>
                  <div className="flex justify-between text-sm">
                    <p className="text-gray-600">Shipping</p>
                    <p className="text-[#338838]">FREE</p>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between font-bold text-lg">
                  <p>Total</p>
                  <p>${cartTotal.toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
