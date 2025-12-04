"use client"

import { Skeleton } from "@/components/ui/skeleton"
import SummaryCards from "./summary-cards"
import ChartsSection from "./charts-section"
import DataTable from "./data-table"

interface DashboardContentProps {
  locality: string | null
  isLoading: boolean
  analysis: any
}

export default function DashboardContent({ locality, isLoading, analysis }: DashboardContentProps) {
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Skeleton loading structure */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-20 rounded-lg mb-8" /> {/* Skeleton for Summary Text */}
        <Skeleton className="h-96 rounded-lg mb-8" /> {/* Skeleton for Charts */}
        <Skeleton className="h-64 rounded-lg mb-8" /> {/* Skeleton for Table */}
      </div>
    )
  }

  // Check if analysis data exists OR if the backend returned a specific error structure
  if (!analysis || analysis.error || analysis.summary.description.includes("Locality not found")) {
    const errorMessage = analysis?.error || analysis?.summary?.description || `No data found for ${locality}.`;
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center bg-card rounded-lg mt-8">
        <p className="text-xl text-red-500 font-semibold mb-4">Analysis Failed</p>
        <p className="text-muted-foreground">{errorMessage}</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* 1. Summary Cards (NaN fix relies on fixing keys inside SummaryCards.tsx) */}
      <SummaryCards data={analysis.summary} />

      {/* 2. LLM Summary Text (The short natural-language summary) */}
      <div className="bg-card p-6 rounded-xl shadow-lg mb-8 border border-border">
        <h2 className="text-xl font-bold mb-2 text-primary">Key Market Summary</h2>
        <p className="text-foreground whitespace-pre-line">{analysis.summary.description}</p>
      </div>

      {/* 3. Charts Section (Empty chart fix relies on fixing keys inside ChartsSection.tsx) */}
      <ChartsSection data={analysis.charts} />

      {/* 4. Data Table (Fixes for NaN depend on DataTable.tsx) */}
      <DataTable data={analysis.table_data} />
      
    </div>
  )
}