# app/models.py
from pydantic import BaseModel
from typing import List, Optional

class AnalysisRequest(BaseModel):
    query: str

class Point(BaseModel):
    year: int
    value: float

class PriceDemandPoint(BaseModel):
    year: int
    price: float
    demand: float

class PropertyTypeRow(BaseModel):
    property_type: str
    units_sold: int
    total_supply: int
    avg_price_psf: Optional[float] = None

class AnalysisResponse(BaseModel):
    locality: str
    summary: str
    total_sales_amount: Optional[float]
    total_units_sold: Optional[int]
    avg_price_psf: Optional[float]
    total_supply_units: Optional[int]
    price_trend: List[Point]
    demand_trend: List[Point]
    price_vs_demand: List[PriceDemandPoint]
    market_data_by_property_type: List[PropertyTypeRow]
