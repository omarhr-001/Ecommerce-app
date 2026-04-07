'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      console.log('[v0] Submitting login form with email:', email)
      
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include', // Important: include cookies
      })

      console.log('[v0] Login response status:', response.status)
      
      const data = await response.json()
      console.log('[v0] Login response data:', data)

      if (!response.ok) {
        setError(data.error || 'Login failed')
        setLoading(false)
        console.log('[v0] Login failed with error:', data.error)
        return
      }

      // Login successful, wait a moment then redirect to admin dashboard
      console.log('[v0] Login successful, redirecting to dashboard')
      setTimeout(() => {
        router.push('/admin/dashboard')
      }, 500)
    } catch (err) {
      console.log('[v0] Login error:', err)
      setError('An error occurred. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fcfdfd]">
      <Card className="w-full max-w-md border-0 rounded-2xl">
        <CardHeader className="p-8 text-center border-b">
          <h1 className="text-3xl font-bold text-[#415444]">Admin Login</h1>
          <p className="text-gray-500 mt-2">Tote Bag Store Management</p>
        </CardHeader>
        <CardContent className="p-8">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="email" className="mb-2 block">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="rounded-lg"
              />
            </div>

            <div>
              <Label htmlFor="password" className="mb-2 block">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="rounded-lg"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#415444] hover:bg-[#415444]/90 rounded-lg h-11 font-semibold"
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-[#e0e5ce] rounded-lg text-sm text-gray-700">
            <p className="font-semibold mb-2">Demo Credentials:</p>
            <p>Email: admin@example.com</p>
            <p>Password: admin123456</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
