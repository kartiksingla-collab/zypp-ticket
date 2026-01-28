"use server"

import { revalidatePath } from "next/cache"
import { getCurrentUser } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function createCategory(formData: FormData) {
  const user = await getCurrentUser()
  if (!user || (user.role !== "super_admin" && user.role !== "admin")) {
    return { error: "Not authorized" }
  }

  const name = formData.get("name") as string
  const description = formData.get("description") as string
  const color = formData.get("color") as string

  if (!name) {
    return { error: "Category name is required" }
  }

  try {
    const [category] = await sql`
      INSERT INTO categories (name, description, color)
      VALUES (${name}, ${description || null}, ${color || "#3b82f6"})
      RETURNING id
    `

    revalidatePath("/dashboard/categories", "max")
    revalidatePath("/dashboard/tickets", "max")

    return { id: category.id }
  } catch (error) {
    console.error("Failed to create category:", error)
    return { error: "Failed to create category" }
  }
}

export async function deleteCategory(categoryId: string) {
  const user = await getCurrentUser()
  if (!user || (user.role !== "super_admin" && user.role !== "admin")) {
    return { error: "Not authorized" }
  }

  try {
    await sql`UPDATE tickets SET category_id = NULL WHERE category_id = ${categoryId}`
    await sql`DELETE FROM categories WHERE id = ${categoryId}`

    revalidatePath("/dashboard/categories", "max")
    revalidatePath("/dashboard/tickets", "max")

    return { success: true }
  } catch (error) {
    console.error("Failed to delete category:", error)
    return { error: "Failed to delete category" }
  }
}
