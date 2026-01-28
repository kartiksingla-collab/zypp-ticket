"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import { Calendar, Clock } from "lucide-react"
import { formatDistanceToNow, format } from "date-fns"

interface Ticket {
  id: string
  title: string
  description: string | null
  status: string
  priority: string
  due_date: string | null
  created_at: string
  updated_at: string
  creator_name: string | null
  creator_avatar: string | null
  assignee_name: string | null
  assignee_avatar: string | null
  category_name: string | null
  category_color: string | null
  team_name: string | null
}

interface TicketListProps {
  tickets: Ticket[]
}

const statusColors: Record<string, string> = {
  open: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  in_progress: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  resolved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  closed: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
}

const priorityColors: Record<string, string> = {
  low: "bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-300",
  medium: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  high: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  urgent: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
}

export function TicketList({ tickets }: TicketListProps) {
  if (tickets.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center py-12">
        <p className="text-lg font-medium text-foreground">No tickets found</p>
        <p className="text-sm text-muted-foreground">
          Try adjusting your filters or create a new ticket
        </p>
        <Link
          href="/dashboard/tickets/new"
          className="mt-4 text-sm font-medium text-primary hover:underline"
        >
          Create a ticket
        </Link>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      {tickets.map((ticket) => (
        <Link key={ticket.id} href={`/dashboard/tickets/${ticket.id}`}>
          <Card className="p-4 transition-colors hover:bg-accent">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-foreground">{ticket.title}</h3>
                  {ticket.category_name && (
                    <Badge
                      variant="outline"
                      className="border-0"
                      style={{ backgroundColor: `${ticket.category_color}20`, color: ticket.category_color || undefined }}
                    >
                      {ticket.category_name}
                    </Badge>
                  )}
                </div>
                
                {ticket.description && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {ticket.description}
                  </p>
                )}

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDistanceToNow(new Date(ticket.created_at), { addSuffix: true })}
                  </span>
                  {ticket.due_date && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Due {format(new Date(ticket.due_date), "MMM d")}
                    </span>
                  )}
                  {ticket.team_name && (
                    <span>Team: {ticket.team_name}</span>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-2">
                  <Badge className={priorityColors[ticket.priority] || priorityColors.medium}>
                    {ticket.priority}
                  </Badge>
                  <Badge className={statusColors[ticket.status] || statusColors.open}>
                    {ticket.status.replace("_", " ")}
                  </Badge>
                </div>

                <div className="flex items-center gap-2">
                  {ticket.assignee_name ? (
                    <div className="flex items-center gap-1">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={ticket.assignee_avatar || undefined} />
                        <AvatarFallback className="text-xs">
                          {ticket.assignee_name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-muted-foreground">
                        {ticket.assignee_name.split(" ")[0]}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">Unassigned</span>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  )
}
