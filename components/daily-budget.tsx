"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Target, TrendingUp, TrendingDown, Wallet, Settings } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

interface DailyBudgetProps {
  todayExpenses: number
  onSavingsTransfer: (amount: number) => void
}

export function DailyBudget({ todayExpenses, onSavingsTransfer }: DailyBudgetProps) {
  const [dailyBudget, setDailyBudget] = useState(200) // Default budget
  const [newBudget, setNewBudget] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const { toast } = useToast()

  // Load daily budget from localStorage
  useEffect(() => {
    const savedBudget = localStorage.getItem("dailyBudget")
    if (savedBudget) {
      setDailyBudget(Number.parseFloat(savedBudget))
    }
  }, [])

  // Save daily budget to localStorage
  useEffect(() => {
    localStorage.setItem("dailyBudget", dailyBudget.toString())
  }, [dailyBudget])

  const todaySavings = dailyBudget - todayExpenses
  const budgetUsedPercentage = (todayExpenses / dailyBudget) * 100

  const handleBudgetUpdate = () => {
    const budget = Number.parseFloat(newBudget)
    if (budget > 0) {
      setDailyBudget(budget)
      setNewBudget("")
      setIsDialogOpen(false)
      toast({
        title: "Budget Updated",
        description: `Daily budget set to ₹${budget.toFixed(2)}`,
      })
    }
  }

  const handleTransferSavings = () => {
    if (todaySavings > 0) {
      onSavingsTransfer(todaySavings)
      toast({
        title: "Savings Transferred",
        description: `₹${todaySavings.toFixed(2)} added to your savings account`,
      })
    }
  }

  return (
    <Card className="border-2 border-accent/20">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Target className="h-5 w-5 text-accent" />
          Today's Budget
        </CardTitle>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-1" />
              Set Budget
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Set Daily Budget</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="budget">Daily Budget Amount (₹)</Label>
                <Input
                  id="budget"
                  type="number"
                  placeholder="Enter daily budget"
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                />
              </div>
              <Button onClick={handleBudgetUpdate} className="w-full">
                Update Budget
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Budget Overview */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-sm text-muted-foreground">Budget</div>
            <div className="text-xl font-bold">₹{dailyBudget.toFixed(2)}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-muted-foreground">Spent</div>
            <div className="text-xl font-bold text-red-500">₹{todayExpenses.toFixed(2)}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-muted-foreground">Savings</div>
            <div className={`text-xl font-bold ${todaySavings >= 0 ? "text-accent" : "text-red-500"}`}>
              ₹{todaySavings.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Budget Used</span>
            <span>{budgetUsedPercentage.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                budgetUsedPercentage > 100 ? "bg-red-500" : budgetUsedPercentage > 80 ? "bg-yellow-500" : "bg-accent"
              }`}
              style={{ width: `${Math.min(budgetUsedPercentage, 100)}%` }}
            />
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex justify-center">
          {todaySavings > 0 ? (
            <Badge variant="default" className="bg-accent text-accent-foreground">
              <TrendingUp className="h-3 w-3 mr-1" />
              Under Budget
            </Badge>
          ) : todaySavings === 0 ? (
            <Badge variant="secondary">
              <Target className="h-3 w-3 mr-1" />
              On Budget
            </Badge>
          ) : (
            <Badge variant="destructive">
              <TrendingDown className="h-3 w-3 mr-1" />
              Over Budget
            </Badge>
          )}
        </div>

        {/* Transfer Savings Button */}
        {todaySavings > 0 && (
          <Button onClick={handleTransferSavings} className="w-full bg-transparent" variant="outline">
            <Wallet className="h-4 w-4 mr-2" />
            Transfer ₹{todaySavings.toFixed(2)} to Savings
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
