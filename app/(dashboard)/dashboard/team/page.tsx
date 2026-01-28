import { getCurrentUser } from "@/lib/auth"
import { sql } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Users } from "lucide-react"

async function getMyTeams(userId: string) {
  return sql`
    SELECT 
      t.id, t.name, t.description,
      tm.role as member_role,
      (SELECT COUNT(*) FROM team_members WHERE team_id = t.id) as member_count
    FROM teams t
    JOIN team_members tm ON t.id = tm.team_id
    WHERE tm.user_id = ${userId}
    ORDER BY t.name
  `
}

async function getTeamMembers(teamIds: string[]) {
  if (teamIds.length === 0) return []
  
  return sql`
    SELECT 
      tm.team_id,
      u.id, u.name, u.email, u.avatar_url, u.role as user_role,
      tm.role as team_role
    FROM team_members tm
    JOIN users u ON tm.user_id = u.id
    WHERE tm.team_id = ANY(${teamIds})
    ORDER BY tm.role, u.name
  `
}

const roleColors: Record<string, string> = {
  super_admin: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  admin: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  employee: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  lead: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  member: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
}

export default async function MyTeamPage() {
  const user = await getCurrentUser()
  if (!user) return null

  const teams = await getMyTeams(user.id)
  const teamIds = teams.map((t) => t.id)
  const allMembers = await getTeamMembers(teamIds)

  if (teams.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">My Team</h2>
          <p className="text-muted-foreground">View and manage your team members</p>
        </div>

        <Card className="flex flex-col items-center justify-center py-12">
          <Users className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-lg font-medium text-foreground">No teams yet</p>
          <p className="text-sm text-muted-foreground">
            You haven&apos;t been added to any teams yet.
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">My Team</h2>
        <p className="text-muted-foreground">View and manage your team members</p>
      </div>

      <div className="grid gap-6">
        {teams.map((team) => {
          const members = allMembers.filter((m) => m.team_id === team.id)
          
          return (
            <Card key={team.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{team.name}</CardTitle>
                    {team.description && (
                      <CardDescription>{team.description}</CardDescription>
                    )}
                  </div>
                  <Badge className={roleColors[team.member_role] || roleColors.member}>
                    {team.member_role}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {team.member_count} member{Number(team.member_count) !== 1 ? "s" : ""}
                  </p>
                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {members.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center gap-3 rounded-lg border border-border p-3"
                      >
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={member.avatar_url || undefined} />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {member.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">
                            {member.name}
                            {member.id === user.id && (
                              <span className="ml-1 text-muted-foreground">(you)</span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {member.email}
                          </p>
                        </div>
                        <Badge variant="outline" className="capitalize text-xs">
                          {member.team_role}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
