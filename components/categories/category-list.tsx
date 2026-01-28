"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
import { deleteCategory } from "@/app/actions/categories"
import { Tags, Trash2, Loader2 } from "lucide-react"

interface Category {
  id: string
  name: string
  description: string | null
  color: string
  created_at: string
  ticket_count: number
}

interface CategoryListProps {
  categories: Category[]
}

export function CategoryList({ categories }: CategoryListProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null)

  async function handleDelete(id: string) {
    setLoadingId(id)
    try {
      await deleteCategory(id)
    } finally {
      setLoadingId(null)
    }
  }

  if (categories.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center py-12">
        <Tags className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-lg font-medium text-foreground">No categories yet</p>
        <p className="text-sm text-muted-foreground">
          Create your first category to organize tickets
        </p>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <Card key={category.id}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                <CardTitle className="text-lg">{category.name}</CardTitle>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-destructive"
                    disabled={loadingId === category.id}
                  >
                    {loadingId === category.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Category</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete &quot;{category.name}&quot;? 
                      {Number(category.ticket_count) > 0 && (
                        <span className="block mt-2">
                          This category has {category.ticket_count} ticket(s) that will be uncategorized.
                        </span>
                      )}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleDelete(category.id)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardHeader>
          <CardContent>
            {category.description && (
              <p className="text-sm text-muted-foreground mb-3">
                {category.description}
              </p>
            )}
            <Badge variant="secondary">
              {category.ticket_count} ticket{Number(category.ticket_count) !== 1 ? "s" : ""}
            </Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
