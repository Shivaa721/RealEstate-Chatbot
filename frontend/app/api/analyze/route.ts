import { type NextRequest, NextResponse } from "next/server";

// --- DATA TRANSLATION HELPER FUNCTION ---
// Converts FastAPI's snake_case response into the camelCase structure the v0 components expect.
function formatFastAPIToNextJS(data: any): any {
  if (!data || data.summary.includes("Locality not found")) {
      return { 
          summary: { description: data.summary || 'Locality not found.', locality: data.locality },
          charts: {},
          table_data: [],
      };
  }
  
  // Calculate key metrics for the dashboard cards
  const priceTrendChange = data.price_trend.length > 1 
      ? (data.price_trend[data.price_trend.length - 1].value / data.price_trend[0].value - 1) * 100 
      : 0;
  
  const latestDemand = data.demand_trend.length > 0 
      ? data.demand_trend[data.demand_trend.length - 1].value 
      : 0;

  return {
    // 1. Summary Cards (Data for the small cards at the top)
    summary: {
      // The LLM-generated summary text is passed to the description field
      description: data.summary, 
      averagePrice: data.avg_price_psf,
      priceTrend: priceTrendChange, 
      demandIndex: latestDemand,    
      growthRate: data.total_sales_amount, // Mapped from avg_sales_value in backend
    },
    
    // 2. Charts (Data arrays for chart components)
    charts: {
      // Mapping Price Trend (using 'month' for x-axis label, 'price' for y-axis value)
      priceTrend: data.price_trend.map((p: any) => ({ month: p.year, price: p.value })), 
      
      // Mapping Demand Trend
      demandTrend: data.demand_trend.map((p: any) => ({ month: p.year, demand: p.value })), 
      
      // Price vs Demand
      priceVsDemand: data.price_vs_demand.map((p: any) => ({ month: p.year, price: p.price, demand: p.demand })),
    },
    
    // 3. Table Data (Market Data by Property Type)
    table_data: data.market_data_by_property_type.map((row: any) => ({
      propertyType: row.property_type,
      avgPrice: row.avg_price_psf,
      listings: row.units_sold, 
      trend: `${(row.total_supply / row.units_sold * 100).toFixed(0)}% supply`, // Example supply string
      demand: row.units_sold > 500 ? 'Very High' : (row.units_sold > 100 ? 'Medium' : 'Low'), // Simple demand classification
    })),
  };
}
// --- END DATA TRANSLATION HELPER FUNCTION ---

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const locality = body.locality;

    if (!locality) {
      return NextResponse.json({ error: "Locality is required" }, { status: 400 });
    }

    const djangoApiUrl = process.env.DJANGO_API_URL;

    if (djangoApiUrl) {
      try {
        // 1. Call the external FastAPI backend
        const djangoResponse = await fetch(`${djangoApiUrl}/api/analyze`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // CRITICAL: Send the query using the key 'query' that FastAPI expects
          body: JSON.stringify({ query: locality }),
        });

        const data = await djangoResponse.json();

        // 2. Handle FastAPI errors or missing data gracefully
        if (!djangoResponse.ok || data.error || data.summary.includes("Locality not found")) {
             console.error("FastAPI Error/Locality Not Found:", data.summary || "Unknown error");
             return NextResponse.json({ error: data.summary || "Backend analysis failed." }, { status: 404 });
        }

        // 3. CRITICAL: Format and return the successful data
        return NextResponse.json(formatFastAPIToNextJS(data));

      } catch (fetchError: any) {
        console.error("Failed to reach FastAPI API:", fetchError.message);
        return NextResponse.json({ error: "Analysis service unavailable. Check backend server." }, { status: 503 });
      }
    } else {
      return NextResponse.json({ error: "Backend API URL not configured." }, { status: 500 });
    }
  } catch (error) {
    console.error("[v0] API Error:", error);
    return NextResponse.json({ error: "Failed to analyze locality" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
    // Disable GET as the analysis is done via POST from the landing page
    return NextResponse.json({ error: "GET analysis is disabled. Use POST from the landing page." }, { status: 405 });
}