'use client'

import { Bell, Home, Search, Settings, ShoppingBag, LogOut, User2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { useCart } from '@/hooks/use-cart'
import { getProducts, Product } from '@/lib/db-queries'
import { Skeleton } from '@/components/ui/skeleton'

export default function ShopPage() {
  const { cartItems, addToCart, updateQuantity, getTotal } = useCart()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [categories, setCategories] = useState<string[]>([])

  // Fetch products
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true)
        const data = await getProducts({
          category: selectedCategory || undefined,
          search: searchQuery || undefined,
        })
        setProducts(data)
      } catch (error) {
        console.error('Failed to fetch products:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [selectedCategory, searchQuery])

  // Fetch categories
  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch('/api/categories')
        const data = await response.json()
        setCategories(data)
      } catch (error) {
        console.error('Failed to fetch categories:', error)
      }
    }

    fetchCategories()
  }, [])

  const cartTotal = getTotal()
  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="flex min-h-screen bg-[#fcfdfd]">
      {/* Sidebar */}
      <aside className="w-64 border-r px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#415444]">Tote Store</h1>
        </div>
        <nav className="space-y-6">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg bg-[#e0e5ce] px-3 py-2 text-[#415444] transition-colors"
          >
            <Home className="h-5 w-5" />
            Shop
          </Link>
          <Link
            href="/admin"
            className="flex items-center gap-3 px-3 py-2 text-gray-500 transition-colors hover:text-gray-900"
          >
            <Settings className="h-5 w-5" />
            Admin
          </Link>
        </nav>

        <Separator className="my-8" />

        <div>
          <h3 className="mb-4 text-sm font-semibold text-gray-700">Categories</h3>
          <div className="space-y-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`block w-full text-left px-3 py-2 rounded-lg transition-colors ${
                selectedCategory === null
                  ? 'bg-[#e0e5ce] text-[#415444]'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`block w-full text-left px-3 py-2 rounded-lg transition-colors ${
                  selectedCategory === category
                    ? 'bg-[#e0e5ce] text-[#415444]'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 px-8 py-8">
        <header className="mb-8 flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold">Welcome to Tote Store</h2>
            <p className="text-gray-500">Find your perfect tote bag</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                className="w-64 pl-10"
                placeholder="Search totes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button size="icon" variant="ghost">
              <Bell className="h-5 w-5" />
            </Button>
            <Avatar className="w-10 h-10">
              <AvatarFallback>TO</AvatarFallback>
            </Avatar>
          </div>
        </header>

        <div className="mb-12 grid grid-cols-2 gap-6">
          <Card className="bg-[#e0e5ce] border-0 rounded-[24px]">
            <CardContent className="p-6">
              <p className="mb-2 text-sm font-medium uppercase text-[#338838]">Collection</p>
              <h3 className="mb-4 text-2xl font-semibold">Premium Tote Bags</h3>
              <p className="mb-6 text-gray-600">
                Discover our curated collection of high-quality tote bags for every occasion.
              </p>
              <Button className="bg-[#415444] hover:bg-[#415444]/90">Shop Now</Button>
            </CardContent>
          </Card>
          <Card className="bg-[#e7ddd1] border-0 rounded-[24px]">
            <CardContent className="p-6">
              <p className="mb-2 text-sm font-medium uppercase text-[#8B7355]">Special</p>
              <h3 className="mb-4 text-2xl font-semibold">New Arrivals</h3>
              <p className="mb-6 text-gray-600">Latest designs and premium materials just arrived!</p>
              <Button className="bg-[#415444] hover:bg-[#415444]/90">Explore</Button>
            </CardContent>
          </Card>
        </div>

        <div className="mb-8">
          <h3 className="text-2xl font-semibold">
            {searchQuery
              ? `Search Results for "${searchQuery}"`
              : selectedCategory
                ? `${selectedCategory} Collection`
                : 'All Products'}
          </h3>
        </div>

        {loading ? (
          <div className="grid grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="border-0 rounded-[24px]">
                <CardHeader className="p-0">
                  <Skeleton className="h-[280px] w-full" />
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-8 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <ShoppingBag className="h-16 w-16 text-gray-300 mb-4" />
            <p className="text-xl text-gray-500">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-6">
            {products.map((product) => (
              <Card
                key={product.id}
                className="group border-0 bg-[#e0e5ce] rounded-[24px] overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                <CardHeader className="p-0 relative">
                  <div className="absolute inset-0 bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 z-10" />
                  <Button className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 opacity-0 transform scale-95 transition-all group-hover:opacity-100 group-hover:scale-100 bg-white text-black hover:bg-white/90">
                    Quick View
                  </Button>
                  {product.image_url && (
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      width={400}
                      height={400}
                      className="h-[280px] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div>
                    <h4 className="text-lg font-semibold mb-1 line-clamp-1">{product.name}</h4>
                    <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-[#338838] text-xl font-semibold">${product.price}</p>
                    <span className="text-xs text-gray-500">Stock: {product.stock}</span>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full rounded-full hover:bg-[#415444] hover:text-white transition-colors disabled:opacity-50"
                    disabled={product.stock === 0}
                    onClick={() =>
                      addToCart({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        quantity: 1,
                        image_url: product.image_url || undefined,
                      })
                    }
                  >
                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Cart Sidebar */}
      <aside className="w-96 border-l px-8 py-8 flex flex-col">
        <div className="mb-8 flex items-center justify-between">
          <h3 className="text-2xl font-semibold">My Cart</h3>
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#338838] text-white text-sm font-semibold">
            {cartItemCount}
          </div>
        </div>

        <div className="space-y-4 flex-grow overflow-auto">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="h-12 w-12 text-gray-300 mb-4" />
              <p className="text-gray-500">Your cart is empty</p>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 bg-white rounded-2xl p-4 shadow-sm"
              >
                {item.image_url && (
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    width={80}
                    height={80}
                    className="h-20 w-20 rounded-lg bg-[#e0e5ce] object-cover"
                  />
                )}
                <div className="flex-1">
                  <h4 className="font-semibold text-sm line-clamp-1">{item.name}</h4>
                  <p className="font-semibold text-[#338838] mt-1">${item.price}</p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2 bg-[#f7f7f7] rounded-full px-3 py-1">
                      <button
                        className="text-gray-500 hover:text-gray-700 text-sm"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm">{item.quantity}</span>
                      <button
                        className="text-gray-500 hover:text-gray-700 text-sm"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <p className="text-sm font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="mt-8 space-y-4 border-t pt-4">
            <div className="flex items-center justify-between text-sm">
              <p className="text-gray-600">Sub Total</p>
              <p className="font-semibold">${cartTotal.toFixed(2)}</p>
            </div>
            <div className="flex items-center justify-between text-sm">
              <p className="text-gray-600">Shipping</p>
              <p className="text-[#338838]">FREE</p>
            </div>
            <Separator />
            <div className="flex items-center justify-between text-lg font-semibold">
              <p>Total</p>
              <p>${cartTotal.toFixed(2)}</p>
            </div>
            <Link href="/checkout" className="block">
              <Button className="w-full bg-[#415444] hover:bg-[#415444]/90 rounded-2xl h-12 text-base font-semibold">
                Checkout
              </Button>
            </Link>
          </div>
        )}
      </aside>
    </div>
  )
}
