"use server"

import { revalidatePath } from "next/cache"
import { getCurrentUser } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function updateSettings(settings: Record<string, string>) {
  const user = await getCurrentUser()
  if (!user || user.role !== "super_admin") {
    return { error: "Not authorized" }
  }

  try {
    for (const [key, value] of Object.entries(settings)) {
      await sql`
        INSERT INTO system_settings (key, value)
        VALUES (${key}, ${value})
        ON CONFLICT (key) DO UPDATE SET value = ${value}, updated_at = NOW()
      `
    }

    revalidatePath("/dashboard/settings", "max")

    return { success: true }
  } catch (error) {
    console.error("Failed to update settings:", error)
    return { error: "Failed to update settings" }
  }
}

export async function getSetting(key: string): Promise<string | null> {
  try {
    const [result] = await sql`
      SELECT value FROM system_settings WHERE key = ${key}
    `
    return result?.value || null
  } catch {
    return null
  }
}
