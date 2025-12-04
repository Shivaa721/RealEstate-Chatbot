from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .models import AnalysisRequest, AnalysisResponse, Point, PriceDemandPoint, PropertyTypeRow
from .analysis import analyze_locality
from .llm_client import generate_summary
from starlette.concurrency import run_in_threadpool # Import for async LLM call

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"status": "Backend is running!"}

@app.post("/api/analyze", response_model=AnalysisResponse)
async def analyze(req: AnalysisRequest):
    # Run the expensive pandas data analysis synchronously
    base = await run_in_threadpool(analyze_locality, req.query)

    if "error" in base:
        # Return error as a successful response model but with the error string in summary field
        return AnalysisResponse(
            locality=base.get("locality", req.query),
            summary=base["error"],
            total_sales_amount=None,
            total_units_sold=None,
            avg_price_psf=None,
            total_supply_units=None,
            price_trend=[],
            demand_trend=[],
            price_vs_demand=[],
            market_data_by_property_type=[],
        )

    # Run the LLM call asynchronously as it is I/O bound
    summary = await run_in_threadpool(generate_summary, base["locality"], base)

    return AnalysisResponse(
        locality=base["locality"],
        summary=summary,
        
        # CRITICAL FIX: Mapping analysis.py output keys to AnalysisResponse model keys
        total_sales_amount=base["avg_sales_value"], 
        total_units_sold=base["total_demand"],
        avg_price_psf=base["avg_price_psf"],
        total_supply_units=base["total_supply"],
        
        # Mapping dictionaries to Pydantic objects
        price_trend=[Point(**p) for p in base["price_trend"]],
        demand_trend=[Point(**p) for p in base["demand_trend"]],
        price_vs_demand=[PriceDemandPoint(**p) for p in base["price_vs_demand"]],
        market_data_by_property_type=[
            PropertyTypeRow(**row) for row in base["market_data_by_property_type"]
        ],
    )