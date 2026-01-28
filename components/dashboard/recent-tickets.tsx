"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"

interface Ticket {
  id: string
  title: string
  status: string
  priority: string
  created_at: string
  creator_name: string | null
  assignee_name: string | null
}

interface RecentTicketsProps {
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

export function RecentTickets({ tickets }: RecentTicketsProps) {
  if (tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <p className="text-sm text-muted-foreground">No tickets yet</p>
        <Link
          href="/dashboard/tickets/new"
          className="mt-2 text-sm font-medium text-primary hover:underline"
        >
          Create your first ticket
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {tickets.map((ticket) => (
        <Link
          key={ticket.id}
          href={`/dashboard/tickets/${ticket.id}`}
          className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-accent"
        >
          <div className="space-y-1">
            <p className="font-medium text-foreground">{ticket.title}</p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>By {ticket.creator_name || "Unknown"}</span>
              {ticket.assignee_name && (
                <>
                  <span>•</span>
                  <span>Assigned to {ticket.assignee_name}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={priorityColors[ticket.priority] || priorityColors.medium}>
              {ticket.priority}
            </Badge>
            <Badge className={statusColors[ticket.status] || statusColors.open}>
              {ticket.status.replace("_", " ")}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(ticket.created_at), { addSuffix: true })}
            </span>
          </div>
        </Link>
      ))}
    </div>
  )
}
