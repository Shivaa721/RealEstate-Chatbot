"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function LandingPage() {
  const [locality, setLocality] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleAnalyze = async () => {
    if (!locality.trim()) return

    setIsLoading(true)
    try {
      // Call your Django backend API
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locality }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to analyze locality")
      }

      const data = await response.json()

      if (data && data.summary) {
        localStorage.setItem("analysisData", JSON.stringify(data))
        router.push(`/dashboard?locality=${encodeURIComponent(locality)}`)
      } else {
        throw new Error("Invalid response format")
      }
    } catch (error) {
      console.error("[v0] Analysis Error:", error)
      alert(error instanceof Error ? error.message : "Failed to connect to analysis service.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isLoading) {
      handleAnalyze()
    }
  }

  return (
    <div className="gradient-accent-bg min-h-screen flex items-center justify-center px-4">
      {/* Background gradient accent elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl opacity-30 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-gradient-to-tr from-accent/20 to-transparent rounded-full blur-3xl opacity-20 pointer-events-none" />

      <div className="relative z-10 max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-balance mb-4 bg-gradient-to-br from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent">
            Real Estate Analysis
          </h1>
          <p className="text-lg text-muted-foreground text-balance">
            Discover comprehensive market insights, trends, and investment potential for any locality
          </p>
        </div>

        {/* Query Input Section */}
        <div className="bg-card border border-border rounded-xl p-8 backdrop-blur-sm">
          <div className="flex flex-col gap-4">
            <Input
              type="text"
              placeholder="Enter locality name (e.g., Wakad, Akurdi, Aundh)..."
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
              className="bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground text-base py-3 px-4"
            />

            <Button
              onClick={handleAnalyze}
              disabled={isLoading || !locality.trim()}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 rounded-lg transition-all"
              size="lg"
            >
              {isLoading ? "Analyzing..." : "Analyze Market"}
            </Button>
          </div>

          {/* Info text */}
          <p className="text-sm text-muted-foreground mt-6 text-center">
            Get instant analysis including price trends, demand patterns, and market insights
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-8">Powered by AI-driven real estate analytics</p>
      </div>
    </div>
  )
}
