import { getCurrentUser } from "@/lib/auth"
import { redirect } from "next/navigation"
import { sql } from "@/lib/db"
import { CategoryList } from "@/components/categories/category-list"
import { CreateCategoryDialog } from "@/components/categories/create-category-dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

async function getCategories() {
  return sql`
    SELECT 
      c.id, c.name, c.description, c.color, c.created_at,
      (SELECT COUNT(*) FROM tickets WHERE category_id = c.id) as ticket_count
    FROM categories c
    ORDER BY c.name
  `
}

export default async function CategoriesPage() {
  const user = await getCurrentUser()
  if (!user) return null

  if (user.role !== "super_admin" && user.role !== "admin") {
    redirect("/dashboard")
  }

  const categories = await getCategories()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Categories</h2>
          <p className="text-muted-foreground">
            Manage ticket categories
          </p>
        </div>
        <CreateCategoryDialog>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Category
          </Button>
        </CreateCategoryDialog>
      </div>

      <CategoryList categories={categories} />
    </div>
  )
}
