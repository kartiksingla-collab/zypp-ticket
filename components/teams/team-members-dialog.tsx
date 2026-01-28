"use client"

import React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { addTeamMember, removeTeamMember, updateTeamMemberRole } from "@/app/actions/teams"
import { Loader2, UserPlus, X } from "lucide-react"

interface Team {
  id: string
  name: string
}

interface User {
  id: string
  name: string
  email: string
  avatar_url: string | null
  role: string
}

interface TeamMembersDialogProps {
  team: Team
  users: User[]
  children: React.ReactNode
}

interface TeamMember extends User {
  team_role: string
}

export function TeamMembersDialog({ team, users, children }: TeamMembersDialogProps) {
  const [open, setOpen] = useState(false)
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<string>("")
  const [selectedRole, setSelectedRole] = useState<string>("member")

  useEffect(() => {
    if (open) {
      fetchMembers()
    }
  }, [open])

  async function fetchMembers() {
    setLoading(true)
    try {
      const response = await fetch(`/api/teams/${team.id}/members`)
      const data = await response.json()
      setMembers(data.members || [])
    } catch (error) {
      console.error("Failed to fetch members:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleAddMember() {
    if (!selectedUser) return
    setActionLoading("add")
    
    try {
      const result = await addTeamMember(team.id, selectedUser, selectedRole)
      if (!result.error) {
        await fetchMembers()
        setSelectedUser("")
        setSelectedRole("member")
      }
    } finally {
      setActionLoading(null)
    }
  }

  async function handleRemoveMember(userId: string) {
    setActionLoading(userId)
    
    try {
      const result = await removeTeamMember(team.id, userId)
      if (!result.error) {
        await fetchMembers()
      }
    } finally {
      setActionLoading(null)
    }
  }

  async function handleRoleChange(userId: string, role: string) {
    setActionLoading(userId)
    
    try {
      await updateTeamMemberRole(team.id, userId, role)
      await fetchMembers()
    } finally {
      setActionLoading(null)
    }
  }

  const nonMembers = users.filter(
    (u) => !members.some((m) => m.id === u.id)
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Manage Team Members</DialogTitle>
          <DialogDescription>
            Add or remove members from {team.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {nonMembers.length > 0 && (
            <div className="flex gap-2">
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select user to add" />
                </SelectTrigger>
                <SelectContent>
                  {nonMembers.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name} ({user.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">Member</SelectItem>
                  <SelectItem value="lead">Lead</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                onClick={handleAddMember} 
                disabled={!selectedUser || actionLoading === "add"}
                size="icon"
              >
                {actionLoading === "add" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
              </Button>
            </div>
          )}

          <div className="space-y-2">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : members.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No members in this team yet
              </p>
            ) : (
              members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between rounded-lg border border-border p-3"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={member.avatar_url || undefined} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                        {member.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select
                      value={member.team_role}
                      onValueChange={(role) => handleRoleChange(member.id, role)}
                      disabled={actionLoading === member.id}
                    >
                      <SelectTrigger className="w-[100px] h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="member">Member</SelectItem>
                        <SelectItem value="lead">Lead</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => handleRemoveMember(member.id)}
                      disabled={actionLoading === member.id}
                    >
                      {actionLoading === member.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <X className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
