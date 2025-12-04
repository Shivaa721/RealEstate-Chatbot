"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

// CORRECTED INTERFACE: Use the camelCase keys and correct name for 'listings'
interface DataTableProps {
  data?: Array<{
    propertyType: string // Was property_type
    avgPrice: number // Was avg_price
    listings: number // Was count
    trend: string // This key is correct for the trend string
    demand: string // This key is correct for the demand string
  }>
}

export default function DataTable({ data }: DataTableProps) {
  // NOTE: Default data is kept, but the access paths must use the corrected interface
  const defaultData = [
    { propertyType: "Studio", avgPrice: 420000, listings: 156, trend: "+8.2%", demand: "High" },
    { propertyType: "1 BHK", avgPrice: 550000, listings: 234, trend: "+12.5%", demand: "Very High" },
    { propertyType: "2 BHK", avgPrice: 720000, listings: 189, trend: "+10.3%", demand: "High" },
    { propertyType: "3 BHK", avgPrice: 950000, listings: 98, trend: "+5.7%", demand: "Medium" },
    { propertyType: "Commercial", avgPrice: 1200000, listings: 45, trend: "+3.2%", demand: "Medium" },
  ]

  // CRITICAL FIX: Ensure we use the corrected interface type for tableData
  const tableData: DataTableProps['data'] = data || defaultData

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-foreground">Market Data by Property Type</CardTitle>
        <CardDescription>Detailed breakdown of local market statistics</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-secondary/30">
                <TableHead className="text-muted-foreground">Property Type</TableHead>
                <TableHead className="text-muted-foreground">Average Price</TableHead>
                <TableHead className="text-muted-foreground">Listings</TableHead>
                <TableHead className="text-muted-foreground">Price Trend</TableHead>
                <TableHead className="text-muted-foreground">Demand Level</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* CRITICAL FIXES: Updated access keys (row.propertyType, row.avgPrice, row.listings) */}
              {tableData.map((row, idx) => (
                <TableRow key={idx} className="border-border hover:bg-secondary/20">
                  <TableCell className="font-medium text-foreground">{row.propertyType}</TableCell>
                  <TableCell className="text-muted-foreground">${(row.avgPrice / 1000).toFixed(0)}K</TableCell>
                  <TableCell className="text-muted-foreground">{row.listings}</TableCell>
                  <TableCell className="text-primary font-semibold">{row.trend}</TableCell>
                  <TableCell>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        row.demand === "Very High"
                          ? "bg-primary/20 text-primary"
                          : row.demand === "High"
                            ? "bg-accent/20 text-accent"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {row.demand}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}