"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Ticket,
  Users,
  Building2,
  Settings,
  Shield,
  Tags,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { User } from "@/lib/auth"

interface MobileSidebarProps {
  user: User
  onNavigate: () => void
}

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["super_admin", "admin", "employee"] },
  { name: "Tickets", href: "/dashboard/tickets", icon: Ticket, roles: ["super_admin", "admin", "employee"] },
  { name: "My Team", href: "/dashboard/team", icon: Users, roles: ["super_admin", "admin", "employee"] },
  { name: "All Teams", href: "/dashboard/teams", icon: Building2, roles: ["super_admin", "admin"] },
  { name: "Categories", href: "/dashboard/categories", icon: Tags, roles: ["super_admin", "admin"] },
  { name: "User Management", href: "/dashboard/users", icon: Shield, roles: ["super_admin"] },
  { name: "Settings", href: "/dashboard/settings", icon: Settings, roles: ["super_admin"] },
]

export function MobileSidebar({ user, onNavigate }: MobileSidebarProps) {
  const pathname = usePathname()

  const filteredNav = navigation.filter((item) => item.roles.includes(user.role))

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex h-16 items-center gap-2 border-b border-border px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <Ticket className="h-4 w-4 text-primary-foreground" />
        </div>
        <span className="text-lg font-semibold text-foreground">TicketFlow</span>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {filteredNav.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="rounded-lg bg-muted p-3">
          <p className="text-xs font-medium text-muted-foreground">Logged in as</p>
          <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
          <p className="text-xs capitalize text-muted-foreground">
            {user.role.replace("_", " ")}
          </p>
        </div>
      </div>
    </div>
  )
}
