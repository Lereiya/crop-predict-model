from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.models.basic_predictor import predictor

router = APIRouter()

class PredictionRequest(BaseModel):
    temperature: float = 25.0
    rainfall: float = 1000.0
    humidity: float = 65.0
    soil_ph: float = 6.5
    soil_nitrogen: float = 100.0
    soil_phosphorus: float = 50.0
    soil_potassium: float = 150.0
    crop_type: int = 0  # 0: Wheat, 1: Rice, 2: Corn, 3: Soybean
    season: int = 0     # 0: Winter, 1: Summer
    farm_size: float = 10.0

class PredictionResponse(BaseModel):
    predicted_yield: float
    confidence: float
    unit: str

@router.post("/predict", response_model=PredictionResponse)
async def predict_yield(request: PredictionRequest):
    try:
        input_data = request.dict()
        result = predictor.predict_yield(input_data)
        return PredictionResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/health")
async def health_check():
    return {
        "status": "healthy", 
        "model_type": "basic_rule_based",
        "message": "Basic predictor running offline"
    }

@router.get("/crop-types")
async def get_crop_types():
    return {
        "crop_types": {
            0: "Wheat",
            1: "Rice", 
            2: "Corn",
            3: "Soybean"
        },
        "seasons": {
            0: "Winter",
            1: "Summer"
        }
    }
