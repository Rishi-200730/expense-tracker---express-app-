"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Coins, Gift, TrendingUp, Calendar, Star } from "lucide-react"
import type { Expense } from "@/app/page"

interface CoinRewardsProps {
  expenses: Expense[]
  onRewardClaim: (amount: number) => void
}

interface WeeklyProgress {
  week: string
  expenseCount: number
  coinsEarned: number
  claimed: boolean
}

export function CoinRewards({ expenses, onRewardClaim }: CoinRewardsProps) {
  const [coinBalance, setCoinBalance] = useState(0)
  const [weeklyProgress, setWeeklyProgress] = useState<WeeklyProgress[]>([])
  const [totalCoinsEarned, setTotalCoinsEarned] = useState(0)

  // Calculate coins based on weekly expense tracking
  useEffect(() => {
    const savedCoins = localStorage.getItem("coinBalance")
    const savedProgress = localStorage.getItem("weeklyProgress")
    const savedTotalCoins = localStorage.getItem("totalCoinsEarned")

    if (savedCoins) setCoinBalance(Number.parseInt(savedCoins))
    if (savedProgress) setWeeklyProgress(JSON.parse(savedProgress))
    if (savedTotalCoins) setTotalCoinsEarned(Number.parseInt(savedTotalCoins))

    // Calculate weekly progress
    const weeklyData = calculateWeeklyProgress(expenses)
    setWeeklyProgress(weeklyData)
  }, [expenses])

  useEffect(() => {
    localStorage.setItem("coinBalance", coinBalance.toString())
  }, [coinBalance])

  useEffect(() => {
    localStorage.setItem("weeklyProgress", JSON.stringify(weeklyProgress))
  }, [weeklyProgress])

  useEffect(() => {
    localStorage.setItem("totalCoinsEarned", totalCoinsEarned.toString())
  }, [totalCoinsEarned])

  const calculateWeeklyProgress = (expenses: Expense[]): WeeklyProgress[] => {
    const weeks: { [key: string]: number } = {}

    expenses.forEach((expense) => {
      const date = new Date(expense.date)
      const weekStart = new Date(date)
      weekStart.setDate(date.getDate() - date.getDay())
      const weekKey = weekStart.toISOString().split("T")[0]

      weeks[weekKey] = (weeks[weekKey] || 0) + 1
    })

    return Object.entries(weeks)
      .map(([week, count]) => {
        const coinsEarned = Math.min(count * 2, 50) // 2 coins per expense, max 50 per week
        const existingWeek = weeklyProgress.find((w) => w.week === week)

        return {
          week,
          expenseCount: count,
          coinsEarned,
          claimed: existingWeek?.claimed || false,
        }
      })
      .sort((a, b) => new Date(b.week).getTime() - new Date(a.week).getTime())
  }

  const claimWeeklyReward = (weekIndex: number) => {
    const updatedProgress = [...weeklyProgress]
    const week = updatedProgress[weekIndex]

    if (!week.claimed) {
      week.claimed = true
      setCoinBalance((prev) => prev + week.coinsEarned)
      setTotalCoinsEarned((prev) => prev + week.coinsEarned)
      setWeeklyProgress(updatedProgress)
    }
  }

  const convertCoinsToMoney = (coins: number) => {
    if (coinBalance >= coins) {
      const moneyValue = coins * 1 // 1 coin = ₹1.00
      setCoinBalance((prev) => prev - coins)
      onRewardClaim(moneyValue)
      return true
    }
    return false
  }

  const getWeekDateRange = (weekStart: string) => {
    const start = new Date(weekStart)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)

    return `${start.toLocaleDateString("en-IN", { month: "short", day: "numeric" })} - ${end.toLocaleDateString("en-IN", { month: "short", day: "numeric" })}`
  }

  const currentWeekExpenses = expenses.filter((expense) => {
    const expenseDate = new Date(expense.date)
    const today = new Date()
    const weekStart = new Date(today)
    weekStart.setDate(today.getDate() - today.getDay())
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 6)

    return expenseDate >= weekStart && expenseDate <= weekEnd
  }).length

  const currentWeekCoins = Math.min(currentWeekExpenses * 2, 50)
  const currentWeekProgress = (currentWeekExpenses / 25) * 100 // Max 25 expenses for full progress

  return (
    <div className="space-y-6">
      {/* Coin Balance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-yellow-200 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coin Balance</CardTitle>
            <Coins className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-400">{coinBalance}</div>
            <p className="text-xs text-muted-foreground">Available coins</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earned</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCoinsEarned}</div>
            <p className="text-xs text-muted-foreground">Lifetime coins</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Money Value</CardTitle>
            <Gift className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">₹{coinBalance.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Conversion value</p>
          </CardContent>
        </Card>
      </div>

      {/* Current Week Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            This Week's Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Expenses Tracked: {currentWeekExpenses}/25</span>
            <Badge variant="secondary">{currentWeekCoins} coins</Badge>
          </div>
          <Progress value={currentWeekProgress} className="h-2" />
          <p className="text-xs text-muted-foreground">
            Track expenses daily to earn more coins! Each expense = 2 coins (max 50/week)
          </p>
        </CardContent>
      </Card>

      {/* Weekly Rewards */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Weekly Rewards
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {weeklyProgress.slice(0, 4).map((week, index) => (
            <div key={week.week} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex-1">
                <div className="font-medium">{getWeekDateRange(week.week)}</div>
                <div className="text-sm text-muted-foreground">{week.expenseCount} expenses tracked</div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={week.claimed ? "secondary" : "default"}>{week.coinsEarned} coins</Badge>
                {!week.claimed ? (
                  <Button
                    size="sm"
                    onClick={() => claimWeeklyReward(index)}
                    className="bg-yellow-600 hover:bg-yellow-700"
                  >
                    Claim
                  </Button>
                ) : (
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    Claimed
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Coin Conversion */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Convert Coins to Money
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Button
              variant="outline"
              className="flex flex-col items-center gap-2 h-auto py-4 bg-transparent"
              onClick={() => convertCoinsToMoney(10)}
              disabled={coinBalance < 10}
            >
              <div className="text-lg font-bold">10 Coins</div>
              <div className="text-sm text-muted-foreground">= ₹10.00</div>
            </Button>
            <Button
              variant="outline"
              className="flex flex-col items-center gap-2 h-auto py-4 bg-transparent"
              onClick={() => convertCoinsToMoney(25)}
              disabled={coinBalance < 25}
            >
              <div className="text-lg font-bold">25 Coins</div>
              <div className="text-sm text-muted-foreground">= ₹30.00</div>
              <Badge variant="secondary" className="text-xs">
                20% Bonus
              </Badge>
            </Button>
            <Button
              variant="outline"
              className="flex flex-col items-center gap-2 h-auto py-4 bg-transparent"
              onClick={() => convertCoinsToMoney(50)}
              disabled={coinBalance < 50}
            >
              <div className="text-lg font-bold">50 Coins</div>
              <div className="text-sm text-muted-foreground">= ₹65.00</div>
              <Badge variant="secondary" className="text-xs">
                30% Bonus
              </Badge>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Converted money will be added to your weekly savings amount
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
