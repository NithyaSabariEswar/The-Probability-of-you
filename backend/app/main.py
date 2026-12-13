import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.schemas import CalculationRequest, CalculationResponse
from app.services.calculation import calculate_results

app = FastAPI(
    title="The Probability of You API",
    description="An educational compatibility-population and encounter-probability simulator.",
    version="0.1.0",
)

# Configure comma-separated frontend origins in the hosting environment.
# Local Vite defaults include both common development ports.
origins = os.getenv(
    "FRONTEND_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174",
)
allowed_origins = [origin.strip().rstrip("/") for origin in origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

@app.get("/api/health")
def health():
    return {"status": "ok", "storage": "none"}

@app.post("/api/calculate", response_model=CalculationResponse)
async def calculate(request: CalculationRequest):
    return await calculate_results(request)
