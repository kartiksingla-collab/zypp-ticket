"use server"

import { revalidatePath } from "next/cache"
import { getCurrentUser } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function createTeam(formData: FormData) {
  const user = await getCurrentUser()
  if (!user || (user.role !== "super_admin" && user.role !== "admin")) {
    return { error: "Not authorized" }
  }

  const name = formData.get("name") as string
  const description = formData.get("description") as string

  if (!name) {
    return { error: "Team name is required" }
  }

  try {
    const [team] = await sql`
      INSERT INTO teams (name, description)
      VALUES (${name}, ${description || null})
      RETURNING id
    `

    revalidatePath("/dashboard/teams", "max")
    revalidatePath("/dashboard/team", "max")

    return { id: team.id }
  } catch (error) {
    console.error("Failed to create team:", error)
    return { error: "Failed to create team" }
  }
}

export async function deleteTeam(teamId: string) {
  const user = await getCurrentUser()
  if (!user || (user.role !== "super_admin" && user.role !== "admin")) {
    return { error: "Not authorized" }
  }

  try {
    await sql`DELETE FROM team_members WHERE team_id = ${teamId}`
    await sql`UPDATE tickets SET team_id = NULL WHERE team_id = ${teamId}`
    await sql`DELETE FROM teams WHERE id = ${teamId}`

    revalidatePath("/dashboard/teams", "max")
    revalidatePath("/dashboard/team", "max")

    return { success: true }
  } catch (error) {
    console.error("Failed to delete team:", error)
    return { error: "Failed to delete team" }
  }
}

export async function addTeamMember(teamId: string, userId: string, role: string = "member") {
  const user = await getCurrentUser()
  if (!user || (user.role !== "super_admin" && user.role !== "admin")) {
    return { error: "Not authorized" }
  }

  try {
    await sql`
      INSERT INTO team_members (team_id, user_id, role)
      VALUES (${teamId}, ${userId}, ${role})
      ON CONFLICT (team_id, user_id) DO UPDATE SET role = ${role}
    `

    revalidatePath("/dashboard/teams", "max")
    revalidatePath("/dashboard/team", "max")

    return { success: true }
  } catch (error) {
    console.error("Failed to add team member:", error)
    return { error: "Failed to add team member" }
  }
}

export async function removeTeamMember(teamId: string, userId: string) {
  const user = await getCurrentUser()
  if (!user || (user.role !== "super_admin" && user.role !== "admin")) {
    return { error: "Not authorized" }
  }

  try {
    await sql`
      DELETE FROM team_members 
      WHERE team_id = ${teamId} AND user_id = ${userId}
    `

    revalidatePath("/dashboard/teams", "max")
    revalidatePath("/dashboard/team", "max")

    return { success: true }
  } catch (error) {
    console.error("Failed to remove team member:", error)
    return { error: "Failed to remove team member" }
  }
}

export async function updateTeamMemberRole(teamId: string, userId: string, role: string) {
  const user = await getCurrentUser()
  if (!user || (user.role !== "super_admin" && user.role !== "admin")) {
    return { error: "Not authorized" }
  }

  try {
    await sql`
      UPDATE team_members 
      SET role = ${role}
      WHERE team_id = ${teamId} AND user_id = ${userId}
    `

    revalidatePath("/dashboard/teams", "max")
    revalidatePath("/dashboard/team", "max")

    return { success: true }
  } catch (error) {
    console.error("Failed to update team member role:", error)
    return { error: "Failed to update role" }
  }
}
