from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import random

class CropPredictionAPI(BaseHTTPRequestHandler):
    
    def _set_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
    
    def do_OPTIONS(self):
        self.send_response(200)
        self._set_cors_headers()
        self.end_headers()
    
    def do_GET(self):
        if self.path == '/api/v1/health':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            response = {
                "status": "healthy", 
                "model_type": "basic_rule_based",
                "message": "Crop Prediction API Running"
            }
            self.wfile.write(json.dumps(response).encode())
        
        elif self.path == '/api/v1/crop-types':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            response = {
                "crop_types": {
                    "0": "Wheat",
                    "1": "Rice", 
                    "2": "Corn",
                    "3": "Soybean"
                },
                "seasons": {
                    "0": "Winter",
                    "1": "Summer"
                }
            }
            self.wfile.write(json.dumps(response).encode())
            
        elif self.path == '/':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self._set_cors_headers()
            self.end_headers()
            response = {
                "message": "Crop Yield Prediction API", 
                "status": "running",
                "version": "1.0.0"
            }
            self.wfile.write(json.dumps(response).encode())
            
        else:
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b'Not Found')

    def do_POST(self):
        if self.path == '/api/v1/predict':
            try:
                content_length = int(self.headers['Content-Length'])
                post_data = self.rfile.read(content_length)
                input_data = json.loads(post_data)
                
                # Extract input values with defaults
                crop_type = input_data.get('crop_type', 0)
                temperature = input_data.get('temperature', 25.0)
                rainfall = input_data.get('rainfall', 1000.0)
                soil_nitrogen = input_data.get('soil_nitrogen', 100.0)
                soil_phosphorus = input_data.get('soil_phosphorus', 50.0)
                soil_potassium = input_data.get('soil_potassium', 150.0)
                
                # Crop-specific coefficients
                crop_coefficients = {
                    0: [800, 15, 0.2, 0.6],   # Wheat
                    1: [1200, 20, 0.3, 0.5],  # Rice
                    2: [900, 18, 0.25, 0.55], # Corn
                    3: [700, 16, 0.15, 0.65]  # Soybean
                }
                
                # Get crop-specific coefficients
                base, temp_w, rain_w, soil_w = crop_coefficients.get(crop_type, [800, 15, 0.2, 0.6])
                
                # Calculate prediction
                soil_quality = (soil_nitrogen + soil_phosphorus + soil_potassium) / 3
                prediction = base + (temperature * temp_w) + (rainfall * rain_w) + (soil_quality * soil_w)
                
                # Add randomness and bounds
                prediction = prediction * random.uniform(0.85, 1.15)
                prediction = max(300, min(2500, prediction))
                
                # Calculate confidence
                confidence = max(70, min(95, 90 - abs(prediction - 1200) / 50))
                
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self._set_cors_headers()
                self.end_headers()
                
                response = {
                    "predicted_yield": round(prediction, 2),
                    "confidence": round(confidence, 2),
                    "unit": "kg/hectare"
                }
                self.wfile.write(json.dumps(response).encode())
                
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self._set_cors_headers()
                self.end_headers()
                response = {"error": str(e)}
                self.wfile.write(json.dumps(response).encode())
        else:
            self.send_response(404)
            self.end_headers()

def run_server():
    server_address = ('localhost', 8000)
    httpd = HTTPServer(server_address, CropPredictionAPI)
    print("🌱 Crop Prediction Server started!")
    print("📍 Running on http://localhost:8000")
    print("📊 Available endpoints:")
    print("   GET  /api/v1/health")
    print("   GET  /api/v1/crop-types") 
    print("   POST /api/v1/predict")
    print("   Press Ctrl+C to stop the server")
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n🛑 Server stopped")

if __name__ == '__main__':
    run_server()