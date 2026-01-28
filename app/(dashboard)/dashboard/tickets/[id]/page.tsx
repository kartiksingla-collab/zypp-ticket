import { notFound } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { sql } from "@/lib/db"
import { TicketDetail } from "@/components/tickets/ticket-detail"
import { TicketComments } from "@/components/tickets/ticket-comments"
import { TicketActions } from "@/components/tickets/ticket-actions"

interface PageProps {
  params: Promise<{ id: string }>
}

async function getTicket(id: string) {
  const [ticket] = await sql`
    SELECT 
      t.*,
      u.name as creator_name, u.email as creator_email, u.avatar_url as creator_avatar,
      a.name as assignee_name, a.email as assignee_email, a.avatar_url as assignee_avatar,
      c.name as category_name, c.color as category_color,
      tm.name as team_name
    FROM tickets t
    LEFT JOIN users u ON t.created_by = u.id
    LEFT JOIN users a ON t.assigned_to = a.id
    LEFT JOIN categories c ON t.category_id = c.id
    LEFT JOIN teams tm ON t.team_id = tm.id
    WHERE t.id = ${id}
  `

  return ticket || null
}

async function getComments(ticketId: string) {
  return sql`
    SELECT 
      c.id, c.content, c.created_at,
      u.id as user_id, u.name as user_name, u.avatar_url as user_avatar
    FROM ticket_comments c
    JOIN users u ON c.user_id = u.id
    WHERE c.ticket_id = ${ticketId}
    ORDER BY c.created_at ASC
  `
}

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
      ? sql`SELECT id, name, email FROM users ORDER BY name`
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

export default async function TicketPage({ params }: PageProps) {
  const { id } = await params
  const user = await getCurrentUser()
  if (!user) return null

  const ticket = await getTicket(id)
  if (!ticket) {
    notFound()
  }

  const [comments, formData] = await Promise.all([
    getComments(id),
    getFormData(user.id, user.role),
  ])

  const canEdit = user.role === "super_admin" || user.role === "admin" || 
                  ticket.created_by === user.id || ticket.assigned_to === user.id

  return (
    <div className="space-y-6">
      <TicketActions 
        ticket={ticket} 
        canEdit={canEdit} 
        categories={formData.categories}
        teams={formData.teams}
        users={formData.users}
      />
      
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <TicketDetail ticket={ticket} />
          <TicketComments ticketId={id} comments={comments} currentUser={user} />
        </div>
        
        <div className="space-y-6">
          <div className="rounded-lg border border-border bg-card p-4">
            <h3 className="font-semibold text-foreground mb-4">Details</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Status</dt>
                <dd className="font-medium capitalize">{ticket.status.replace("_", " ")}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Priority</dt>
                <dd className="font-medium capitalize">{ticket.priority}</dd>
              </div>
              {ticket.category_name && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Category</dt>
                  <dd className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: ticket.category_color }}
                    />
                    {ticket.category_name}
                  </dd>
                </div>
              )}
              {ticket.team_name && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Team</dt>
                  <dd className="font-medium">{ticket.team_name}</dd>
                </div>
              )}
              {ticket.due_date && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Due Date</dt>
                  <dd className="font-medium">
                    {new Date(ticket.due_date).toLocaleDateString()}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Created</dt>
                <dd className="font-medium">
                  {new Date(ticket.created_at).toLocaleDateString()}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-border bg-card p-4">
            <h3 className="font-semibold text-foreground mb-4">People</h3>
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-muted-foreground mb-1">Created by</dt>
                <dd className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">
                    {ticket.creator_name?.charAt(0) || "?"}
                  </div>
                  <span className="font-medium">{ticket.creator_name}</span>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground mb-1">Assigned to</dt>
                <dd className="flex items-center gap-2">
                  {ticket.assignee_name ? (
                    <>
                      <div className="h-6 w-6 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-xs">
                        {ticket.assignee_name.charAt(0)}
                      </div>
                      <span className="font-medium">{ticket.assignee_name}</span>
                    </>
                  ) : (
                    <span className="text-muted-foreground">Unassigned</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}
