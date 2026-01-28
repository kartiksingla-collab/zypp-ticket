"use client"

import React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { updateSettings } from "@/app/actions/settings"
import { Loader2 } from "lucide-react"

interface SettingsFormProps {
  settings: Record<string, string>
}

export function SettingsForm({ settings }: SettingsFormProps) {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [appName, setAppName] = useState(settings.app_name || "TicketFlow")
  const [allowRegistration, setAllowRegistration] = useState(
    settings.allow_registration !== "false"
  )
  const [defaultRole, setDefaultRole] = useState(settings.default_role || "employee")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setSuccess(false)
    setError(null)

    try {
      const result = await updateSettings({
        app_name: appName,
        allow_registration: allowRegistration ? "true" : "false",
        default_role: defaultRole,
      })

      if (result.error) {
        setError(result.error)
      } else {
        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
      }
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg bg-green-100 dark:bg-green-900 p-3 text-sm text-green-800 dark:text-green-200">
          Settings saved successfully!
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="app_name">Application Name</Label>
        <Input
          id="app_name"
          value={appName}
          onChange={(e) => setAppName(e.target.value)}
          placeholder="TicketFlow"
        />
        <p className="text-xs text-muted-foreground">
          This name appears in the header and browser tab
        </p>
      </div>

      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="allow_registration">Allow New Registrations</Label>
          <p className="text-xs text-muted-foreground">
            When enabled, new users can sign in with Google
          </p>
        </div>
        <Switch
          id="allow_registration"
          checked={allowRegistration}
          onCheckedChange={setAllowRegistration}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="default_role">Default Role for New Users</Label>
        <select
          id="default_role"
          value={defaultRole}
          onChange={(e) => setDefaultRole(e.target.value)}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <option value="employee">Employee</option>
          <option value="admin">Admin</option>
        </select>
        <p className="text-xs text-muted-foreground">
          Role assigned to users when they first sign up
        </p>
      </div>

      <Button type="submit" disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save Settings
      </Button>
    </form>
  )
}
