import { sql } from './db'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import bcrypt from 'bcryptjs'

export type UserRole = 'super_admin' | 'admin' | 'employee'

export interface User {
  id: number
  email: string
  name: string
  avatar_url: string | null
  role: UserRole
  created_at: string
}

export interface Session {
  id: number
  user_id: number
  session_token: string
  expires_at: string
}

export async function createSession(userId: number): Promise<string> {
  const sessionToken = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days

  await sql`
    INSERT INTO sessions (user_id, session_token, expires_at)
    VALUES (${userId}, ${sessionToken}, ${expiresAt.toISOString()})
  `

  const cookieStore = await cookies()
  cookieStore.set('session_token', sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: expiresAt,
    path: '/',
  })

  return sessionToken
}

export async function getSession(): Promise<{ user: User; session: Session } | null> {
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get('session_token')?.value

  if (!sessionToken) return null

  const result = await sql`
    SELECT 
      u.id, u.email, u.name, u.avatar_url, u.role, u.created_at,
      s.id as session_id, s.session_token, s.expires_at
    FROM sessions s
    JOIN users u ON s.user_id = u.id
    WHERE s.session_token = ${sessionToken}
      AND s.expires_at > NOW()
  `

  if (result.length === 0) {
    await deleteSession()
    return null
  }

  const row = result[0]
  return {
    user: {
      id: row.id,
      email: row.email,
      name: row.name,
      avatar_url: row.avatar_url,
      role: row.role as UserRole,
      created_at: row.created_at,
    },
    session: {
      id: row.session_id,
      user_id: row.id,
      session_token: row.session_token,
      expires_at: row.expires_at,
    },
  }
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get('session_token')?.value

  if (sessionToken) {
    await sql`DELETE FROM sessions WHERE session_token = ${sessionToken}`
    cookieStore.delete('session_token')
  }
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession()
  return session?.user ?? null
}

export async function requireAuth(): Promise<User> {
  const session = await getSession()
  if (!session) {
    redirect('/login')
  }
  return session.user
}

export async function requireRole(allowedRoles: UserRole[]): Promise<User> {
  const user = await requireAuth()
  if (!allowedRoles.includes(user.role)) {
    redirect('/dashboard')
  }
  return user
}

export function canManageTeams(role: UserRole): boolean {
  return role === 'super_admin'
}

export function canManageUsers(role: UserRole): boolean {
  return role === 'super_admin' || role === 'admin'
}

export function canManageSettings(role: UserRole): boolean {
  return role === 'super_admin'
}

export function canAssignTickets(role: UserRole): boolean {
  return role === 'super_admin' || role === 'admin'
}
