import { getCurrentUser } from "@/lib/auth"
import { redirect } from "next/navigation"
import { sql } from "@/lib/db"
import { UserList } from "@/components/users/user-list"

async function getUsers() {
  return sql`
    SELECT 
      id, name, email, avatar_url, role, created_at,
      google_id IS NOT NULL as has_google
    FROM users 
    ORDER BY 
      CASE role 
        WHEN 'super_admin' THEN 1 
        WHEN 'admin' THEN 2 
        ELSE 3 
      END,
      name
  `
}

export default async function UsersPage() {
  const user = await getCurrentUser()
  if (!user) return null

  if (user.role !== "super_admin") {
    redirect("/dashboard")
  }

  const users = await getUsers()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">User Management</h2>
        <p className="text-muted-foreground">
          Manage user roles and permissions
        </p>
      </div>

      <UserList users={users} currentUserId={user.id} />
    </div>
  )
}
