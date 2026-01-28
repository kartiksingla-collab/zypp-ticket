import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { LoginForm } from '@/components/auth/login-form'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const session = await getSession()
  if (session) {
    redirect('/dashboard')
  }

  const { error } = await searchParams

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <LoginForm error={error} />
    </div>
  )
}
