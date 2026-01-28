"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, Settings, Trash2 } from "lucide-react"
import { TeamMembersDialog } from "./team-members-dialog"
import { DeleteTeamDialog } from "./delete-team-dialog"

interface Team {
  id: string
  name: string
  description: string | null
  created_at: string
  member_count: number
}

interface User {
  id: string
  name: string
  email: string
  avatar_url: string | null
  role: string
}

interface TeamListProps {
  teams: Team[]
  users: User[]
}

export function TeamList({ teams, users }: TeamListProps) {
  if (teams.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center py-12">
        <Users className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-lg font-medium text-foreground">No teams yet</p>
        <p className="text-sm text-muted-foreground">
          Create your first team to get started
        </p>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {teams.map((team) => (
        <Card key={team.id}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-lg">{team.name}</CardTitle>
                {team.description && (
                  <CardDescription className="mt-1 line-clamp-2">
                    {team.description}
                  </CardDescription>
                )}
              </div>
              <div className="flex items-center gap-1">
                <TeamMembersDialog team={team} users={users}>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Settings className="h-4 w-4" />
                    <span className="sr-only">Manage team</span>
                  </Button>
                </TeamMembersDialog>
                <DeleteTeamDialog teamId={team.id} teamName={team.name}>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete team</span>
                  </Button>
                </DeleteTeamDialog>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>
                {team.member_count} member{Number(team.member_count) !== 1 ? "s" : ""}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
