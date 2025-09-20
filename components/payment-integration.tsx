"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { CreditCard, Smartphone, Shield, CheckCircle, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function PaymentIntegration() {
  const [amount, setAmount] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const { toast } = useToast()

  const handleGooglePayment = async () => {
    if (!amount || Number.parseFloat(amount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount greater than 0.",
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)

    // Simulate Google Pay processing
    setTimeout(() => {
      setIsProcessing(false)
      setAmount("")

      toast({
        title: "Payment Successful",
        description: `Google Pay transaction of $${Number.parseFloat(amount).toFixed(2)} completed successfully!`,
        className: "bg-success text-success-foreground",
      })
    }, 2000)
  }

  const paymentMethods = [
    {
      name: "Google Pay",
      icon: <Smartphone className="h-5 w-5" />,
      status: "Available",
      description: "Quick and secure payments with Google Pay",
    },
    {
      name: "Credit Card",
      icon: <CreditCard className="h-5 w-5" />,
      status: "Coming Soon",
      description: "Direct credit card payments",
    },
    {
      name: "Bank Transfer",
      icon: <Shield className="h-5 w-5" />,
      status: "Coming Soon",
      description: "Secure bank-to-bank transfers",
    },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-accent" />
            Payment Integration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-900 dark:text-blue-100">Demo Mode</h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                    This is a placeholder implementation. In a production app, you would integrate with real payment
                    processors like Google Pay API, Stripe, or PayPal.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              {paymentMethods.map((method) => (
                <div key={method.name} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {method.icon}
                    <div>
                      <h4 className="font-medium">{method.name}</h4>
                      <p className="text-sm text-muted-foreground">{method.description}</p>
                    </div>
                  </div>
                  <Badge
                    variant={method.status === "Available" ? "default" : "secondary"}
                    className={method.status === "Available" ? "bg-success text-success-foreground" : ""}
                  >
                    {method.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-accent" />
            Google Pay Demo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="payment-amount">Amount</Label>
              <Input
                id="payment-amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="text-lg"
                disabled={isProcessing}
              />
            </div>

            <Button
              onClick={handleGooglePayment}
              disabled={isProcessing}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <Smartphone className="h-4 w-4 mr-2" />
                  Pay with Google Pay
                </>
              )}
            </Button>

            <div className="text-xs text-muted-foreground text-center">
              This is a demo button that simulates a Google Pay transaction
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-accent" />
            Security Features
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-4 w-4 text-success" />
              <span className="text-sm">End-to-end encryption for all transactions</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-4 w-4 text-success" />
              <span className="text-sm">PCI DSS compliant payment processing</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-4 w-4 text-success" />
              <span className="text-sm">Fraud detection and prevention</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-4 w-4 text-success" />
              <span className="text-sm">Secure tokenization of payment data</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
