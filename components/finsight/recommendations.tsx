"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { HealthScore, Holding, Recommendation, UserData } from "@/lib/finsight-types"
import { MessageCircle, Send, ArrowRight } from "lucide-react"

interface RecommendationsProps {
  userData: UserData
  holdings: Holding[]
  healthScore: HealthScore
}

// Generate recommendations based on analysis
function generateRecommendations(userData: UserData, holdings: Holding[], healthScore: HealthScore): Recommendation[] {
  const recommendations: Recommendation[] = []
  const totalValue = holdings.reduce((sum, h) => sum + h.amount, 0)
  const equityHoldings = holdings.filter(h => h.type === "equity-mf" || h.type === "stocks")
  const equityValue = equityHoldings.reduce((sum, h) => sum + h.amount, 0)
  const equityPercentage = totalValue > 0 ? (equityValue / totalValue) * 100 : 0
  const idealEquity = Math.max(20, 100 - (userData.age || 30))

  // Check diversification
  const diversification = healthScore.categories.find(c => c.name === "Diversification")
  if (diversification?.status !== "good") {
    const uniqueTypes = new Set(holdings.map(h => h.type)).size
    recommendations.push({
      title: "Diversify your portfolio",
      explanation: `You currently have ${uniqueTypes} asset type${uniqueTypes !== 1 ? 's' : ''}. Consider adding different asset classes like international funds, gold, or bonds to reduce risk.`,
      type: "caution",
    })
  }

  // Check equity exposure
  const equityCategory = healthScore.categories.find(c => c.name === "Equity exposure")
  if (equityCategory?.status !== "good") {
    if (equityPercentage < idealEquity) {
      recommendations.push({
        title: `Increase equity to ${Math.round(idealEquity)}%`,
        explanation: `At ${userData.age || 30} years, you can afford to take more risk. Your current equity allocation is ${Math.round(equityPercentage)}%. Consider moving some debt to equity funds.`,
        type: "positive",
      })
    } else {
      recommendations.push({
        title: `Reduce equity to ${Math.round(idealEquity)}%`,
        explanation: `Your current equity allocation of ${Math.round(equityPercentage)}% is higher than recommended for your age. Consider rebalancing to debt funds.`,
        type: "caution",
      })
    }
  }

  // Check emergency fund
  const emergencyFund = healthScore.categories.find(c => c.name === "Emergency fund")
  if (emergencyFund?.status !== "good") {
    recommendations.push({
      title: "Build an emergency fund",
      explanation: "Keep 3-6 months of expenses in liquid funds or FDs. This protects your investments from unexpected withdrawals.",
      type: "caution",
    })
  }

  // Add positive recommendation if score is good
  if (healthScore.score >= 65) {
    recommendations.push({
      title: "Keep up the SIP discipline",
      explanation: "Your portfolio shows good investing habits. Continue your systematic investments to benefit from rupee cost averaging.",
      type: "positive",
    })
  }

  // Add goal-specific recommendation
  if (userData.primaryGoal === "retire") {
    recommendations.push({
      title: "Consider NPS for tax benefits",
      explanation: "National Pension System offers additional ₹50,000 tax deduction under 80CCD(1B) and helps build a retirement corpus.",
      type: "positive",
    })
  }

  return recommendations.slice(0, 4)
}

export function Recommendations({ userData, holdings, healthScore }: RecommendationsProps) {
  const [showInput, setShowInput] = useState(false)
  const [question, setQuestion] = useState("")
  const [chatHistory, setChatHistory] = useState<Array<{ role: "user" | "assistant"; content: string }>>([])

  const recommendations = generateRecommendations(userData, holdings, healthScore)

  const handleSendQuestion = () => {
    if (!question.trim()) return

    setChatHistory([
      ...chatHistory,
      { role: "user", content: question },
      { 
        role: "assistant", 
        content: `Based on your portfolio and ${userData.age} year age profile, here's my suggestion: ${
          question.toLowerCase().includes("sip") 
            ? "A monthly SIP of ₹5,000-10,000 in a diversified equity fund would be a good starting point given your income range."
            : question.toLowerCase().includes("tax")
            ? "Consider ELSS funds for tax savings under Section 80C. They have a shorter 3-year lock-in compared to other options."
            : "I'd recommend reviewing your asset allocation quarterly and rebalancing if any category deviates more than 5% from your target."
        }`,
      },
    ])
    setQuestion("")
  }

  return (
    <div className="min-h-[calc(100vh-64px)] px-4 py-6">
      <div className="mx-auto max-w-lg space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-navy">What to do next</h1>
          <p className="mt-2 text-muted-foreground">
            Personalized recommendations for {userData.name}, {userData.age} years
          </p>
        </div>

        {/* Recommendation Cards */}
        <div className="space-y-3">
          {recommendations.map((rec, index) => (
            <Card
              key={index}
              className={cn(
                "overflow-hidden animate-in fade-in-0 slide-in-from-bottom-2",
                "border-l-4",
                rec.type === "positive" ? "border-l-emerald" : "border-l-amber"
              )}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="py-4">
                <div className="flex items-start gap-3">
                  <ArrowRight className={cn(
                    "mt-0.5 h-5 w-5 shrink-0",
                    rec.type === "positive" ? "text-emerald" : "text-amber"
                  )} />
                  <div>
                    <h3 className="font-semibold text-foreground">{rec.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{rec.explanation}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Chat History */}
        {chatHistory.length > 0 && (
          <div className="space-y-3 pt-4">
            {chatHistory.map((msg, index) => (
              <div
                key={index}
                className={cn(
                  "rounded-lg p-3 animate-in fade-in-0 slide-in-from-bottom-2",
                  msg.role === "user" 
                    ? "ml-8 bg-navy text-white" 
                    : "mr-8 bg-emerald-light text-navy"
                )}
              >
                <p className="text-sm leading-relaxed">{msg.content}</p>
              </div>
            ))}
          </div>
        )}

        {/* Follow-up Question */}
        <div className="pt-4">
          {!showInput ? (
            <Button
              onClick={() => setShowInput(true)}
              variant="outline"
              className="w-full border-emerald text-emerald hover:bg-emerald-light hover:text-emerald"
            >
              <MessageCircle className="mr-2 h-4 w-4" />
              Ask a follow-up question
            </Button>
          ) : (
            <div className="flex gap-2 animate-in fade-in-0 slide-in-from-bottom-2">
              <Input
                placeholder="Ask anything about your portfolio..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendQuestion()}
                className="flex-1"
              />
              <Button
                onClick={handleSendQuestion}
                disabled={!question.trim()}
                className="bg-emerald hover:bg-emerald/90"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="pt-8 text-center text-xs text-muted-foreground">
          This is educational content only. Please consult a SEBI-registered advisor before making investment decisions.
        </p>
      </div>
    </div>
  )
}
