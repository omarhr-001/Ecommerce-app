'use client'

import { LogOut, Package, ShoppingCart, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useAdminAuth } from '@/hooks/use-admin-auth'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

interface Analytics {
  totalOrders: number
  totalRevenue: number
  averageOrderValue: number
  statusBreakdown: Record<string, number>
  revenueChart: Array<{ date: string; revenue: number }>
}

const STATUS_COLORS: Record<string, string> = {
  pending: '#FCD34D',
  processing: '#93C5FD',
  completed: '#86EFAC',
  cancelled: '#FCA5A5',
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const { isAuthenticated, loading, logout } = useAdminAuth()
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [analyticsLoading, setAnalyticsLoading] = useState(true)

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      return
    }

    if (isAuthenticated) {
      fetchAnalytics()
    }
  }, [isAuthenticated, loading])

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/analytics')
      const data = await response.json()
      setAnalytics(data)
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setAnalyticsLoading(false)
    }
  }

  const handleLogout = async () => {
    await logout()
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

  const statusData = analytics
    ? Object.entries(analytics.statusBreakdown).map(([status, count]) => ({
        name: status.charAt(0).toUpperCase() + status.slice(1),
        value: count,
        fill: STATUS_COLORS[status],
      }))
    : []

  return (
    <div className="min-h-screen bg-[#fcfdfd]">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#415444]">Tote Store Admin</h1>
            <p className="text-sm text-gray-500">Dashboard</p>
          </div>
          <Button
            variant="outline"
            className="text-red-600 hover:bg-red-50"
            onClick={handleLogout}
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
            <Button className="bg-[#415444] hover:bg-[#415444]/90">Dashboard</Button>
          </Link>
          <Link href="/admin/products">
            <Button variant="outline">Products</Button>
          </Link>
          <Link href="/admin/orders">
            <Button variant="outline">Orders</Button>
          </Link>
        </div>

        {/* Stats Cards */}
        {analyticsLoading ? (
          <div className="grid grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="border-0 rounded-xl">
                <CardContent className="p-6">
                  <div className="animate-pulse bg-gray-200 h-20 rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : analytics ? (
          <div className="grid grid-cols-4 gap-6 mb-8">
            <Card className="border-0 rounded-xl bg-gradient-to-br from-[#e0e5ce] to-[#d0dab8]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total Orders</p>
                    <p className="text-3xl font-bold text-[#415444]">{analytics.totalOrders}</p>
                  </div>
                  <ShoppingCart className="h-10 w-10 text-[#338838]" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 rounded-xl bg-gradient-to-br from-[#e7ddd1] to-[#ddd0c3]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
                    <p className="text-3xl font-bold text-[#8B7355]">
                      ${analytics.totalRevenue.toLocaleString()}
                    </p>
                  </div>
                  <TrendingUp className="h-10 w-10 text-[#8B7355]" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 rounded-xl bg-gradient-to-br from-blue-100 to-blue-50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Average Order</p>
                    <p className="text-3xl font-bold text-blue-600">
                      ${analytics.averageOrderValue.toFixed(2)}
                    </p>
                  </div>
                  <Package className="h-10 w-10 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 rounded-xl bg-gradient-to-br from-green-100 to-green-50">
              <CardContent className="p-6">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Completed Orders</p>
                  <p className="text-3xl font-bold text-green-600">
                    {analytics.statusBreakdown['completed'] || 0}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : null}

        {/* Charts */}
        {analytics && (
          <div className="grid grid-cols-3 gap-6">
            {/* Revenue Chart */}
            <Card className="col-span-2 border-0 rounded-xl">
              <CardHeader className="p-6 border-b">
                <h2 className="text-xl font-semibold">Revenue (Last 30 Days)</h2>
              </CardHeader>
              <CardContent className="p-6">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.revenueChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => `$${value}`}
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e0e0e0' }}
                    />
                    <Bar dataKey="revenue" fill="#415444" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Order Status */}
            <Card className="border-0 rounded-xl">
              <CardHeader className="p-6 border-b">
                <h2 className="text-xl font-semibold">Order Status</h2>
              </CardHeader>
              <CardContent className="p-6">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {statusData.map((status) => (
                    <div key={status.name} className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: status.fill }} />
                      <span className="text-gray-600">
                        {status.name}: {status.value}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
}
