"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Trash2, Edit, Plus, Palette } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface Category {
  id: string
  name: string
  color: string
  icon: string
  budget?: number
}

interface CategoryManagementProps {
  onCategoryChange?: () => void
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: "1", name: "Food", color: "#ef4444", icon: "🍽️" },
  { id: "2", name: "Transportation", color: "#3b82f6", icon: "🚗" },
  { id: "3", name: "Entertainment", color: "#8b5cf6", icon: "🎬" },
  { id: "4", name: "Shopping", color: "#f59e0b", icon: "🛍️" },
  { id: "5", name: "Bills", color: "#10b981", icon: "📄" },
  { id: "6", name: "Healthcare", color: "#06b6d4", icon: "🏥" },
  { id: "7", name: "Education", color: "#f97316", icon: "📚" },
  { id: "8", name: "Other", color: "#6b7280", icon: "📦" },
]

const COLOR_OPTIONS = [
  "#ef4444",
  "#3b82f6",
  "#8b5cf6",
  "#f59e0b",
  "#10b981",
  "#06b6d4",
  "#f97316",
  "#6b7280",
  "#ec4899",
  "#84cc16",
]

const ICON_OPTIONS = [
  "🍽️",
  "🚗",
  "🎬",
  "🛍️",
  "📄",
  "🏥",
  "📚",
  "📦",
  "💰",
  "🎯",
  "🏠",
  "⚡",
  "📱",
  "🎵",
  "🏋️",
  "✈️",
  "🎨",
  "🔧",
  "👕",
  "🎮",
]

export function CategoryManagement({ onCategoryChange }: CategoryManagementProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [newCategory, setNewCategory] = useState({
    name: "",
    color: COLOR_OPTIONS[0],
    icon: ICON_OPTIONS[0],
    budget: "",
  })

  useEffect(() => {
    const savedCategories = localStorage.getItem("categories")
    if (savedCategories) {
      setCategories(JSON.parse(savedCategories))
    } else {
      setCategories(DEFAULT_CATEGORIES)
      localStorage.setItem("categories", JSON.stringify(DEFAULT_CATEGORIES))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("categories", JSON.stringify(categories))
    onCategoryChange?.()
  }, [categories, onCategoryChange])

  const handleAddCategory = () => {
    if (!newCategory.name.trim()) {
      toast({
        title: "Error",
        description: "Category name is required",
        variant: "destructive",
      })
      return
    }

    const category: Category = {
      id: Date.now().toString(),
      name: newCategory.name.trim(),
      color: newCategory.color,
      icon: newCategory.icon,
      budget: newCategory.budget ? Number.parseFloat(newCategory.budget) : undefined,
    }

    setCategories((prev) => [...prev, category])
    setNewCategory({ name: "", color: COLOR_OPTIONS[0], icon: ICON_OPTIONS[0], budget: "" })
    setIsAddDialogOpen(false)

    toast({
      title: "Success",
      description: "Category added successfully",
    })
  }

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category)
    setNewCategory({
      name: category.name,
      color: category.color,
      icon: category.icon,
      budget: category.budget?.toString() || "",
    })
  }

  const handleUpdateCategory = () => {
    if (!editingCategory || !newCategory.name.trim()) return

    const updatedCategory: Category = {
      ...editingCategory,
      name: newCategory.name.trim(),
      color: newCategory.color,
      icon: newCategory.icon,
      budget: newCategory.budget ? Number.parseFloat(newCategory.budget) : undefined,
    }

    setCategories((prev) => prev.map((cat) => (cat.id === editingCategory.id ? updatedCategory : cat)))

    setEditingCategory(null)
    setNewCategory({ name: "", color: COLOR_OPTIONS[0], icon: ICON_OPTIONS[0], budget: "" })

    toast({
      title: "Success",
      description: "Category updated successfully",
    })
  }

  const handleDeleteCategory = (categoryId: string) => {
    setCategories((prev) => prev.filter((cat) => cat.id !== categoryId))
    toast({
      title: "Success",
      description: "Category deleted successfully",
    })
  }

  const resetToDefaults = () => {
    setCategories(DEFAULT_CATEGORIES)
    toast({
      title: "Success",
      description: "Categories reset to defaults",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Category Management</h2>
          <p className="text-muted-foreground">Organize and customize your expense categories</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={resetToDefaults}>
            Reset to Defaults
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Category</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Category Name</Label>
                  <Input
                    id="name"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter category name"
                  />
                </div>

                <div>
                  <Label>Icon</Label>
                  <Select
                    value={newCategory.icon}
                    onValueChange={(value) => setNewCategory((prev) => ({ ...prev, icon: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ICON_OPTIONS.map((icon) => (
                        <SelectItem key={icon} value={icon}>
                          <span className="text-lg">{icon}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Color</Label>
                  <div className="flex gap-2 mt-2">
                    {COLOR_OPTIONS.map((color) => (
                      <button
                        key={color}
                        className={`w-8 h-8 rounded-full border-2 ${
                          newCategory.color === color ? "border-foreground" : "border-transparent"
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => setNewCategory((prev) => ({ ...prev, color }))}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="budget">Monthly Budget (Optional)</Label>
                  <Input
                    id="budget"
                    type="number"
                    value={newCategory.budget}
                    onChange={(e) => setNewCategory((prev) => ({ ...prev, budget: e.target.value }))}
                    placeholder="Enter monthly budget"
                  />
                </div>

                <Button onClick={handleAddCategory} className="w-full">
                  Add Category
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category) => (
          <Card key={category.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{category.icon}</span>
                  <div>
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                    {category.budget && (
                      <p className="text-sm text-muted-foreground">Budget: ₹{category.budget}/month</p>
                    )}
                  </div>
                </div>
                <Badge style={{ backgroundColor: category.color, color: "white" }} className="border-0">
                  <Palette className="h-3 w-3" />
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleEditCategory(category)} className="flex-1">
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteCategory(category.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingCategory} onOpenChange={() => setEditingCategory(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Category Name</Label>
              <Input
                id="edit-name"
                value={newCategory.name}
                onChange={(e) => setNewCategory((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Enter category name"
              />
            </div>

            <div>
              <Label>Icon</Label>
              <Select
                value={newCategory.icon}
                onValueChange={(value) => setNewCategory((prev) => ({ ...prev, icon: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ICON_OPTIONS.map((icon) => (
                    <SelectItem key={icon} value={icon}>
                      <span className="text-lg">{icon}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Color</Label>
              <div className="flex gap-2 mt-2">
                {COLOR_OPTIONS.map((color) => (
                  <button
                    key={color}
                    className={`w-8 h-8 rounded-full border-2 ${
                      newCategory.color === color ? "border-foreground" : "border-transparent"
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setNewCategory((prev) => ({ ...prev, color }))}
                  />
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="edit-budget">Monthly Budget (Optional)</Label>
              <Input
                id="edit-budget"
                type="number"
                value={newCategory.budget}
                onChange={(e) => setNewCategory((prev) => ({ ...prev, budget: e.target.value }))}
                placeholder="Enter monthly budget"
              />
            </div>

            <Button onClick={handleUpdateCategory} className="w-full">
              Update Category
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function getCategories(): Category[] {
  if (typeof window === "undefined") return DEFAULT_CATEGORIES

  const savedCategories = localStorage.getItem("categories")
  return savedCategories ? JSON.parse(savedCategories) : DEFAULT_CATEGORIES
}
