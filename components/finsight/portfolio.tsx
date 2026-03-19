"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Holding } from "@/lib/finsight-types"
import { Plus, Trash2, Wallet } from "lucide-react"

interface PortfolioProps {
  holdings: Holding[]
  onUpdate: (holdings: Holding[]) => void
  onAnalyse: () => void
}

const holdingTypes = [
  { value: "equity-mf", label: "Equity MF" },
  { value: "debt-mf", label: "Debt MF" },
  { value: "stocks", label: "Stocks" },
  { value: "gold", label: "Gold" },
  { value: "fd", label: "FD" },
  { value: "crypto", label: "Crypto" },
  { value: "other", label: "Other" },
]

function formatCurrency(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} L`
  }
  return `₹${amount.toLocaleString("en-IN")}`
}

export function Portfolio({ holdings, onUpdate, onAnalyse }: PortfolioProps) {
  const [newHolding, setNewHolding] = useState({
    name: "",
    type: "",
    amount: "",
  })

  const totalValue = holdings.reduce((sum, h) => sum + h.amount, 0)

  const addHolding = () => {
    if (!newHolding.name || !newHolding.type || !newHolding.amount) return

    const holding: Holding = {
      id: crypto.randomUUID(),
      name: newHolding.name,
      type: newHolding.type,
      amount: parseFloat(newHolding.amount),
    }

    onUpdate([...holdings, holding])
    setNewHolding({ name: "", type: "", amount: "" })
  }

  const removeHolding = (id: string) => {
    onUpdate(holdings.filter((h) => h.id !== id))
  }

  const getTypeLabel = (value: string) => {
    return holdingTypes.find((t) => t.value === value)?.label || value
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col">
      <div className="flex-1 px-4 py-6">
        <div className="mx-auto max-w-lg space-y-6">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-2xl font-semibold text-navy">What do you currently hold?</h1>
            <p className="mt-2 text-muted-foreground">Add your investments to get a personalized analysis</p>
          </div>

          {/* Add Holding Form */}
          <Card className="border-2 border-dashed border-border">
            <CardContent className="space-y-4 pt-6">
              <Input
                placeholder="Investment name (e.g., Axis Bluechip Fund)"
                value={newHolding.name}
                onChange={(e) => setNewHolding({ ...newHolding, name: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-3">
                <Select
                  value={newHolding.type}
                  onValueChange={(value) => setNewHolding({ ...newHolding, type: value })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {holdingTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  placeholder="Amount (₹)"
                  value={newHolding.amount}
                  onChange={(e) => setNewHolding({ ...newHolding, amount: e.target.value })}
                />
              </div>
              <Button
                onClick={addHolding}
                variant="outline"
                className="w-full border-emerald text-emerald hover:bg-emerald-light hover:text-emerald"
                disabled={!newHolding.name || !newHolding.type || !newHolding.amount}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add holding
              </Button>
            </CardContent>
          </Card>

          {/* Holdings List */}
          {holdings.length > 0 && (
            <div className="space-y-3">
              {holdings.map((holding, index) => (
                <Card 
                  key={holding.id} 
                  className="animate-in fade-in-0 slide-in-from-bottom-2"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <CardContent className="flex items-center justify-between py-4">
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-foreground truncate">{holding.name}</div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="rounded-full bg-secondary px-2 py-0.5 text-xs">
                          {getTypeLabel(holding.type)}
                        </span>
                        <span>{formatCurrency(holding.amount)}</span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeHolding(holding.id)}
                      className="shrink-0 text-muted-foreground hover:text-red"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Empty State */}
          {holdings.length === 0 && (
            <div className="py-12 text-center">
              <Wallet className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <p className="mt-4 text-muted-foreground">No holdings added yet</p>
              <p className="text-sm text-muted-foreground">Add your investments above to get started</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 border-t bg-background px-4 py-4">
        <div className="mx-auto max-w-lg">
          {holdings.length > 0 && (
            <div className="mb-4 flex items-center justify-between rounded-lg bg-secondary p-3">
              <span className="text-sm text-muted-foreground">Total portfolio value</span>
              <span className="text-lg font-semibold text-navy">{formatCurrency(totalValue)}</span>
            </div>
          )}
          <Button
            onClick={onAnalyse}
            disabled={holdings.length === 0}
            className="h-12 w-full bg-navy text-base font-semibold hover:bg-navy/90"
          >
            Analyse my portfolio
          </Button>
        </div>
      </div>
    </div>
  )
}
