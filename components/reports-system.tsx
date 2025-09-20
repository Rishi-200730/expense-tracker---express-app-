"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Download, TrendingUp, TrendingDown, DollarSign, Target } from "lucide-react"
import type { Expense } from "@/app/page"
import { toast } from "@/hooks/use-toast"

interface ReportsSystemProps {
  expenses: Expense[]
  savings: number
}

interface ReportData {
  totalExpenses: number
  averageDaily: number
  averageMonthly: number
  topCategory: { name: string; amount: number; percentage: number }
  categoryBreakdown: Array<{ category: string; amount: number; percentage: number; count: number }>
  monthlyTrend: Array<{ month: string; amount: number; change: number }>
  dailyAverage: number
  highestDay: { date: string; amount: number }
  lowestDay: { date: string; amount: number }
}

export function ReportsSystem({ expenses, savings }: ReportsSystemProps) {
  const [reportPeriod, setReportPeriod] = useState("30")
  const [reportType, setReportType] = useState("summary")

  const filteredExpenses = useMemo(() => {
    const days = Number.parseInt(reportPeriod)
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - days)

    return expenses.filter((expense) => new Date(expense.date) >= cutoffDate)
  }, [expenses, reportPeriod])

  const reportData = useMemo((): ReportData => {
    const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0)
    const days = Number.parseInt(reportPeriod)
    const averageDaily = totalExpenses / days
    const averageMonthly = (totalExpenses / days) * 30

    // Category breakdown
    const categoryTotals = filteredExpenses.reduce(
      (acc, expense) => {
        acc[expense.category] = acc[expense.category] || { amount: 0, count: 0 }
        acc[expense.category].amount += expense.amount
        acc[expense.category].count += 1
        return acc
      },
      {} as Record<string, { amount: number; count: number }>,
    )

    const categoryBreakdown = Object.entries(categoryTotals)
      .map(([category, data]) => ({
        category,
        amount: data.amount,
        count: data.count,
        percentage: (data.amount / totalExpenses) * 100,
      }))
      .sort((a, b) => b.amount - a.amount)

    const topCategory = categoryBreakdown[0] || { name: "None", amount: 0, percentage: 0 }

    // Monthly trend
    const monthlyTotals = filteredExpenses.reduce(
      (acc, expense) => {
        const month = new Date(expense.date).toLocaleDateString("en-US", { year: "numeric", month: "short" })
        acc[month] = (acc[month] || 0) + expense.amount
        return acc
      },
      {} as Record<string, number>,
    )

    const monthlyTrend = Object.entries(monthlyTotals)
      .map(([month, amount], index, array) => {
        const prevAmount = index > 0 ? array[index - 1][1] : amount
        const change = ((amount - prevAmount) / prevAmount) * 100
        return { month, amount, change: isFinite(change) ? change : 0 }
      })
      .slice(-6)

    // Daily analysis
    const dailyTotals = filteredExpenses.reduce(
      (acc, expense) => {
        const date = expense.date
        acc[date] = (acc[date] || 0) + expense.amount
        return acc
      },
      {} as Record<string, number>,
    )

    const dailyAmounts = Object.values(dailyTotals)
    const highestDay = Object.entries(dailyTotals).reduce(
      (max, [date, amount]) => (amount > max.amount ? { date, amount } : max),
      { date: "", amount: 0 },
    )
    const lowestDay = Object.entries(dailyTotals).reduce(
      (min, [date, amount]) => (amount < min.amount ? { date, amount } : min),
      { date: "", amount: Number.POSITIVE_INFINITY },
    )

    return {
      totalExpenses,
      averageDaily,
      averageMonthly,
      topCategory: { name: topCategory.category, amount: topCategory.amount, percentage: topCategory.percentage },
      categoryBreakdown,
      monthlyTrend,
      dailyAverage: dailyAmounts.length > 0 ? dailyAmounts.reduce((a, b) => a + b, 0) / dailyAmounts.length : 0,
      highestDay,
      lowestDay: lowestDay.amount === Number.POSITIVE_INFINITY ? { date: "", amount: 0 } : lowestDay,
    }
  }, [filteredExpenses, reportPeriod])

  const generateTextReport = () => {
    const periodText =
      reportPeriod === "7"
        ? "Last 7 days"
        : reportPeriod === "30"
          ? "Last 30 days"
          : reportPeriod === "90"
            ? "Last 3 months"
            : "Last year"

    const report = `
EXPENSE TRACKER REPORT
${periodText} - Generated on ${new Date().toLocaleDateString()}

SUMMARY
=======
Total Expenses: ₹${reportData.totalExpenses.toFixed(2)}
Average Daily: ₹${reportData.averageDaily.toFixed(2)}
Average Monthly: ₹${reportData.averageMonthly.toFixed(2)}
Current Savings: ₹${savings.toFixed(2)}

TOP SPENDING CATEGORY
====================
${reportData.topCategory.name}: ₹${reportData.topCategory.amount.toFixed(2)} (${reportData.topCategory.percentage.toFixed(1)}%)

CATEGORY BREAKDOWN
==================
${reportData.categoryBreakdown
  .map(
    (cat) => `${cat.category}: ₹${cat.amount.toFixed(2)} (${cat.percentage.toFixed(1)}%) - ${cat.count} transactions`,
  )
  .join("\n")}

DAILY ANALYSIS
==============
Highest Spending Day: ${reportData.highestDay.date} - ₹${reportData.highestDay.amount.toFixed(2)}
Lowest Spending Day: ${reportData.lowestDay.date} - ₹${reportData.lowestDay.amount.toFixed(2)}
Daily Average: ₹${reportData.dailyAverage.toFixed(2)}

MONTHLY TREND
=============
${reportData.monthlyTrend
  .map(
    (month) =>
      `${month.month}: ₹${month.amount.toFixed(2)} (${month.change > 0 ? "+" : ""}${month.change.toFixed(1)}%)`,
  )
  .join("\n")}
    `.trim()

    return report
  }

  const downloadReport = (format: "txt" | "csv") => {
    let content = ""
    let filename = ""
    let mimeType = ""

    if (format === "txt") {
      content = generateTextReport()
      filename = `expense-report-${reportPeriod}days-${new Date().toISOString().split("T")[0]}.txt`
      mimeType = "text/plain"
    } else {
      // CSV format
      const csvHeader = "Date,Category,Description,Amount\n"
      const csvData = filteredExpenses
        .map((expense) => `${expense.date},${expense.category},"${expense.description}",${expense.amount}`)
        .join("\n")
      content = csvHeader + csvData
      filename = `expense-data-${reportPeriod}days-${new Date().toISOString().split("T")[0]}.csv`
      mimeType = "text/csv"
    }

    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Report Downloaded",
      description: `${format.toUpperCase()} report has been downloaded successfully.`,
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Financial Reports</h2>
          <p className="text-muted-foreground">Comprehensive analysis of your spending patterns</p>
        </div>
        <div className="flex gap-2">
          <Select value={reportPeriod} onValueChange={setReportPeriod}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 3 months</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => downloadReport("txt")}>
            <Download className="h-4 w-4 mr-2" />
            Download TXT
          </Button>
          <Button variant="outline" onClick={() => downloadReport("csv")}>
            <Download className="h-4 w-4 mr-2" />
            Download CSV
          </Button>
        </div>
      </div>

      <Tabs value={reportType} onValueChange={setReportType} className="space-y-4">
        <TabsList>
          <TabsTrigger value="summary">Summary Report</TabsTrigger>
          <TabsTrigger value="detailed">Detailed Analysis</TabsTrigger>
          <TabsTrigger value="trends">Trends & Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹{reportData.totalExpenses.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">
                  {reportPeriod === "7"
                    ? "Last 7 days"
                    : reportPeriod === "30"
                      ? "Last 30 days"
                      : reportPeriod === "90"
                        ? "Last 3 months"
                        : "Last year"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Daily Average</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹{reportData.averageDaily.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">Per day spending</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Projection</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹{reportData.averageMonthly.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">Estimated monthly</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Savings</CardTitle>
                <TrendingUp className="h-4 w-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-accent">₹{savings.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">Available balance</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Top Spending Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">{reportData.topCategory.name}</h3>
                  <p className="text-muted-foreground">
                    ₹{reportData.topCategory.amount.toFixed(2)} ({reportData.topCategory.percentage.toFixed(1)}% of
                    total)
                  </p>
                </div>
                <Badge variant="secondary" className="text-lg px-3 py-1">
                  {reportData.topCategory.percentage.toFixed(1)}%
                </Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="detailed" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Category Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reportData.categoryBreakdown.map((category, index) => (
                  <div key={category.category} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-medium">{category.category}</h4>
                        <p className="text-sm text-muted-foreground">{category.count} transactions</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">₹{category.amount.toFixed(2)}</div>
                      <Badge variant="outline">{category.percentage.toFixed(1)}%</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Highest Spending Day</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-500">₹{reportData.highestDay.amount.toFixed(2)}</div>
                  <p className="text-muted-foreground">{reportData.highestDay.date}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Lowest Spending Day</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-500">₹{reportData.lowestDay.amount.toFixed(2)}</div>
                  <p className="text-muted-foreground">{reportData.lowestDay.date}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Spending Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reportData.monthlyTrend.map((month) => (
                  <div key={month.month} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <h4 className="font-medium">{month.month}</h4>
                      <p className="text-sm text-muted-foreground">₹{month.amount.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {month.change > 0 ? (
                        <TrendingUp className="h-4 w-4 text-red-500" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-green-500" />
                      )}
                      <span className={`font-medium ${month.change > 0 ? "text-red-500" : "text-green-500"}`}>
                        {month.change > 0 ? "+" : ""}
                        {month.change.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Spending Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <h4 className="font-medium text-blue-900 dark:text-blue-100">Daily Spending Pattern</h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Your average daily spending is ₹{reportData.dailyAverage.toFixed(2)}.
                    {reportData.dailyAverage > reportData.averageDaily
                      ? " You're spending above your recent average."
                      : " You're maintaining consistent spending habits."}
                  </p>
                </div>

                <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                  <h4 className="font-medium text-green-900 dark:text-green-100">Savings Opportunity</h4>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    Based on your current spending pattern, you could potentially save ₹
                    {(reportData.averageMonthly * 0.1).toFixed(2)} per month by reducing expenses by just 10%.
                  </p>
                </div>

                <div className="p-4 bg-amber-50 dark:bg-amber-950 rounded-lg">
                  <h4 className="font-medium text-amber-900 dark:text-amber-100">Category Focus</h4>
                  <p className="text-sm text-amber-700 dark:text-amber-300">
                    {reportData.topCategory.name} accounts for {reportData.topCategory.percentage.toFixed(1)}% of your
                    spending. Consider reviewing expenses in this category for potential savings.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
