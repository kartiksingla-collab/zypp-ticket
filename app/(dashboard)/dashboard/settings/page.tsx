import { getCurrentUser } from "@/lib/auth"
import { redirect } from "next/navigation"
import { sql } from "@/lib/db"
import { SettingsForm } from "@/components/settings/settings-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

async function getSettings() {
  const settings = await sql`SELECT setting_key, setting_value FROM system_settings`
  const settingsMap: Record<string, string> = {}
  for (const s of settings) {
    settingsMap[s.setting_key] = s.setting_value
  }
  return settingsMap
}

export default async function SettingsPage() {
  const user = await getCurrentUser()
  if (!user) return null

  if (user.role !== "super_admin") {
    redirect("/dashboard")
  }

  const settings = await getSettings()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Settings</h2>
        <p className="text-muted-foreground">
          Manage system-wide settings and configurations
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
            <CardDescription>
              Configure general application settings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SettingsForm settings={settings} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Information</CardTitle>
            <CardDescription>
              Technical details about your instance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Database</dt>
                <dd className="font-medium">PostgreSQL (Neon)</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Authentication</dt>
                <dd className="font-medium">Google OAuth</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Admin Email</dt>
                <dd className="font-medium">{user.email}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
