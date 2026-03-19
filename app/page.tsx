"use client"

import { useState } from "react"
import { Navbar } from "@/components/finsight/navbar"
import { Onboarding } from "@/components/finsight/onboarding"
import { Portfolio } from "@/components/finsight/portfolio"
import { HealthScore } from "@/components/finsight/health-score"
import { Recommendations } from "@/components/finsight/recommendations"
import type { 
  Screen, 
  UserData, 
  Holding, 
  HealthScore as HealthScoreType 
} from "@/lib/finsight-types"

export default function FinSightApp() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("onboarding")
  const [userData, setUserData] = useState<UserData>({
    name: "",
    age: null,
    monthlyIncome: "",
    primaryGoal: "",
    investmentHorizon: 10,
    riskAppetite: "",
  })
  const [holdings, setHoldings] = useState<Holding[]>([])
  const [healthScore, setHealthScore] = useState<HealthScoreType | null>(null)

  const updateUserData = (data: Partial<UserData>) => {
    setUserData((prev) => ({ ...prev, ...data }))
  }

  const handleOnboardingComplete = () => {
    setCurrentScreen("portfolio")
  }

  const handleAnalyse = () => {
    setCurrentScreen("health-score")
  }

  const handleHealthScoreComplete = (score: HealthScoreType) => {
    setHealthScore(score)
    setCurrentScreen("recommendations")
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main>
        {currentScreen === "onboarding" && (
          <div className="animate-in fade-in-0 duration-300">
            <Onboarding
              userData={userData}
              onUpdate={updateUserData}
              onComplete={handleOnboardingComplete}
            />
          </div>
        )}

        {currentScreen === "portfolio" && (
          <div className="animate-in fade-in-0 duration-300">
            <Portfolio
              holdings={holdings}
              onUpdate={setHoldings}
              onAnalyse={handleAnalyse}
            />
          </div>
        )}

        {currentScreen === "health-score" && (
          <div className="animate-in fade-in-0 duration-300">
            <HealthScore
              userData={userData}
              holdings={holdings}
              onContinue={handleHealthScoreComplete}
            />
          </div>
        )}

        {currentScreen === "recommendations" && healthScore && (
          <div className="animate-in fade-in-0 duration-300">
            <Recommendations
              userData={userData}
              holdings={holdings}
              healthScore={healthScore}
            />
          </div>
        )}
      </main>
    </div>
  )
}
