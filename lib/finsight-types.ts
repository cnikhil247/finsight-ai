export interface UserData {
  name: string
  age: number | null
  monthlyIncome: string
  primaryGoal: string
  investmentHorizon: number
  riskAppetite: string
}

export interface Holding {
  id: string
  name: string
  type: string
  amount: number
}

export interface CategoryScore {
  name: string
  status: 'good' | 'warning' | 'poor'
}

export interface HealthScore {
  score: number
  label: string
  categories: CategoryScore[]
}

export interface Recommendation {
  title: string
  explanation: string
  type: 'positive' | 'caution'
}

export type Screen = 'onboarding' | 'portfolio' | 'health-score' | 'recommendations'
