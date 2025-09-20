"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PiggyBank, Plus, Target } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface SavingsCardProps {
  savings: number
  onAddToSavings: (amount: number) => void
}

export function SavingsCard({ savings, onAddToSavings }: SavingsCardProps) {
  const [amount, setAmount] = useState("")
  const [savingsGoal] = useState(5000) // You could make this configurable
  const { toast } = useToast()

  const handleAddSavings = (e: React.FormEvent) => {
    e.preventDefault()

    const savingsAmount = Number.parseFloat(amount)
    if (isNaN(savingsAmount) || savingsAmount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount greater than 0.",
        variant: "destructive",
      })
      return
    }

    onAddToSavings(savingsAmount)
    setAmount("")

    toast({
      title: "Savings Updated",
      description: `Added ₹${savingsAmount.toFixed(2)} to your savings!`,
      className: "bg-success text-success-foreground",
    })
  }

  const progressPercentage = Math.min((savings / savingsGoal) * 100, 100)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PiggyBank className="h-5 w-5 text-accent" />
            Savings Balance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-4">
            <div className="text-4xl font-bold text-accent">₹{savings.toFixed(2)}</div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Progress to goal</span>
                <span>{progressPercentage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-3">
                <div
                  className="bg-accent h-3 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <div className="text-sm text-muted-foreground">Goal: ₹{savingsGoal.toFixed(2)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-accent" />
            Add to Savings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddSavings} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="savings-amount">Amount</Label>
              <Input
                id="savings-amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="text-lg"
              />
            </div>
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
              <Plus className="h-4 w-4 mr-2" />
              Add to Savings
            </Button>
          </form>

          <div className="mt-6 grid grid-cols-3 gap-2">
            {[100, 500, 1000].map((quickAmount) => (
              <Button
                key={quickAmount}
                variant="outline"
                size="sm"
                onClick={() => setAmount(quickAmount.toString())}
                className="text-xs"
              >
                ₹{quickAmount}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-accent" />
            Savings Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
              <p>Set up automatic transfers to build savings consistently</p>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
              <p>Track your expenses to identify areas where you can save more</p>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
              <p>Consider the 50/30/20 rule: 50% needs, 30% wants, 20% savings</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
