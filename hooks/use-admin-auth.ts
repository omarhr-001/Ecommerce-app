'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export function useAdminAuth() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if admin session exists
    const checkAuth = async () => {
      try {
        console.log('[v0] Checking admin authentication...')
        const response = await fetch('/api/auth/check', {
          method: 'GET',
          credentials: 'include', // Important: send cookies with request
        })

        console.log('[v0] Auth check response status:', response.status)

        if (response.ok) {
          const data = await response.json()
          console.log('[v0] User authenticated, data:', data)
          setIsAuthenticated(true)
        } else {
          console.log('[v0] User not authenticated')
          setIsAuthenticated(false)
        }
      } catch (error) {
        console.log('[v0] Auth check error:', error)
        setIsAuthenticated(false)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [router])

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/admin/login')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return { isAuthenticated, loading, logout }
}
