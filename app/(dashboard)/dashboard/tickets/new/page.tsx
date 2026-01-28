import { getCurrentUser } from "@/lib/auth"
import { sql } from "@/lib/db"
import { TicketForm } from "@/components/tickets/ticket-form"

async function getFormData(userId: string, role: string) {
  const isAdmin = role === "super_admin" || role === "admin"

  const [categories, teams, users] = await Promise.all([
    sql`SELECT id, name, color FROM categories ORDER BY name`,
    isAdmin
      ? sql`SELECT id, name FROM teams ORDER BY name`
      : sql`
          SELECT DISTINCT t.id, t.name 
          FROM teams t 
          JOIN team_members tm ON t.id = tm.team_id 
          WHERE tm.user_id = ${userId}
          ORDER BY t.name
        `,
    isAdmin
      ? sql`SELECT id, name, email FROM users WHERE role != 'super_admin' ORDER BY name`
      : sql`
          SELECT DISTINCT u.id, u.name, u.email 
          FROM users u 
          JOIN team_members tm ON u.id = tm.user_id 
          WHERE tm.team_id IN (
            SELECT team_id FROM team_members WHERE user_id = ${userId}
          )
          ORDER BY u.name
        `,
  ])

  return { categories, teams, users }
}

export default async function NewTicketPage() {
  const user = await getCurrentUser()
  if (!user) return null

  const { categories, teams, users } = await getFormData(user.id, user.role)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Create New Ticket
        </h2>
        <p className="text-muted-foreground">
          Fill in the details below to create a new support ticket
        </p>
      </div>

      <TicketForm 
        categories={categories} 
        teams={teams} 
        users={users}
      />
    </div>
  )
}
