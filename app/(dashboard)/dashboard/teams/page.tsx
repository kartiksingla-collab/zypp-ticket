import { getCurrentUser } from "@/lib/auth"
import { redirect } from "next/navigation"
import { sql } from "@/lib/db"
import { TeamList } from "@/components/teams/team-list"
import { CreateTeamDialog } from "@/components/teams/create-team-dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

async function getTeams() {
  return sql`
    SELECT 
      t.id, t.name, t.description, t.created_at,
      (SELECT COUNT(*) FROM team_members WHERE team_id = t.id) as member_count
    FROM teams t
    ORDER BY t.name
  `
}

async function getAllUsers() {
  return sql`
    SELECT id, name, email, avatar_url, role 
    FROM users 
    ORDER BY name
  `
}

export default async function TeamsPage() {
  const user = await getCurrentUser()
  if (!user) return null

  if (user.role !== "super_admin" && user.role !== "admin") {
    redirect("/dashboard")
  }

  const [teams, users] = await Promise.all([getTeams(), getAllUsers()])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">All Teams</h2>
          <p className="text-muted-foreground">
            Manage teams and their members
          </p>
        </div>
        <CreateTeamDialog users={users}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Team
          </Button>
        </CreateTeamDialog>
      </div>

      <TeamList teams={teams} users={users} />
    </div>
  )
}
