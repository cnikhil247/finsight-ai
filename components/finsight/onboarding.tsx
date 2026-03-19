"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { UserData } from "@/lib/finsight-types"
import { TrendingUp, Home, Clock, GraduationCap, Shield, Scale, Flame } from "lucide-react"

interface OnboardingProps {
  userData: UserData
  onUpdate: (data: Partial<UserData>) => void
  onComplete: () => void
}

const goals = [
  { id: "wealth", label: "Build wealth", icon: TrendingUp },
  { id: "home", label: "Buy a home", icon: Home },
  { id: "retire", label: "Retire early", icon: Clock },
  { id: "education", label: "Child's education", icon: GraduationCap },
]

const riskOptions = [
  { id: "conservative", label: "Conservative", icon: Shield, description: "Prefer stability over returns" },
  { id: "moderate", label: "Moderate", icon: Scale, description: "Balanced risk and reward" },
  { id: "aggressive", label: "Aggressive", icon: Flame, description: "Higher risk for higher returns" },
]

export function Onboarding({ userData, onUpdate, onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1)
  const totalSteps = 5

  const canContinue = () => {
    switch (step) {
      case 1:
        return userData.name.trim().length > 0
      case 2:
        return userData.age !== null && userData.age > 0
      case 3:
        return userData.monthlyIncome !== ""
      case 4:
        return userData.primaryGoal !== ""
      case 5:
        return userData.riskAppetite !== ""
      default:
        return false
    }
  }

  const handleContinue = () => {
    if (step < totalSteps) {
      setStep(step + 1)
    } else {
      onComplete()
    }
  }

  const progressPercentage = (step / totalSteps) * 100

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col">
      {/* Progress Bar */}
      <div className="px-4 py-6">
        <div className="mx-auto max-w-md">
          <div className="mb-2 flex justify-between text-sm text-muted-foreground">
            <span>Step {step} of {totalSteps}</span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>
          <Progress 
            value={progressPercentage} 
            className="h-2 bg-secondary [&>div]:bg-emerald" 
          />
        </div>
      </div>

      {/* Question Content */}
      <div className="flex flex-1 items-center justify-center px-4 pb-8">
        <div className="w-full max-w-md animate-in fade-in-0 slide-in-from-bottom-4 duration-300">
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-2 text-center">
                <h2 className="text-2xl font-semibold text-navy">{"What's your name?"}</h2>
                <p className="text-muted-foreground">{"We'll use this to personalize your experience"}</p>
              </div>
              <Input
                type="text"
                placeholder="Enter your name"
                value={userData.name}
                onChange={(e) => onUpdate({ name: e.target.value })}
                className="h-12 text-center text-lg"
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-2 text-center">
                <h2 className="text-2xl font-semibold text-navy">How old are you?</h2>
                <p className="text-muted-foreground">Your age helps us tailor investment advice</p>
              </div>
              <Input
                type="number"
                placeholder="Enter your age"
                value={userData.age ?? ""}
                onChange={(e) => onUpdate({ age: e.target.value ? parseInt(e.target.value) : null })}
                className="h-12 text-center text-lg"
                min={18}
                max={100}
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="space-y-2 text-center">
                <h2 className="text-2xl font-semibold text-navy">Monthly income range?</h2>
                <p className="text-muted-foreground">This helps us understand your investment capacity</p>
              </div>
              <Select
                value={userData.monthlyIncome}
                onValueChange={(value) => onUpdate({ monthlyIncome: value })}
              >
                <SelectTrigger className="h-12 w-full text-base">
                  <SelectValue placeholder="Select your income range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="below-50k">Below ₹50,000</SelectItem>
                  <SelectItem value="50k-1.5l">₹50,000 - ₹1.5 Lakh</SelectItem>
                  <SelectItem value="1.5l-5l">₹1.5 Lakh - ₹5 Lakh</SelectItem>
                  <SelectItem value="above-5l">Above ₹5 Lakh</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="space-y-2 text-center">
                <h2 className="text-2xl font-semibold text-navy">{"What's your primary goal?"}</h2>
                <p className="text-muted-foreground">Choose the goal most important to you</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {goals.map((goal) => {
                  const Icon = goal.icon
                  return (
                    <button
                      key={goal.id}
                      onClick={() => onUpdate({ primaryGoal: goal.id })}
                      className={cn(
                        "flex flex-col items-center gap-3 rounded-xl border-2 p-4 transition-all",
                        userData.primaryGoal === goal.id
                          ? "border-emerald bg-emerald-light"
                          : "border-border bg-card hover:border-emerald/50"
                      )}
                    >
                      <Icon className={cn(
                        "h-8 w-8",
                        userData.primaryGoal === goal.id ? "text-emerald" : "text-muted-foreground"
                      )} />
                      <span className={cn(
                        "text-sm font-medium",
                        userData.primaryGoal === goal.id ? "text-navy" : "text-foreground"
                      )}>
                        {goal.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <div className="space-y-2 text-center">
                <h2 className="text-2xl font-semibold text-navy">Your risk appetite?</h2>
                <p className="text-muted-foreground">How comfortable are you with market volatility?</p>
              </div>
              <div className="space-y-2 mb-8">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Investment horizon</span>
                  <span className="font-medium text-navy">{userData.investmentHorizon} years</span>
                </div>
                <Slider
                  value={[userData.investmentHorizon]}
                  onValueChange={(value) => onUpdate({ investmentHorizon: value[0] })}
                  min={1}
                  max={30}
                  step={1}
                  className="[&>span:first-child]:bg-secondary [&>span:first-child>span]:bg-emerald [&_[data-slot=slider-thumb]]:border-emerald"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>1 year</span>
                  <span>30 years</span>
                </div>
              </div>
              <div className="space-y-3">
                {riskOptions.map((option) => {
                  const Icon = option.icon
                  return (
                    <button
                      key={option.id}
                      onClick={() => onUpdate({ riskAppetite: option.id })}
                      className={cn(
                        "flex w-full items-center gap-4 rounded-xl border-2 p-4 text-left transition-all",
                        userData.riskAppetite === option.id
                          ? "border-emerald bg-emerald-light"
                          : "border-border bg-card hover:border-emerald/50"
                      )}
                    >
                      <Icon className={cn(
                        "h-6 w-6 shrink-0",
                        userData.riskAppetite === option.id ? "text-emerald" : "text-muted-foreground"
                      )} />
                      <div>
                        <div className={cn(
                          "font-medium",
                          userData.riskAppetite === option.id ? "text-navy" : "text-foreground"
                        )}>
                          {option.label}
                        </div>
                        <div className="text-sm text-muted-foreground">{option.description}</div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Continue Button */}
      <div className="sticky bottom-0 border-t bg-background px-4 py-4">
        <div className="mx-auto max-w-md">
          <Button
            onClick={handleContinue}
            disabled={!canContinue()}
            className="h-12 w-full bg-navy text-base font-semibold hover:bg-navy/90"
          >
            {step === totalSteps ? "Get Started" : "Continue"}
          </Button>
        </div>
      </div>
    </div>
  )
}
