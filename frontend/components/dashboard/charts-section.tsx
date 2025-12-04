"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
} from "recharts"

// CORRECTED INTERFACE: Use camelCase and the correct comparison name
interface ChartsSectionProps {
  data?: {
    priceTrend?: Array<{ month: string; price: number }> // Was price_trend
    demandTrend?: Array<{ month: string; demand: number }> // Was demand_trend
    priceVsDemand?: Array<{ month: string; price: number; demand: number }> // Was price_demand_comparison
  }
}

export default function ChartsSection({ data }: ChartsSectionProps) {
  // Default mock data for demonstration
  const defaultData = {
    priceTrend: [ // Corrected to priceTrend
      { month: "Jan", price: 520 },
      { month: "Feb", price: 530 },
      { month: "Mar", price: 545 },
      { month: "Apr", price: 555 },
      { month: "May", price: 560 },
      { month: "Jun", price: 575 },
    ],
    demandTrend: [ // Corrected to demandTrend
      { month: "Jan", demand: 65 },
      { month: "Feb", demand: 72 },
      { month: "Mar", demand: 78 },
      { month: "Apr", demand: 82 },
      { month: "May", demand: 88 },
      { month: "Jun", demand: 92 },
    ],
    priceVsDemand: [ // Corrected to priceVsDemand
      { month: "Jan", price: 520, demand: 65 },
      { month: "Feb", price: 530, demand: 72 },
      { month: "Mar", price: 545, demand: 78 },
      { month: "Apr", price: 555, demand: 82 },
      { month: "May", price: 560, demand: 88 },
      { month: "Jun", price: 575, demand: 92 },
    ],
  }

  // CRITICAL FIX: The component MUST use the corrected keys for chartData
  const chartData = data || defaultData

  // Check if data is empty or undefined and use default data if so
  const priceTrendData = chartData.priceTrend || defaultData.priceTrend;
  const demandTrendData = chartData.demandTrend || defaultData.demandTrend;
  const priceVsDemandData = chartData.priceVsDemand || defaultData.priceVsDemand;


  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Price Trend Chart */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Price Trend</CardTitle>
          <CardDescription>Historical price movement over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            {/* CRITICAL FIX: Use the corrected variable name */}
            <LineChart data={priceTrendData}> 
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.18 0 0)" />
              <XAxis dataKey="month" stroke="oklch(0.65 0 0)" />
              <YAxis stroke="oklch(0.65 0 0)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "oklch(0.12 0 0)",
                  border: "1px solid oklch(0.18 0 0)",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "oklch(0.96 0 0)" }}
              />
              <Line
                type="monotone"
                dataKey="price"
                stroke="oklch(0.7 0.22 41.116)"
                strokeWidth={2}
                dot={{ fill: "oklch(0.7 0.22 41.116)", r: 4 }}
                isAnimationActive={true}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Demand Trend Chart */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Demand Trend</CardTitle>
          <CardDescription>Market demand evolution</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            {/* CRITICAL FIX: Use the corrected variable name */}
            <AreaChart data={demandTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.18 0 0)" />
              <XAxis dataKey="month" stroke="oklch(0.65 0 0)" />
              <YAxis stroke="oklch(0.65 0 0)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "oklch(0.12 0 0)",
                  border: "1px solid oklch(0.18 0 0)",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "oklch(0.96 0 0)" }}
              />
              <Area
                type="monotone"
                dataKey="demand"
                stroke="oklch(0.65 0.2 190)"
                fill="oklch(0.65 0.2 190)"
                fillOpacity={0.2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Price vs Demand Comparison */}
      <Card className="bg-card border-border lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-foreground">Price vs Demand Comparison</CardTitle>
          <CardDescription>Correlation between market price and demand</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            {/* CRITICAL FIX: Use the corrected variable name */}
            <ComposedChart data={priceVsDemandData}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.18 0 0)" />
              <XAxis dataKey="month" stroke="oklch(0.65 0 0)" />
              <YAxis yAxisId="left" stroke="oklch(0.65 0 0)" />
              <YAxis yAxisId="right" orientation="right" stroke="oklch(0.65 0 0)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "oklch(0.12 0 0)",
                  border: "1px solid oklch(0.18 0 0)",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "oklch(0.96 0 0)" }}
              />
              <Legend />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="price"
                name="Price (K)"
                stroke="oklch(0.7 0.22 41.116)"
                strokeWidth={2}
                dot={{ fill: "oklch(0.7 0.22 41.116)", r: 3 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="demand"
                name="Demand Index"
                stroke="oklch(0.65 0.2 190)"
                strokeWidth={2}
                dot={{ fill: "oklch(0.65 0.2 190)", r: 3 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}