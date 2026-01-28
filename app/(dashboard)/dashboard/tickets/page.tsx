import { getCurrentUser } from "@/lib/auth"
import { sql } from "@/lib/db"
import { TicketList } from "@/components/tickets/ticket-list"
import { TicketFilters } from "@/components/tickets/ticket-filters"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"

interface PageProps {
  searchParams: Promise<{
    status?: string
    priority?: string
    category?: string
    search?: string
  }>
}

async function getTickets(userId: string, role: string, filters: {
  status?: string
  priority?: string
  category?: string
  search?: string
}) {
  const isAdmin = role === "super_admin" || role === "admin"
  
  const tickets = await sql`
    SELECT 
      t.id, t.title, t.description, t.status, t.priority, 
      t.due_date, t.created_at, t.updated_at,
      u.name as creator_name, u.avatar_url as creator_avatar,
      a.name as assignee_name, a.avatar_url as assignee_avatar,
      c.name as category_name, c.color as category_color,
      tm.name as team_name
    FROM tickets t
    LEFT JOIN users u ON t.created_by = u.id
    LEFT JOIN users a ON t.assigned_to = a.id
    LEFT JOIN categories c ON t.category_id = c.id
    LEFT JOIN teams tm ON t.team_id = tm.id
    WHERE 1=1
    ${isAdmin ? sql`` : sql`AND (t.created_by = ${userId} OR t.assigned_to = ${userId})`}
    ${filters.status ? sql`AND t.status = ${filters.status}` : sql``}
    ${filters.priority ? sql`AND t.priority = ${filters.priority}` : sql``}
    ${filters.category ? sql`AND t.category_id = ${filters.category}` : sql``}
    ${filters.search ? sql`AND (t.title ILIKE ${'%' + filters.search + '%'} OR t.description ILIKE ${'%' + filters.search + '%'})` : sql``}
    ORDER BY 
      CASE t.priority 
        WHEN 'urgent' THEN 1 
        WHEN 'high' THEN 2 
        WHEN 'medium' THEN 3 
        ELSE 4 
      END,
      t.created_at DESC
  `
  
  return tickets
}

async function getCategories() {
  return sql`SELECT id, name, color FROM categories ORDER BY name`
}

export default async function TicketsPage({ searchParams }: PageProps) {
  const user = await getCurrentUser()
  if (!user) return null

  const params = await searchParams
  const [tickets, categories] = await Promise.all([
    getTickets(user.id, user.role, params),
    getCategories(),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Tickets</h2>
          <p className="text-muted-foreground">
            Manage and track all your support tickets
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/tickets/new">
            <Plus className="mr-2 h-4 w-4" />
            New Ticket
          </Link>
        </Button>
      </div>

      <TicketFilters categories={categories} />
      
      <TicketList tickets={tickets} />
    </div>
  )
}
