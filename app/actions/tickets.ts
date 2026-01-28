"use server"

import { revalidatePath } from "next/cache"
import { getCurrentUser } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function createTicket(formData: FormData) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: "Not authenticated" }
  }

  const title = formData.get("title") as string
  const description = formData.get("description") as string
  const priority = formData.get("priority") as string
  const category_id = formData.get("category_id") as string
  const team_id = formData.get("team_id") as string
  const assigned_to = formData.get("assigned_to") as string
  const due_date = formData.get("due_date") as string

  if (!title) {
    return { error: "Title is required" }
  }

  try {
    const [ticket] = await sql`
      INSERT INTO tickets (
        title, description, priority, status, 
        category_id, team_id, assigned_to, due_date, created_by
      ) VALUES (
        ${title},
        ${description || null},
        ${priority || "medium"},
        'open',
        ${category_id || null},
        ${team_id || null},
        ${assigned_to || null},
        ${due_date || null},
        ${user.id}
      )
      RETURNING id
    `

    revalidatePath("/dashboard/tickets", "max")

    return { id: ticket.id }
  } catch (error) {
    console.error("Failed to create ticket:", error)
    return { error: "Failed to create ticket" }
  }
}

export async function updateTicket(ticketId: string, formData: FormData) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: "Not authenticated" }
  }

  const title = formData.get("title") as string
  const description = formData.get("description") as string
  const priority = formData.get("priority") as string
  const status = formData.get("status") as string
  const category_id = formData.get("category_id") as string
  const team_id = formData.get("team_id") as string
  const assigned_to = formData.get("assigned_to") as string
  const due_date = formData.get("due_date") as string

  if (!title) {
    return { error: "Title is required" }
  }

  try {
    await sql`
      UPDATE tickets SET
        title = ${title},
        description = ${description || null},
        priority = ${priority || "medium"},
        status = ${status || "open"},
        category_id = ${category_id || null},
        team_id = ${team_id || null},
        assigned_to = ${assigned_to || null},
        due_date = ${due_date || null},
        updated_at = NOW()
      WHERE id = ${ticketId}
    `

    revalidatePath(`/dashboard/tickets/${ticketId}`, "max")
    revalidatePath("/dashboard/tickets", "max")

    return { success: true }
  } catch (error) {
    console.error("Failed to update ticket:", error)
    return { error: "Failed to update ticket" }
  }
}

export async function updateTicketStatus(ticketId: string, status: string) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: "Not authenticated" }
  }

  try {
    await sql`
      UPDATE tickets SET
        status = ${status},
        updated_at = NOW()
      WHERE id = ${ticketId}
    `

    revalidatePath(`/dashboard/tickets/${ticketId}`, "max")
    revalidatePath("/dashboard/tickets", "max")
    revalidatePath("/dashboard", "max")

    return { success: true }
  } catch (error) {
    console.error("Failed to update ticket status:", error)
    return { error: "Failed to update status" }
  }
}

export async function addComment(ticketId: string, content: string) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: "Not authenticated" }
  }

  if (!content.trim()) {
    return { error: "Comment cannot be empty" }
  }

  try {
    const [comment] = await sql`
      INSERT INTO ticket_comments (ticket_id, user_id, content)
      VALUES (${ticketId}, ${user.id}, ${content})
      RETURNING id, created_at
    `

    await sql`
      UPDATE tickets SET updated_at = NOW() WHERE id = ${ticketId}
    `

    revalidatePath(`/dashboard/tickets/${ticketId}`, "max")

    return { id: comment.id, created_at: comment.created_at }
  } catch (error) {
    console.error("Failed to add comment:", error)
    return { error: "Failed to add comment" }
  }
}

export async function deleteTicket(ticketId: string) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: "Not authenticated" }
  }

  // Only admins or the creator can delete
  if (user.role === "employee") {
    const [ticket] = await sql`
      SELECT created_by FROM tickets WHERE id = ${ticketId}
    `
    if (ticket?.created_by !== user.id) {
      return { error: "You don't have permission to delete this ticket" }
    }
  }

  try {
    await sql`DELETE FROM ticket_comments WHERE ticket_id = ${ticketId}`
    await sql`DELETE FROM ticket_attachments WHERE ticket_id = ${ticketId}`
    await sql`DELETE FROM tickets WHERE id = ${ticketId}`

    revalidatePath("/dashboard/tickets", "max")
    revalidatePath("/dashboard", "max")

    return { success: true }
  } catch (error) {
    console.error("Failed to delete ticket:", error)
    return { error: "Failed to delete ticket" }
  }
}
