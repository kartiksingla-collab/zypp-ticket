import { NextRequest, NextResponse } from 'next/server'
import { getGoogleTokens, getGoogleUserInfo } from '@/lib/google-oauth'
import { createSession } from '@/lib/auth'
import { sql } from '@/lib/db'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get('code')
  const error = searchParams.get('error')
  const origin = request.nextUrl.origin

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=${error}`)
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=no_code`)
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`
    const tokens = await getGoogleTokens(code, redirectUri)
    const userInfo = await getGoogleUserInfo(tokens.access_token)

    // Check if user exists
    let existingUser = await sql`
      SELECT * FROM users WHERE email = ${userInfo.email}
    `

    let userId: number

    if (existingUser.length === 0) {
      // Check if this is the first user - make them super_admin
      const userCount = await sql`SELECT COUNT(*) as count FROM users`
      const isFirstUser = parseInt(userCount[0].count) === 0
      const role = isFirstUser ? 'super_admin' : 'employee'

      // Create new user (let database auto-generate the ID)
      const newUser = await sql`
        INSERT INTO users (email, name, avatar_url, google_id, role)
        VALUES (
          ${userInfo.email},
          ${userInfo.name},
          ${userInfo.picture},
          ${userInfo.id},
          ${role}
        )
        RETURNING id
      `
      userId = newUser[0].id
    } else {
      userId = existingUser[0].id

      // Update user info from Google
      await sql`
        UPDATE users
        SET name = ${userInfo.name},
            avatar_url = ${userInfo.picture},
            google_id = ${userInfo.id},
            updated_at = NOW()
        WHERE id = ${userId}
      `
    }

    // Create session
    await createSession(userId)

    return NextResponse.redirect(`${origin}/dashboard`)
  } catch (error) {
    console.error('OAuth error:', error)
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`)
  }
}
