import pandas as pd
from difflib import get_close_matches

# NOTE: Ensure the path "data/Sample_data.xlsx" is correct relative to where you run uvicorn
try:
    df = pd.read_excel("data/Sample_data.xlsx")
    # Clean column names by stripping spaces for safer access later if needed, though they look fine.
    df.columns = df.columns.str.strip()
except FileNotFoundError:
    print("FATAL ERROR: Excel file 'data/Sample_data.xlsx' not found. Please check path.")
    df = pd.DataFrame()


def analyze_locality(locality: str):
    if df.empty:
        return {"error": "Data file not loaded.", "locality": locality}
        
    locality = locality.strip().lower()

    # ----------------------------
    # 1) CASE-INSENSITIVE EXACT MATCH
    # ----------------------------
    df_area = df[df["final location"].str.lower() == locality]

    # ----------------------------
    # 2) PARTIAL MATCH
    # ----------------------------
    if df_area.empty:
        df_area = df[df["final location"].str.lower().str.contains(locality)]

    # ----------------------------
    # 3) FUZZY MATCH (closest text match)
    # ----------------------------
    if df_area.empty:
        all_locations = df["final location"].str.lower().unique().tolist()
        close = get_close_matches(locality, all_locations, n=1, cutoff=0.6)

        if close:
            df_area = df[df["final location"].str.lower() == close[0]]

    # If still empty → return error
    if df_area.empty:
        return {
            "error": "Locality not found in dataset",
            "locality": locality
        }

    # Sort and get latest year
    df_area = df_area.sort_values(by="year")
    latest = df_area.iloc[-1]

    # --- Extract Raw Stats (No changes needed here) ---
    avg_price_psf = float(latest["flat - weighted average rate"])
    total_supply = int(latest["total units"])
    total_demand = int(latest["total sold - igr"])
    avg_sales_value = float(latest["total_sales - igr"])

    # ----------------------------------------------------
    # --- CRITICAL FIXES: Renaming x/y to year/value ---
    # ----------------------------------------------------
    
    # price_trend: Renamed 'x' to 'year' and 'y' to 'value'
    price_trend = df_area.apply(
        lambda row: {"year": int(row["year"]), "value": float(row["flat - weighted average rate"])},
        axis=1
    ).tolist()

    # demand_trend: Renamed 'x' to 'year' and 'y' to 'value'
    demand_trend = df_area.apply(
        lambda row: {"year": int(row["year"]), "value": int(row["total sold - igr"])},
        axis=1
    ).tolist()

    # price_vs_demand: Renamed 'x' to 'year' (price/demand are already correct)
    price_vs_demand = df_area.apply(
        lambda row: {
            "year": int(row["year"]),
            "price": float(row["flat - weighted average rate"]),
            "demand": int(row["total sold - igr"])
        },
        axis=1
    ).tolist()

    # --- Market Data by Property Type (No changes needed here) ---
    market_data_by_property_type = [
        {
            "property_type": "Flat", # Changed key name 'type' to 'property_type' to match Pydantic
            "units_sold": int(latest["flat total"]), # Changed key name to match Pydantic
            "total_supply": int(latest["flat total"]), # Using total supply for this type
            "avg_price_psf": float(latest["flat - weighted average rate"])
        },
        {
            "property_type": "Office",
            "units_sold": int(latest["office total"]),
            "total_supply": int(latest["office total"]),
            "avg_price_psf": float(latest["office - weighted average rate"])
        },
        {
            "property_type": "Shop",
            "units_sold": int(latest["shop total"]),
            "total_supply": int(latest["shop total"]),
            "avg_price_psf": float(latest["shop - weighted average rate"])
        },
        {
            "property_type": "Others",
            "units_sold": int(latest["others total"]),
            "total_supply": int(latest["others total"]),
            "avg_price_psf": float(latest["others - weighted average rate"])
        }
    ]
    # NOTE: I adjusted the key names in market_data_by_property_type to match the Pydantic model 'PropertyTypeRow' 
    # (Pydantic model expects: property_type, units_sold, total_supply, avg_price_psf)
    
    # --- LLM Input Summary (No changes needed here) ---
    summary = (
        f"In {latest['final location']}, the average price per sq.ft is ₹{avg_price_psf:,.0f}. "
        f"Supply stands at {total_supply} units while demand is {total_demand} sold units. "
        f"Total sales value in the latest year is ₹{avg_sales_value:,.0f}. "
        f"Prices have shown {'an upward' if price_trend[-1]['value'] >= price_trend[0]['value'] else 'a downward'} trend over the years."
    )

    return {
        "locality": latest["final location"],
        "avg_price_psf": avg_price_psf,
        "total_supply": total_supply,
        "total_demand": total_demand,
        "avg_sales_value": avg_sales_value,
        "summary": summary,
        "price_trend": price_trend,
        "demand_trend": demand_trend,
        "price_vs_demand": price_vs_demand,
        "market_data_by_property_type": market_data_by_property_type,
    }