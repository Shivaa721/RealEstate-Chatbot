"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, DollarSign, BarChart3 } from "lucide-react"

// CORRECTED: Use camelCase keys to match the output of the API proxy (route.ts)
interface SummaryCardProps {
  data?: {
    averagePrice?: number // Was avg_price
    priceTrend?: number   // Was price_trend
    demandIndex?: number  // Was demand_index
    growthRate?: number   // Was growth_rate
    // description: string is in here but not used by cards directly
  }
}

export default function SummaryCards({ data }: SummaryCardProps) {
  // Fallback data for testing/default if API is completely unavailable
  const defaultData = {
    averagePrice: 550000,
    priceTrend: 12.5,
    demandIndex: 85,
    growthRate: 8.3,
  }

  // Use the data prop, which contains the 'summary' object from the API proxy
  const stats = data || defaultData

  // --- Card Data Setup ---
  const cards = [
    {
      title: "Average Price",
      // Use stats.averagePrice
      value: `$${(stats.averagePrice / 1000).toFixed(0)}K`,
      description: "Current market average",
      icon: DollarSign,
      trend: stats.priceTrend > 0 ? "up" : "down",
    },
    {
      title: "Price Trend",
      // Use stats.priceTrend
      value: `${Math.abs(stats.priceTrend).toFixed(1)}%`,
      description: stats.priceTrend > 0 ? "Appreciation" : "Depreciation",
      icon: TrendingUp,
      trend: stats.priceTrend > 0 ? "up" : "down",
    },
    {
      title: "Demand Index",
      // Use stats.demandIndex
      value: `${stats.demandIndex.toFixed(0)}/100`, // Fixed toFixed(0) for safety
      description: "Market demand level",
      icon: BarChart3,
      trend: stats.demandIndex > 50 ? "up" : "down",
    },
    {
      title: "Growth Rate",
      // Use stats.growthRate
      value: `${stats.growthRate.toFixed(1)}%`, // Fixed toFixed(1) for safety
      description: "YoY growth projection",
      icon: TrendingUp,
      trend: stats.growthRate > 0 ? "up" : "down",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {cards.map((card, idx) => {
        const Icon = card.icon
        const isUp = card.trend === "up"

        return (
          <Card key={idx} className="bg-card border-border hover:border-primary/50 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              {/* Use the correct color based on trend */}
              <Icon className={`w-4 h-4 ${isUp ? "text-primary" : "text-destructive"}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{card.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{card.description}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}