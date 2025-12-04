# app/llm_client.py
import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel("gemini-2.5-flash")

def generate_summary(locality: str, stats: dict) -> str:
    prompt = f"""
You are a professional real estate analyst.

Write a short 4–5 line explanation for locality '{locality}' using the data below.
Write in simple English. Do NOT repeat numbers exactly—summarize them.

DATA:
{stats}

Explain:
- how total sales have moved (high/low/stable)
- units sold trend (rising/falling/stable)
- price per sq.ft. behavior (rising/flat/volatile)
- demand strength
- simple investment view (weak / moderate / strong)
    """

    response = model.generate_content(prompt)
    return response.text.strip()
