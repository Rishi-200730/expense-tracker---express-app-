"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Target, Plus, Trash2, Calendar, DollarSign, TrendingUp, Award, CheckCircle } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import type { Expense } from "@/app/page"

interface FinancialGoalsProps {
  expenses: Expense[]
  savings: number
}

interface Goal {
  id: string
  title: string
  description: string
  targetAmount: number
  currentAmount: number
  category: "savings" | "spending" | "investment" | "debt"
  deadline: string
  priority: "low" | "medium" | "high"
  status: "active" | "completed" | "paused"
  createdAt: string
}

export function FinancialGoals({ expenses, savings }: FinancialGoalsProps) {
  const [goals, setGoals] = useState<Goal[]>([])
  const [isAddingGoal, setIsAddingGoal] = useState(false)
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null)
  const [newGoal, setNewGoal] = useState({
    title: "",
    description: "",
    targetAmount: "",
    category: "savings" as Goal["category"],
    deadline: "",
    priority: "medium" as Goal["priority"],
  })

  useEffect(() => {
    const savedGoals = localStorage.getItem("financialGoals")
    if (savedGoals) {
      setGoals(JSON.parse(savedGoals))
    }
  }, [])

  const saveGoals = (updatedGoals: Goal[]) => {
    setGoals(updatedGoals)
    localStorage.setItem("financialGoals", JSON.stringify(updatedGoals))
  }

  const addGoal = () => {
    if (!newGoal.title || !newGoal.targetAmount || !newGoal.deadline) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    const goal: Goal = {
      id: Date.now().toString(),
      title: newGoal.title,
      description: newGoal.description,
      targetAmount: Number.parseFloat(newGoal.targetAmount),
      currentAmount: 0,
      category: newGoal.category,
      deadline: newGoal.deadline,
      priority: newGoal.priority,
      status: "active",
      createdAt: new Date().toISOString(),
    }

    const updatedGoals = [...goals, goal]
    saveGoals(updatedGoals)

    setNewGoal({
      title: "",
      description: "",
      targetAmount: "",
      category: "savings",
      deadline: "",
      priority: "medium",
    })
    setIsAddingGoal(false)

    toast({
      title: "Goal Added",
      description: `"${goal.title}" has been added to your goals.`,
    })
  }

  const updateGoalProgress = (goalId: string, amount: number) => {
    const updatedGoals = goals.map((goal) => {
      if (goal.id === goalId) {
        const newAmount = Math.max(0, goal.currentAmount + amount)
        const updatedGoal = { ...goal, currentAmount: newAmount }

        if (newAmount >= goal.targetAmount && goal.status === "active") {
          updatedGoal.status = "completed"
          toast({
            title: "Goal Completed! 🎉",
            description: `Congratulations! You've achieved "${goal.title}".`,
            className: "bg-success text-success-foreground",
          })
        }

        return updatedGoal
      }
      return goal
    })

    saveGoals(updatedGoals)
  }

  const deleteGoal = (goalId: string) => {
    if (window.confirm("Are you sure you want to delete this goal?")) {
      const updatedGoals = goals.filter((goal) => goal.id !== goalId)
      saveGoals(updatedGoals)

      toast({
        title: "Goal Deleted",
        description: "The goal has been removed.",
      })
    }
  }

  const toggleGoalStatus = (goalId: string) => {
    const updatedGoals = goals.map((goal) => {
      if (goal.id === goalId) {
        const newStatus = goal.status === "active" ? "paused" : "active"
        return { ...goal, status: newStatus }
      }
      return goal
    })

    saveGoals(updatedGoals)
  }

  const getProgressPercentage = (goal: Goal) => {
    return Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
  }

  const getDaysRemaining = (deadline: string) => {
    const today = new Date()
    const deadlineDate = new Date(deadline)
    const diffTime = deadlineDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getPriorityColor = (priority: Goal["priority"]) => {
    switch (priority) {
      case "high":
        return "bg-red-500"
      case "medium":
        return "bg-yellow-500"
      case "low":
        return "bg-green-500"
      default:
        return "bg-gray-500"
    }
  }

  const getCategoryIcon = (category: Goal["category"]) => {
    switch (category) {
      case "savings":
        return "💰"
      case "spending":
        return "🛒"
      case "investment":
        return "📈"
      case "debt":
        return "💳"
      default:
        return "🎯"
    }
  }

  const activeGoals = goals.filter((goal) => goal.status === "active")
  const completedGoals = goals.filter((goal) => goal.status === "completed")
  const totalGoalAmount = goals.reduce((sum, goal) => sum + goal.targetAmount, 0)
  const totalProgress = goals.reduce((sum, goal) => sum + goal.currentAmount, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Financial Goals</h2>
          <p className="text-muted-foreground">Track and achieve your financial objectives</p>
        </div>
        <Dialog open={isAddingGoal} onOpenChange={setIsAddingGoal}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Financial Goal</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Goal Title *</Label>
                <Input
                  placeholder="e.g., Emergency Fund, Vacation, New Car"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Describe your goal and why it's important to you"
                  value={newGoal.description}
                  onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Target Amount (₹) *</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={newGoal.targetAmount}
                    onChange={(e) => setNewGoal({ ...newGoal, targetAmount: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Deadline *</Label>
                  <Input
                    type="date"
                    value={newGoal.deadline}
                    onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={newGoal.category}
                    onValueChange={(value: Goal["category"]) => setNewGoal({ ...newGoal, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="savings">💰 Savings</SelectItem>
                      <SelectItem value="spending">🛒 Spending</SelectItem>
                      <SelectItem value="investment">📈 Investment</SelectItem>
                      <SelectItem value="debt">💳 Debt Payoff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select
                    value={newGoal.priority}
                    onValueChange={(value: Goal["priority"]) => setNewGoal({ ...newGoal, priority: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button onClick={addGoal} className="flex-1">
                  <Target className="h-4 w-4 mr-2" />
                  Create Goal
                </Button>
                <Button variant="outline" onClick={() => setIsAddingGoal(false)} className="flex-1">
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeGoals.length}</div>
            <p className="text-xs text-muted-foreground">In progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Award className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{completedGoals.length}</div>
            <p className="text-xs text-muted-foreground">Achieved</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Target</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalGoalAmount.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground">All goals combined</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalProgress.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground">
              {totalGoalAmount > 0
                ? `${((totalProgress / totalGoalAmount) * 100).toFixed(1)}% complete`
                : "No goals yet"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Goals List */}
      {goals.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Target className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Financial Goals Yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              Start by creating your first financial goal to track your progress towards achieving your dreams.
            </p>
            <Button onClick={() => setIsAddingGoal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Goal
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {goals.map((goal) => {
            const progress = getProgressPercentage(goal)
            const daysRemaining = getDaysRemaining(goal.deadline)
            const isOverdue = daysRemaining < 0
            const isNearDeadline = daysRemaining <= 7 && daysRemaining >= 0

            return (
              <Card
                key={goal.id}
                className={`${goal.status === "completed" ? "border-green-200 bg-green-50 dark:bg-green-950" : ""}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">{getCategoryIcon(goal.category)}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{goal.title}</h3>
                          <div className={`w-2 h-2 rounded-full ${getPriorityColor(goal.priority)}`} />
                          {goal.status === "completed" && <CheckCircle className="h-4 w-4 text-green-500" />}
                        </div>
                        {goal.description && <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>}
                        <div className="flex items-center gap-4 mt-2">
                          <Badge variant={goal.status === "completed" ? "default" : "secondary"}>{goal.status}</Badge>
                          <Badge variant="outline">{goal.category}</Badge>
                          <Badge variant="outline">{goal.priority} priority</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleGoalStatus(goal.id)}
                        disabled={goal.status === "completed"}
                      >
                        {goal.status === "active" ? "Pause" : "Resume"}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => deleteGoal(goal.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Progress</span>
                        <span className="text-sm text-muted-foreground">
                          ₹{goal.currentAmount.toFixed(0)} / ₹{goal.targetAmount.toFixed(0)}
                        </span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-xs text-muted-foreground">{progress.toFixed(1)}% complete</span>
                        <span className="text-xs text-muted-foreground">
                          ₹{(goal.targetAmount - goal.currentAmount).toFixed(0)} remaining
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">Deadline: {new Date(goal.deadline).toLocaleDateString()}</span>
                        {isOverdue && <Badge variant="destructive">Overdue</Badge>}
                        {isNearDeadline && !isOverdue && <Badge variant="secondary">Due Soon</Badge>}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {isOverdue
                          ? `${Math.abs(daysRemaining)} days overdue`
                          : daysRemaining === 0
                            ? "Due today"
                            : `${daysRemaining} days remaining`}
                      </div>
                    </div>

                    {goal.status !== "completed" && (
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          placeholder="Amount to add"
                          className="flex-1"
                          onKeyPress={(e) => {
                            if (e.key === "Enter") {
                              const amount = Number.parseFloat((e.target as HTMLInputElement).value)
                              if (!isNaN(amount) && amount > 0) {
                                updateGoalProgress(goal.id, amount)
                                ;(e.target as HTMLInputElement).value = ""
                              }
                            }
                          }}
                        />
                        <Button
                          variant="outline"
                          onClick={(e) => {
                            const input = (e.target as HTMLElement).parentElement?.querySelector(
                              "input",
                            ) as HTMLInputElement
                            const amount = Number.parseFloat(input.value)
                            if (!isNaN(amount) && amount > 0) {
                              updateGoalProgress(goal.id, amount)
                              input.value = ""
                            }
                          }}
                        >
                          Add Progress
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
