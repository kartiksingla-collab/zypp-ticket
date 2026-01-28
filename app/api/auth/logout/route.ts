import { NextRequest, NextResponse } from 'next/server'
import { deleteSession } from '@/lib/auth'

export async function POST(request: NextRequest) {
  await deleteSession()
  return NextResponse.redirect(new URL('/login', request.url))
}

export async function GET(request: NextRequest) {
  await deleteSession()
  return NextResponse.redirect(new URL('/login', request.url))
}
