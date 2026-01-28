"use server"

import { revalidatePath } from "next/cache"
import { getCurrentUser } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function updateUserRole(userId: string, role: string) {
  const currentUser = await getCurrentUser()
  if (!currentUser || currentUser.role !== "super_admin") {
    return { error: "Not authorized" }
  }

  if (currentUser.id === userId) {
    return { error: "Cannot change your own role" }
  }

  const validRoles = ["employee", "admin", "super_admin"]
  if (!validRoles.includes(role)) {
    return { error: "Invalid role" }
  }

  try {
    await sql`
      UPDATE users 
      SET role = ${role}
      WHERE id = ${userId}
    `

    revalidatePath("/dashboard/users", "max")

    return { success: true }
  } catch (error) {
    console.error("Failed to update user role:", error)
    return { error: "Failed to update role" }
  }
}
