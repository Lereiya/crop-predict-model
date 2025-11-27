from app.models.prediction_model import CropYieldPredictor

if __name__ == "__main__":
    print("Starting XGBoost model training...")
    predictor = CropYieldPredictor()
    mae, r2 = predictor.train_model()
    print(f"Training completed! MAE: {mae:.2f}, R² Score: {r2:.2f}")