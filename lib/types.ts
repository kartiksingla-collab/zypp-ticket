export type UserRole = "super_admin" | "admin" | "employee"

export interface User {
  id: string
  email: string
  name: string
  avatar_url: string | null
  role: UserRole
  team_id: string | null
  created_at: string
  updated_at: string
}

export interface Team {
  id: string
  name: string
  description: string | null
  created_at: string
  updated_at: string
}

export interface TeamMember {
  id: string
  team_id: string
  user_id: string
  joined_at: string
  user?: User
  team?: Team
}

export interface Category {
  id: string
  name: string
  color: string
  description: string | null
  created_at: string
}

export type TicketStatus = "open" | "in_progress" | "resolved" | "closed"
export type TicketPriority = "low" | "medium" | "high" | "urgent"

export interface Ticket {
  id: string
  title: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  category_id: string | null
  created_by: string
  assigned_to: string | null
  team_id: string | null
  due_date: string | null
  created_at: string
  updated_at: string
  creator?: User
  assignee?: User
  category?: Category
  team?: Team
}

export interface TicketComment {
  id: string
  ticket_id: string
  user_id: string
  content: string
  created_at: string
  updated_at: string
  user?: User
}

export interface TicketAttachment {
  id: string
  ticket_id: string
  file_name: string
  file_url: string
  file_type: string
  file_size: number
  uploaded_by: string
  uploaded_at: string
  uploader?: User
}

export interface SystemSettings {
  id: string
  setting_key: string
  setting_value: string
  updated_at: string
  updated_by: string | null
}
