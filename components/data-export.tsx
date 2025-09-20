"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Download, Upload, FileText, Database, Shield } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import type { Expense } from "@/app/page"
import { getCategories } from "@/components/category-management"

interface DataExportProps {
  expenses: Expense[]
  savings: number
}

export function DataExport({ expenses, savings }: DataExportProps) {
  const [exportFormat, setExportFormat] = useState("csv")
  const [exportPeriod, setExportPeriod] = useState("all")
  const [includeCategories, setIncludeCategories] = useState(true)
  const [includeSavings, setIncludeSavings] = useState(true)
  const [includeSettings, setIncludeSettings] = useState(false)

  const getFilteredExpenses = () => {
    if (exportPeriod === "all") return expenses

    const days = Number.parseInt(exportPeriod)
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - days)

    return expenses.filter((expense) => new Date(expense.date) >= cutoffDate)
  }

  const generateCSV = (data: Expense[]) => {
    const headers = ["Date", "Category", "Description", "Amount"]
    const csvContent = [
      headers.join(","),
      ...data.map(
        (expense) =>
          `${expense.date},"${expense.category}","${expense.description.replace(/"/g, '""')}",${expense.amount}`,
      ),
    ].join("\n")

    return csvContent
  }

  const generateJSON = (data: Expense[]) => {
    const exportData: any = {
      exportDate: new Date().toISOString(),
      period: exportPeriod,
      expenses: data,
    }

    if (includeCategories) {
      exportData.categories = getCategories()
    }

    if (includeSavings) {
      exportData.savings = savings
    }

    if (includeSettings) {
      exportData.settings = {
        darkMode: localStorage.getItem("darkMode"),
        dailyBudget: localStorage.getItem("dailyBudget"),
      }
    }

    return JSON.stringify(exportData, null, 2)
  }

  const generateTXT = (data: Expense[]) => {
    const totalAmount = data.reduce((sum, expense) => sum + expense.amount, 0)
    const categoryTotals = data.reduce(
      (acc, expense) => {
        acc[expense.category] = (acc[expense.category] || 0) + expense.amount
        return acc
      },
      {} as Record<string, number>,
    )

    const report = `
EXPENSE TRACKER DATA EXPORT
Generated on: ${new Date().toLocaleDateString()}
Period: ${exportPeriod === "all" ? "All time" : `Last ${exportPeriod} days`}

SUMMARY
=======
Total Expenses: ₹${totalAmount.toFixed(2)}
Number of Transactions: ${data.length}
${includeSavings ? `Current Savings: ₹${savings.toFixed(2)}` : ""}

CATEGORY BREAKDOWN
==================
${Object.entries(categoryTotals)
  .sort(([, a], [, b]) => b - a)
  .map(([category, amount]) => `${category}: ₹${amount.toFixed(2)}`)
  .join("\n")}

DETAILED TRANSACTIONS
====================
${data
  .map((expense) => `${expense.date} | ${expense.category} | ₹${expense.amount.toFixed(2)} | ${expense.description}`)
  .join("\n")}
    `.trim()

    return report
  }

  const generateXML = (data: Expense[]) => {
    const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<expenseTracker>
  <exportInfo>
    <date>${new Date().toISOString()}</date>
    <period>${exportPeriod}</period>
    <totalExpenses>${data.reduce((sum, expense) => sum + expense.amount, 0)}</totalExpenses>
    ${includeSavings ? `<savings>${savings}</savings>` : ""}
  </exportInfo>
  <expenses>
    ${data
      .map(
        (expense) => `
    <expense>
      <id>${expense.id}</id>
      <date>${expense.date}</date>
      <category>${expense.category}</category>
      <amount>${expense.amount}</amount>
      <description><![CDATA[${expense.description}]]></description>
    </expense>`,
      )
      .join("")}
  </expenses>
  ${
    includeCategories
      ? `
  <categories>
    ${getCategories()
      .map(
        (cat) => `
    <category>
      <id>${cat.id}</id>
      <name>${cat.name}</name>
      <icon>${cat.icon}</icon>
      <color>${cat.color}</color>
      ${cat.budget ? `<budget>${cat.budget}</budget>` : ""}
    </category>`,
      )
      .join("")}
  </categories>`
      : ""
  }
</expenseTracker>`

    return xmlContent
  }

  const handleExport = () => {
    const filteredExpenses = getFilteredExpenses()

    if (filteredExpenses.length === 0) {
      toast({
        title: "No Data",
        description: "No expenses found for the selected period.",
        variant: "destructive",
      })
      return
    }

    let content = ""
    let filename = ""
    let mimeType = ""

    const dateStr = new Date().toISOString().split("T")[0]
    const periodStr = exportPeriod === "all" ? "all" : `${exportPeriod}days`

    switch (exportFormat) {
      case "csv":
        content = generateCSV(filteredExpenses)
        filename = `expenses-${periodStr}-${dateStr}.csv`
        mimeType = "text/csv"
        break
      case "json":
        content = generateJSON(filteredExpenses)
        filename = `expenses-backup-${periodStr}-${dateStr}.json`
        mimeType = "application/json"
        break
      case "txt":
        content = generateTXT(filteredExpenses)
        filename = `expenses-report-${periodStr}-${dateStr}.txt`
        mimeType = "text/plain"
        break
      case "xml":
        content = generateXML(filteredExpenses)
        filename = `expenses-${periodStr}-${dateStr}.xml`
        mimeType = "application/xml"
        break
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
      title: "Export Successful",
      description: `Data exported as ${exportFormat.toUpperCase()} file.`,
    })
  }

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string

        if (file.name.endsWith(".json")) {
          const data = JSON.parse(content)

          if (data.expenses && Array.isArray(data.expenses)) {
            // Merge with existing expenses
            const existingExpenses = JSON.parse(localStorage.getItem("expenses") || "[]")
            const newExpenses = [...existingExpenses, ...data.expenses]
            localStorage.setItem("expenses", JSON.stringify(newExpenses))

            if (data.categories) {
              localStorage.setItem("categories", JSON.stringify(data.categories))
            }

            if (data.savings) {
              localStorage.setItem("savings", data.savings.toString())
            }

            toast({
              title: "Import Successful",
              description: `Imported ${data.expenses.length} expenses. Please refresh the page.`,
            })
          }
        } else {
          toast({
            title: "Import Error",
            description: "Only JSON backup files are supported for import.",
            variant: "destructive",
          })
        }
      } catch (error) {
        toast({
          title: "Import Error",
          description: "Failed to parse the imported file.",
          variant: "destructive",
        })
      }
    }

    reader.readAsText(file)
    event.target.value = "" // Reset input
  }

  const createFullBackup = () => {
    const backupData = {
      exportDate: new Date().toISOString(),
      version: "1.0",
      expenses: expenses,
      categories: getCategories(),
      savings: savings,
      settings: {
        darkMode: localStorage.getItem("darkMode"),
        dailyBudget: localStorage.getItem("dailyBudget"),
      },
    }

    const content = JSON.stringify(backupData, null, 2)
    const filename = `expense-tracker-backup-${new Date().toISOString().split("T")[0]}.json`

    const blob = new Blob([content], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Backup Created",
      description: "Full backup of your data has been downloaded.",
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Data Export & Backup</h2>
        <p className="text-muted-foreground">Export your financial data in various formats</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Export Data
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Export Format</Label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV (Spreadsheet)</SelectItem>
                  <SelectItem value="json">JSON (Backup)</SelectItem>
                  <SelectItem value="txt">TXT (Report)</SelectItem>
                  <SelectItem value="xml">XML (Structured)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Time Period</Label>
              <Select value={exportPeriod} onValueChange={setExportPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 3 months</SelectItem>
                  <SelectItem value="365">Last year</SelectItem>
                  <SelectItem value="all">All time</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className="space-y-3">
              <Label>Include Additional Data</Label>

              <div className="flex items-center space-x-2">
                <Checkbox id="categories" checked={includeCategories} onCheckedChange={setIncludeCategories} />
                <Label htmlFor="categories" className="text-sm">
                  Categories
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox id="savings" checked={includeSavings} onCheckedChange={setIncludeSavings} />
                <Label htmlFor="savings" className="text-sm">
                  Savings Balance
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox id="settings" checked={includeSettings} onCheckedChange={setIncludeSettings} />
                <Label htmlFor="settings" className="text-sm">
                  App Settings
                </Label>
              </div>
            </div>

            <Button onClick={handleExport} className="w-full">
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Backup & Restore
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Create Full Backup</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Download a complete backup of all your data including expenses, categories, savings, and settings.
                </p>
                <Button onClick={createFullBackup} variant="outline" className="w-full bg-transparent">
                  <Database className="h-4 w-4 mr-2" />
                  Create Full Backup
                </Button>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium mb-2">Restore from Backup</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Import data from a JSON backup file. This will merge with your existing data.
                </p>
                <div className="relative">
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Button variant="outline" className="w-full bg-transparent">
                    <Upload className="h-4 w-4 mr-2" />
                    Import Backup File
                  </Button>
                </div>
              </div>
            </div>

            <div className="p-3 bg-amber-50 dark:bg-amber-950 rounded-lg">
              <div className="flex items-start gap-2">
                <Shield className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5" />
                <div>
                  <h5 className="text-sm font-medium text-amber-800 dark:text-amber-200">Data Security</h5>
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    All data is processed locally. Your financial information never leaves your device.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Export Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{expenses.length}</div>
              <p className="text-sm text-muted-foreground">Total Transactions</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{getCategories().length}</div>
              <p className="text-sm text-muted-foreground">Categories</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">
                {expenses.length > 0
                  ? Math.ceil(
                      (new Date().getTime() - new Date(expenses[expenses.length - 1].date).getTime()) /
                        (1000 * 60 * 60 * 24),
                    )
                  : 0}
              </div>
              <p className="text-sm text-muted-foreground">Days of Data</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">₹{savings.toFixed(0)}</div>
              <p className="text-sm text-muted-foreground">Current Savings</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
