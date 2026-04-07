import { cookies } from 'next/headers'

const ADMIN_CREDENTIALS = {
  email: 'admin@example.com',
  password: 'admin123456',
}

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    // Simple authentication check
    if (email !== ADMIN_CREDENTIALS.email || password !== ADMIN_CREDENTIALS.password) {
      return Response.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    // Set admin session cookie
    const cookieStore = await cookies()
    cookieStore.set('admin_session', JSON.stringify({ email, loggedInAt: new Date().toISOString() }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    console.log('[v0] Admin login successful for:', email)
    return Response.json({ success: true, message: 'Login successful' }, { status: 200 })
  } catch (error) {
    return Response.json({ error: 'Login failed' }, { status: 500 })
  }
}
