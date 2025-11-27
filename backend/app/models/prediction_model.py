import pandas as pd
import numpy as np
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
import joblib
import os

class CropYieldPredictor:
    def __init__(self):
        self.model = None
        self.features = [
            'temperature', 'rainfall', 'humidity', 'soil_ph', 
            'soil_nitrogen', 'soil_phosphorus', 'soil_potassium',
            'crop_type', 'season', 'farm_size'
        ]
        self.model_path = "trained_models/xgboost_model.pkl"
        
    def create_sample_data(self):
        """Create sample training data (replace with your real dataset)"""
        np.random.seed(42)
        n_samples = 1000
        
        data = {
            'temperature': np.random.uniform(15, 35, n_samples),
            'rainfall': np.random.uniform(500, 1500, n_samples),
            'humidity': np.random.uniform(40, 90, n_samples),
            'soil_ph': np.random.uniform(5.5, 7.5, n_samples),
            'soil_nitrogen': np.random.uniform(50, 200, n_samples),
            'soil_phosphorus': np.random.uniform(10, 100, n_samples),
            'soil_potassium': np.random.uniform(50, 300, n_samples),
            'crop_type': np.random.choice([0, 1, 2, 3], n_samples),  # 0: Wheat, 1: Rice, etc.
            'season': np.random.choice([0, 1], n_samples),  # 0: Winter, 1: Summer
            'farm_size': np.random.uniform(1, 100, n_samples)
        }
        
        # Simulate yield based on features (simplified)
        df = pd.DataFrame(data)
        df['yield'] = (
            df['temperature'] * 0.5 +
            df['rainfall'] * 0.3 +
            df['soil_nitrogen'] * 0.8 +
            df['soil_phosphorus'] * 0.6 +
            df['soil_potassium'] * 0.4 +
            np.random.normal(0, 50, n_samples)
        )
        
        return df
    
    def train_model(self):
        """Train XGBoost model"""
        print("Training XGBoost model...")
        
        # Create or load your dataset
        df = self.create_sample_data()
        
        # Prepare features and target
        X = df[self.features]
        y = df['yield']
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
        
        # Train XGBoost model
        self.model = xgb.XGBRegressor(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            random_state=42
        )
        
        self.model.fit(X_train, y_train)
        
        # Evaluate model
        y_pred = self.model.predict(X_test)
        mae = mean_absolute_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)
        
        print(f"Model trained successfully!")
        print(f"MAE: {mae:.2f}")
        print(f"R² Score: {r2:.2f}")
        
        # Save model
        os.makedirs("trained_models", exist_ok=True)
        joblib.dump(self.model, self.model_path)
        print(f"Model saved to {self.model_path}")
        
        return mae, r2
    
    def load_model(self):
        """Load trained model"""
        if os.path.exists(self.model_path):
            self.model = joblib.load(self.model_path)
            print("Model loaded successfully")
            return True
        return False
    
    def predict(self, input_data):
        """Make prediction"""
        if self.model is None:
            if not self.load_model():
                raise Exception("Model not trained. Please train the model first.")
        
        # Convert input to DataFrame
        input_df = pd.DataFrame([input_data])
        
        # Ensure all features are present
        for feature in self.features:
            if feature not in input_df.columns:
                input_df[feature] = 0
        
        # Reorder columns to match training
        input_df = input_df[self.features]
        
        prediction = self.model.predict(input_df)[0]
        return float(prediction)

# Global model instance
predictor = CropYieldPredictor()