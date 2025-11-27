import json
import random
from typing import Dict, Any

class BasicCropPredictor:
    def __init__(self):
        self.crop_coefficients = {
            # crop_type: base_yield, temp_weight, rain_weight, soil_weight
            0: [800, 15, 0.2, 0.6],  # Wheat
            1: [1200, 20, 0.3, 0.5], # Rice
            2: [900, 18, 0.25, 0.55], # Corn
            3: [700, 16, 0.15, 0.65]  # Soybean
        }
    
    def predict_yield(self, input_data: Dict[str, Any]) -> Dict[str, float]:
        """Simple rule-based prediction without any external packages"""
        try:
            crop_type = input_data.get('crop_type', 0)
            temp = input_data.get('temperature', 25)
            rain = input_data.get('rainfall', 1000)
            soil_n = input_data.get('soil_nitrogen', 100)
            soil_p = input_data.get('soil_phosphorus', 50)
            soil_k = input_data.get('soil_potassium', 150)
            
            # Get crop-specific coefficients
            base, temp_w, rain_w, soil_w = self.crop_coefficients.get(crop_type, [800, 15, 0.2, 0.6])
            
            # Simple calculation
            soil_quality = (soil_n + soil_p + soil_k) / 3
            prediction = base + (temp * temp_w) + (rain * rain_w) + (soil_quality * soil_w)
            
            # Add some randomness and bounds
            prediction = prediction * random.uniform(0.85, 1.15)
            prediction = max(300, min(2500, prediction))
            
            # Simple confidence calculation
            confidence = max(70, min(95, 90 - abs(prediction - 1200) / 50))
            
            return {
                "predicted_yield": round(prediction, 2),
                "confidence": round(confidence, 2),
                "unit": "kg/hectare"
            }
            
        except Exception as e:
            # Fallback prediction
            return {
                "predicted_yield": 1000.0,
                "confidence": 75.0,
                "unit": "kg/hectare"
            }

# Global instance
predictor = BasicCropPredictor()