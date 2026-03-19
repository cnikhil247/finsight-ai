"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import type { HealthScore as HealthScoreType, Holding, UserData } from "@/lib/finsight-types"
import { Button } from "@/components/ui/button"

interface HealthScoreProps {
  userData: UserData
  holdings: Holding[]
  onContinue: (score: HealthScoreType) => void
}

async function analyzePortfolioWithAI(userData: UserData, holdings: Holding[]): Promise<HealthScoreType> {
  const response = await fetch("/api/analyse", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userData, holdings }),
  })

  if (!response.ok) {
    throw new Error("Failed to analyse portfolio")
  }

  const data = await response.json()
  return data as HealthScoreType
}

function CircularProgress({ score, isAnimating }: { score: number; isAnimating: boolean }) {
  const [displayScore, setDisplayScore] = useState(0)
  const circumference = 2 * Math.PI * 45

  useEffect(() => {
    if (!isAnimating) return

    const duration = 1500
    const startTime = Date.now()

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayScore(Math.round(score * eased))

      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }

    requestAnimationFrame(animate)
  }, [score, isAnimating])

  const offset = circumference - (displayScore / 100) * circumference

  return (
    <div className="relative h-48 w-48">
      <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-secondary"
        />
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          className="text-emerald transition-all duration-100"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold text-navy">{displayScore}</span>
        <span className="text-sm text-muted-foreground">out of 100</span>
      </div>
    </div>
  )
}

function LoadingAnimation() {
  const [loadingText, setLoadingText] = useState("Analysing your portfolio…")

  useEffect(() => {
    const messages = [
      "Analysing your portfolio…",
      "Checking risk-age match…",
      "Evaluating diversification…",
      "Generating recommendations…",
    ]
    let index = 0
    const interval = setInterval(() => {
      index = (index + 1) % messages.length
      setLoadingText(messages[index])
    }, 1800)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col items-center justify-center px-4">
      <div className="relative h-32 w-32">
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-secondary border-t-emerald" />
        <div className="absolute inset-4 animate-pulse rounded-full bg-emerald-light" />
        <div className="absolute inset-12 rounded-full bg-emerald" />
      </div>
      <p className="mt-8 text-lg font-medium text-navy transition-all duration-500">
        FinSight AI is {loadingText}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">This will only take a moment</p>
    </div>
  )
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col items-center justify-center px-4 text-center">
      <div className="rounded-full bg-red-light p-4 mb-4">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-500">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      </div>
      <p className="text-lg font-medium text-navy mb-2">Analysis failed</p>
      <p className="text-sm text-muted-foreground mb-6">Something went wrong while analysing your portfolio. Please try again.</p>
      <Button onClick={onRetry} className="bg-navy text-white hover:bg-navy/90">
        Try again
      </Button>
    </div>
  )
}

export function HealthScore({ userData, holdings, onContinue }: HealthScoreProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [isAnimating, setIsAnimating] = useState(false)
  const [healthScore, setHealthScore] = useState<HealthScoreType | null>(null)
  const [error, setError] = useState(false)

  const runAnalysis = async () => {
    setIsLoading(true)
    setError(false)
    setHealthScore(null)

    try {
      const score = await analyzePortfolioWithAI(userData, holdings)
      setHealthScore(score)
      setIsLoading(false)
      setTimeout(() => setIsAnimating(true), 100)
    } catch (err) {
      console.error(err)
      setIsLoading(false)
      setError(true)
    }
  }

  useEffect(() => {
    runAnalysis()
  }, [])

  if (isLoading) return <LoadingAnimation />
  if (error) return <ErrorState onRetry={runAnalysis} />
  if (!healthScore) return null

  const statusColors = {
    good: "bg-emerald text-white",
    warning: "bg-amber text-white",
    poor: "bg-red-500 text-white",
  }

  const statusLabels = {
    good: "Good",
    warning: "Warning",
    poor: "Poor",
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col">
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-md space-y-8 text-center animate-in fade-in-0 duration-500">
          <div className="flex flex-col items-center">
            <CircularProgress score={healthScore.score} isAnimating={isAnimating} />
            <div className="mt-4">
              <span className={cn(
                "inline-block rounded-full px-4 py-1.5 text-sm font-medium",
                healthScore.score >= 81 ? "bg-emerald-light text-emerald" :
                healthScore.score >= 61 ? "bg-emerald-light text-emerald" :
                healthScore.score >= 41 ? "bg-amber-light text-amber" :
                "bg-red-light text-red-500"
              )}>
                {healthScore.label}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {healthScore.categories.map((category, index) => (
              <div
                key={category.name}
                className="flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 animate-in fade-in-0 slide-in-from-bottom-2"
                style={{ animationDelay: `${500 + index * 100}ms` }}
              >
                <span className="text-sm text-foreground">{category.name}</span>
                <span className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-medium",
                  statusColors[category.status]
                )}>
                  {statusLabels[category.status]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 border-t bg-background px-4 py-4">
        <div className="mx-auto max-w-md">
          <Button
            onClick={() => onContinue(healthScore)}
            className="h-12 w-full bg-navy text-base font-semibold hover:bg-navy/90"
          >
            See recommendations →
          </Button>
        </div>
      </div>
    </div>
  )
}
