from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.predict import router as predict_router

app = FastAPI(
    title="Crop Yield Prediction API",
    description="Basic rule-based crop yield prediction",
    version="1.0.0"
)

# CORS middleware - allow all for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for now
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes
app.include_router(predict_router, prefix="/api/v1", tags=["prediction"])

@app.get("/")
async def root():
    return {
        "message": "Crop Yield Prediction API", 
        "status": "healthy",
        "model": "basic_rule_based"
    }