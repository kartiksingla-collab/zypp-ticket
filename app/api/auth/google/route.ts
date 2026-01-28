import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getGoogleAuthUrl } from '@/lib/google-oauth'

export async function GET(request: NextRequest) {
  const headersList = await headers()
  const host = headersList.get('host') || 'localhost:3000'
  const protocol = headersList.get('x-forwarded-proto') || 'https'
  const origin = `${protocol}://${host}`
  
  const redirectUri = `${origin}/api/auth/google/callback`
  const authUrl = getGoogleAuthUrl(redirectUri)

  return NextResponse.redirect(authUrl)
}
