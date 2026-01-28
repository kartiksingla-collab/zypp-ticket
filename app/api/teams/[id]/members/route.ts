import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const { id } = await params

  try {
    const members = await sql`
      SELECT 
        u.id, u.name, u.email, u.avatar_url, u.role,
        tm.role as team_role
      FROM team_members tm
      JOIN users u ON tm.user_id = u.id
      WHERE tm.team_id = ${id}
      ORDER BY tm.role, u.name
    `

    return NextResponse.json({ members })
  } catch (error) {
    console.error("Failed to fetch team members:", error)
    return NextResponse.json({ error: "Failed to fetch members" }, { status: 500 })
  }
}
