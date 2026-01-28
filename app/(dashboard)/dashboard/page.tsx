import { getCurrentUser } from "@/lib/auth"
import { sql } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Ticket, Users, Clock, CheckCircle2 } from "lucide-react"
import { RecentTickets } from "@/components/dashboard/recent-tickets"

async function getStats(userId: string, role: string) {
  const isAdmin = role === "super_admin" || role === "admin"
  
  const [openTickets] = await sql`
    SELECT COUNT(*) as count FROM tickets 
    WHERE status != 'closed' 
    ${isAdmin ? sql`` : sql`AND (created_by = ${userId} OR assigned_to = ${userId})`}
  `
  
  const [resolvedToday] = await sql`
    SELECT COUNT(*) as count FROM tickets 
    WHERE status = 'closed' 
    AND DATE(updated_at) = CURRENT_DATE
    ${isAdmin ? sql`` : sql`AND (created_by = ${userId} OR assigned_to = ${userId})`}
  `
  
  const [pendingTickets] = await sql`
    SELECT COUNT(*) as count FROM tickets 
    WHERE status = 'in_progress'
    ${isAdmin ? sql`` : sql`AND assigned_to = ${userId}`}
  `
  
  const [teamMembers] = await sql`
    SELECT COUNT(DISTINCT tm.user_id) as count 
    FROM team_members tm
    ${isAdmin ? sql`` : sql`
      WHERE tm.team_id IN (
        SELECT team_id FROM team_members WHERE user_id = ${userId}
      )
    `}
  `

  return {
    openTickets: Number(openTickets?.count || 0),
    resolvedToday: Number(resolvedToday?.count || 0),
    pendingTickets: Number(pendingTickets?.count || 0),
    teamMembers: Number(teamMembers?.count || 0),
  }
}

async function getRecentTickets(userId: string, role: string) {
  const isAdmin = role === "super_admin" || role === "admin"
  
  const tickets = await sql`
    SELECT 
      t.id, t.title, t.status, t.priority, t.created_at,
      u.name as creator_name,
      a.name as assignee_name
    FROM tickets t
    LEFT JOIN users u ON t.created_by = u.id
    LEFT JOIN users a ON t.assigned_to = a.id
    WHERE 1=1
    ${isAdmin ? sql`` : sql`AND (t.created_by = ${userId} OR t.assigned_to = ${userId})`}
    ORDER BY t.created_at DESC
    LIMIT 5
  `
  
  return tickets
}

export default async function DashboardPage() {
  const user = await getCurrentUser()
  if (!user) return null

  const stats = await getStats(user.id, user.role)
  const recentTickets = await getRecentTickets(user.id, user.role)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Welcome back, {user.name.split(" ")[0]}
        </h2>
        <p className="text-muted-foreground">
          Here&apos;s what&apos;s happening with your tickets today.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
            <Ticket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.openTickets}</div>
            <p className="text-xs text-muted-foreground">
              Active tickets requiring attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingTickets}</div>
            <p className="text-xs text-muted-foreground">
              Tickets being worked on
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved Today</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.resolvedToday}</div>
            <p className="text-xs text-muted-foreground">
              Tickets closed today
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.teamMembers}</div>
            <p className="text-xs text-muted-foreground">
              Active team members
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Tickets</CardTitle>
          <CardDescription>
            Your most recent ticket activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RecentTickets tickets={recentTickets} />
        </CardContent>
      </Card>
    </div>
  )
}
