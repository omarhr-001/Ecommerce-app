import { cookies } from 'next/headers'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get('admin_session')

    console.log('[v0] Checking admin session, session exists:', !!session)

    if (!session || !session.value) {
      return Response.json({ authenticated: false }, { status: 401 })
    }

    console.log('[v0] Admin session found')
    return Response.json({ authenticated: true }, { status: 200 })
  } catch (error) {
    console.log('[v0] Auth check error:', error)
    return Response.json({ authenticated: false }, { status: 401 })
  }
}
