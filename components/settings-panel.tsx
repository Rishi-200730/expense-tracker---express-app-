"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Settings, Bell, Database, Shield, Trash2, RefreshCw, AlertTriangle } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import type { Expense } from "@/app/page"

interface SettingsPanelProps {
  expenses: Expense[]
  onSettingsChange?: () => void
}

interface AppSettings {
  currency: string
  dateFormat: string
  defaultCategory: string
  dailyBudgetAlert: boolean
  weeklyReports: boolean
  monthlyReports: boolean
  budgetWarnings: boolean
  darkMode: boolean
  compactView: boolean
  showDecimals: boolean
  autoBackup: boolean
  reminderTime: string
  language: string
}

export function SettingsPanel({ expenses, onSettingsChange }: SettingsPanelProps) {
  const [settings, setSettings] = useState<AppSettings>({
    currency: "INR",
    dateFormat: "DD/MM/YYYY",
    defaultCategory: "Other",
    dailyBudgetAlert: true,
    weeklyReports: false,
    monthlyReports: true,
    budgetWarnings: true,
    darkMode: false,
    compactView: false,
    showDecimals: true,
    autoBackup: false,
    reminderTime: "18:00",
    language: "en",
  })

  const [dailyBudget, setDailyBudget] = useState("")
  const [monthlyBudget, setMonthlyBudget] = useState("")

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem("appSettings")
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }

    const savedDailyBudget = localStorage.getItem("dailyBudget")
    if (savedDailyBudget) {
      setDailyBudget(savedDailyBudget)
    }

    const savedMonthlyBudget = localStorage.getItem("monthlyBudget")
    if (savedMonthlyBudget) {
      setMonthlyBudget(savedMonthlyBudget)
    }

    // Set dark mode from current state
    setSettings((prev) => ({
      ...prev,
      darkMode: document.documentElement.classList.contains("dark"),
    }))
  }, [])

  const updateSetting = (key: keyof AppSettings, value: any) => {
    const newSettings = { ...settings, [key]: value }
    setSettings(newSettings)
    localStorage.setItem("appSettings", JSON.stringify(newSettings))

    // Handle special cases
    if (key === "darkMode") {
      if (value) {
        document.documentElement.classList.add("dark")
      } else {
        document.documentElement.classList.remove("dark")
      }
      localStorage.setItem("darkMode", value.toString())
    }

    onSettingsChange?.()

    toast({
      title: "Settings Updated",
      description: "Your preferences have been saved.",
    })
  }

  const saveBudget = (type: "daily" | "monthly") => {
    const value = type === "daily" ? dailyBudget : monthlyBudget
    const amount = Number.parseFloat(value)

    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid budget amount.",
        variant: "destructive",
      })
      return
    }

    localStorage.setItem(`${type}Budget`, value)

    toast({
      title: "Budget Updated",
      description: `${type === "daily" ? "Daily" : "Monthly"} budget set to ₹${amount.toFixed(2)}`,
    })
  }

  const clearAllData = () => {
    if (window.confirm("Are you sure you want to clear all data? This action cannot be undone.")) {
      localStorage.removeItem("expenses")
      localStorage.removeItem("savings")
      localStorage.removeItem("categories")
      localStorage.removeItem("dailyBudget")
      localStorage.removeItem("monthlyBudget")

      toast({
        title: "Data Cleared",
        description: "All data has been removed. Please refresh the page.",
      })
    }
  }

  const resetSettings = () => {
    if (window.confirm("Reset all settings to default values?")) {
      const defaultSettings: AppSettings = {
        currency: "INR",
        dateFormat: "DD/MM/YYYY",
        defaultCategory: "Other",
        dailyBudgetAlert: true,
        weeklyReports: false,
        monthlyReports: true,
        budgetWarnings: true,
        darkMode: false,
        compactView: false,
        showDecimals: true,
        autoBackup: false,
        reminderTime: "18:00",
        language: "en",
      }

      setSettings(defaultSettings)
      localStorage.setItem("appSettings", JSON.stringify(defaultSettings))

      toast({
        title: "Settings Reset",
        description: "All settings have been reset to default values.",
      })
    }
  }

  const exportSettings = () => {
    const settingsData = {
      settings,
      dailyBudget,
      monthlyBudget,
      exportDate: new Date().toISOString(),
    }

    const content = JSON.stringify(settingsData, null, 2)
    const blob = new Blob([content], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `expense-tracker-settings-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Settings Exported",
      description: "Your settings have been downloaded.",
    })
  }

  const getStorageUsage = () => {
    let totalSize = 0
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        totalSize += localStorage[key].length
      }
    }
    return (totalSize / 1024).toFixed(2) // Convert to KB
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Settings</h2>
        <p className="text-muted-foreground">Customize your expense tracking experience</p>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="budgets">Budgets</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="data">Data & Privacy</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Display Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Select value={settings.currency} onValueChange={(value) => updateSetting("currency", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INR">₹ Indian Rupee (INR)</SelectItem>
                      <SelectItem value="USD">$ US Dollar (USD)</SelectItem>
                      <SelectItem value="EUR">€ Euro (EUR)</SelectItem>
                      <SelectItem value="GBP">£ British Pound (GBP)</SelectItem>
                      <SelectItem value="JPY">¥ Japanese Yen (JPY)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Date Format</Label>
                  <Select value={settings.dateFormat} onValueChange={(value) => updateSetting("dateFormat", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Dark Mode</Label>
                    <p className="text-sm text-muted-foreground">Use dark theme</p>
                  </div>
                  <Switch
                    checked={settings.darkMode}
                    onCheckedChange={(checked) => updateSetting("darkMode", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Compact View</Label>
                    <p className="text-sm text-muted-foreground">Show more items in lists</p>
                  </div>
                  <Switch
                    checked={settings.compactView}
                    onCheckedChange={(checked) => updateSetting("compactView", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show Decimals</Label>
                    <p className="text-sm text-muted-foreground">Display decimal places in amounts</p>
                  </div>
                  <Switch
                    checked={settings.showDecimals}
                    onCheckedChange={(checked) => updateSetting("showDecimals", checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Default Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Default Category</Label>
                <Select
                  value={settings.defaultCategory}
                  onValueChange={(value) => updateSetting("defaultCategory", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Food & Dining">Food & Dining</SelectItem>
                    <SelectItem value="Transportation">Transportation</SelectItem>
                    <SelectItem value="Shopping">Shopping</SelectItem>
                    <SelectItem value="Entertainment">Entertainment</SelectItem>
                    <SelectItem value="Bills & Utilities">Bills & Utilities</SelectItem>
                    <SelectItem value="Healthcare">Healthcare</SelectItem>
                    <SelectItem value="Travel">Travel</SelectItem>
                    <SelectItem value="Education">Education</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="budgets" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Budget Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Daily Budget (₹)</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={dailyBudget}
                      onChange={(e) => setDailyBudget(e.target.value)}
                    />
                    <Button onClick={() => saveBudget("daily")} variant="outline">
                      Save
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Monthly Budget (₹)</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={monthlyBudget}
                      onChange={(e) => setMonthlyBudget(e.target.value)}
                    />
                    <Button onClick={() => saveBudget("monthly")} variant="outline">
                      Save
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Budget Warnings</Label>
                    <p className="text-sm text-muted-foreground">Alert when approaching budget limits</p>
                  </div>
                  <Switch
                    checked={settings.budgetWarnings}
                    onCheckedChange={(checked) => updateSetting("budgetWarnings", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Daily Budget Alerts</Label>
                    <p className="text-sm text-muted-foreground">Notify when daily budget is exceeded</p>
                  </div>
                  <Switch
                    checked={settings.dailyBudgetAlert}
                    onCheckedChange={(checked) => updateSetting("dailyBudgetAlert", checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Weekly Reports</Label>
                    <p className="text-sm text-muted-foreground">Receive weekly spending summaries</p>
                  </div>
                  <Switch
                    checked={settings.weeklyReports}
                    onCheckedChange={(checked) => updateSetting("weeklyReports", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Monthly Reports</Label>
                    <p className="text-sm text-muted-foreground">Receive monthly financial reports</p>
                  </div>
                  <Switch
                    checked={settings.monthlyReports}
                    onCheckedChange={(checked) => updateSetting("monthlyReports", checked)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Daily Reminder Time</Label>
                  <Input
                    type="time"
                    value={settings.reminderTime}
                    onChange={(e) => updateSetting("reminderTime", e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">Time to remind you to log your expenses</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Data Management
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">{expenses.length}</div>
                  <p className="text-sm text-muted-foreground">Total Expenses</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{getStorageUsage()} KB</div>
                  <p className="text-sm text-muted-foreground">Storage Used</p>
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
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Auto Backup</Label>
                    <p className="text-sm text-muted-foreground">Automatically backup data weekly</p>
                  </div>
                  <Switch
                    checked={settings.autoBackup}
                    onCheckedChange={(checked) => updateSetting("autoBackup", checked)}
                  />
                </div>

                <div className="flex gap-2">
                  <Button onClick={exportSettings} variant="outline" className="flex-1 bg-transparent">
                    <Settings className="h-4 w-4 mr-2" />
                    Export Settings
                  </Button>
                  <Button onClick={resetSettings} variant="outline" className="flex-1 bg-transparent">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Reset Settings
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-destructive/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                Danger Zone
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium">Clear All Data</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    This will permanently delete all your expenses, categories, savings, and settings. This action
                    cannot be undone.
                  </p>
                  <Button onClick={clearAllData} variant="destructive">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear All Data
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Privacy & Security
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                  <h4 className="font-medium text-green-900 dark:text-green-100 mb-2">Your Data is Safe</h4>
                  <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
                    <li>• All data is stored locally on your device</li>
                    <li>• No data is sent to external servers</li>
                    <li>• You have full control over your information</li>
                    <li>• Data can be exported or deleted at any time</li>
                  </ul>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="secondary">Local Storage</Badge>
                  <Badge variant="secondary">No Tracking</Badge>
                  <Badge variant="secondary">Privacy First</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
