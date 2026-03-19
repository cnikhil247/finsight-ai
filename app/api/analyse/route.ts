import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const { userData, holdings } = await req.json()

    const totalAmount = holdings.reduce((sum: number, h: any) => sum + h.amount, 0)

    const holdingsSummary = holdings
      .map((h: any) => `- ${h.name} (${h.type}): ₹${h.amount.toLocaleString("en-IN")}`)
      .join("\n")

    const prompt = `You are FinSight AI, an expert Indian personal finance advisor. Analyse this user's investment portfolio and return a JSON response only — no explanation, no markdown, no preamble.

USER PROFILE:
- Name: ${userData.name || "User"}
- Age: ${userData.age}
- Monthly Income: ${userData.monthlyIncome}
- Primary Goal: ${userData.primaryGoal}
- Investment Horizon: ${userData.investmentHorizon} years
- Risk Appetite: ${userData.riskAppetite}

CURRENT PORTFOLIO (Total: ₹${totalAmount.toLocaleString("en-IN")}):
${holdingsSummary || "No holdings added"}

Return ONLY this JSON structure, nothing else:
{
  "score": <number between 0-100>,
  "label": <"Poor" | "Needs Work" | "Good" | "Excellent">,
  "categories": [
    { "name": "Diversification", "status": <"good" | "warning" | "poor"> },
    { "name": "Equity exposure", "status": <"good" | "warning" | "poor"> },
    { "name": "Risk-age match", "status": <"good" | "warning" | "poor"> },
    { "name": "Emergency fund", "status": <"good" | "warning" | "poor"> }
  ],
  "recommendations": [
    {
      "title": "<short action title>",
      "explanation": "<2 sentence plain-language explanation specific to this user's age, goal, and holdings>",
      "type": <"positive" | "caution">
    }
  ]
}

Rules:
- Give exactly 3-4 recommendations
- Be specific to this user's actual holdings, age, income, and goal
- Use Indian financial context (SIP, MF, ELSS, FD, Nifty 50, etc.)
- Score should reflect true portfolio health, not be artificially high
- label must match score: 0-40 = Poor, 41-60 = Needs Work, 61-80 = Good, 81-100 = Excellent`

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY || "",
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    })

    if (!response.ok) {
      const errorBody = await response.json()
      throw new Error(`Anthropic API error: ${response.status} - ${JSON.stringify(errorBody)}`)
    }

    const data = await response.json()
    const text = data.content[0].text.trim()

    // Strip markdown fences if present
    const clean = text.replace(/```json|```/g, "").trim()
    const result = JSON.parse(clean)

    return NextResponse.json(result)
  } catch (error) {
    console.error("Analysis error:", error)
    return NextResponse.json(
      { error: "Failed to analyse portfolio. Please try again." },
      { status: 500 }
    )
  }
}
