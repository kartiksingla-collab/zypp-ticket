"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { updateTicketStatus, deleteTicket } from "@/app/actions/tickets"
import { ArrowLeft, Edit, Trash2, Loader2 } from "lucide-react"
import { TicketEditForm } from "./ticket-edit-form"

interface Category {
  id: string
  name: string
  color: string
}

interface Team {
  id: string
  name: string
}

interface User {
  id: string
  name: string
  email: string
}

interface TicketActionsProps {
  ticket: {
    id: string
    title: string
    description: string | null
    status: string
    priority: string
    category_id: string | null
    team_id: string | null
    assigned_to: string | null
    due_date: string | null
  }
  canEdit: boolean
  categories: Category[]
  teams: Team[]
  users: User[]
}

export function TicketActions({ ticket, canEdit, categories, teams, users }: TicketActionsProps) {
  const router = useRouter()
  const [statusLoading, setStatusLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  async function handleStatusChange(status: string) {
    setStatusLoading(true)
    try {
      await updateTicketStatus(ticket.id, status)
    } finally {
      setStatusLoading(false)
    }
  }

  async function handleDelete() {
    setDeleteLoading(true)
    try {
      const result = await deleteTicket(ticket.id)
      if (!result.error) {
        router.push("/dashboard/tickets")
      }
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-between">
      <Button variant="ghost" asChild>
        <Link href="/dashboard/tickets">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Tickets
        </Link>
      </Button>

      {canEdit && (
        <div className="flex items-center gap-2">
          <Select
            value={ticket.status}
            onValueChange={handleStatusChange}
            disabled={statusLoading}
          >
            <SelectTrigger className="w-[160px]">
              {statusLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <SelectValue />
              )}
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>

          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="icon">
                <Edit className="h-4 w-4" />
                <span className="sr-only">Edit ticket</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Ticket</DialogTitle>
              </DialogHeader>
              <TicketEditForm
                ticket={ticket}
                categories={categories}
                teams={teams}
                users={users}
                onSuccess={() => setEditOpen(false)}
              />
            </DialogContent>
          </Dialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="icon" className="text-destructive bg-transparent">
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete ticket</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Ticket</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this ticket? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  disabled={deleteLoading}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleteLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>
  )
}
