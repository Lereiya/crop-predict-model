import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { KENYA_COUNTIES, CROP_TYPES, SEASONS, SOIL_TYPES } from "@/lib/constants";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, TrendingUp, Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

/**
 * Crop Yield Prediction Component
 * 
 * This component provides an interface for farmers to input agricultural data
 * and receive machine learning-powered yield predictions. It collects:
 * - Location data (county selection with search functionality)
 * - Crop information with extensive Kenyan crop options
 * - Soil composition and quality metrics
 * - Environmental factors
 * 
 * The component integrates with a backend ML model to generate predictions
 * and displays results with confidence scores and farming recommendations.
 * 
 * Key Features:
 * - Combobox selection for counties and crops with type-to-search
 * - Soil quality input with sliders and numeric inputs
 * - Real-time prediction results with visualization
 * - Responsive design for mobile and desktop
 */
const Predict = () => {
  // State for API call status and prediction results
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<any>(null);
  
  // State for combobox dropdown controls
  const [countyOpen, setCountyOpen] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);

  // Form state management for all input fields
  const [county, setCounty] = useState("");          // Selected county from Kenyan counties list
  const [crop, setCrop] = useState("");              // Selected crop type from available options
  const [season, setSeason] = useState("");          // Planting season (long_rains, short_rains, dry_season)
  const [area, setArea] = useState("");              // Farm area in hectares
  const [soilType, setSoilType] = useState("");      // Soil classification (clay, sandy, loam, etc.)
  const [ph, setPh] = useState([6.5]);               // Soil pH level (4.0 - 8.0 scale)
  const [nitrogen, setNitrogen] = useState("");      // Nitrogen content in kg/hectare
  const [phosphorus, setPhosphorus] = useState("");  // Phosphorus content in kg/hectare
  const [potassium, setPotassium] = useState("");    // Potassium content in kg/hectare
  const [organicMatter, setOrganicMatter] = useState(""); // Organic matter percentage

  /**
   * Handles form submission for yield prediction
   * 
   * Process:
   * 1. Validates and formats input data
   * 2. Sends POST request to prediction API endpoint
   * 3. Processes response and updates prediction state
   * 4. Handles errors and loading states appropriately
   * 
   * The API expects specific soil and environmental parameters
   * that are converted from form inputs to match the ML model requirements.
   * 
   * @param e - React form event for form submission handling
   */
  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setPrediction(null);

    try {
      // Send prediction request to backend API
      const response = await fetch('http://localhost:8000/api/v1/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          // Environmental factors (currently using defaults - can be extended with weather API)
          temperature: 25,        // Celsius - default optimal temperature
          rainfall: 1000,         // mm/year - default average rainfall
          humidity: 65,           // Percentage - default moderate humidity
          
          // Soil composition metrics from user inputs
          soil_ph: ph[0],         // pH level from slider (4.0-8.0)
          soil_nitrogen: parseFloat(nitrogen),     // Convert string to number
          soil_phosphorus: parseFloat(phosphorus), // Convert string to number
          soil_potassium: parseFloat(potassium),   // Convert string to number
          
          // Crop and farming context
          crop_type: CROP_TYPES.findIndex(c => c.value === crop), // Convert to numeric index for ML model
          season: SEASONS.findIndex(s => s.value === season),     // Convert to numeric index for ML model
          farm_size: parseFloat(area),             // Farm area in hectares
        }),
      });

      if (!response.ok) throw new Error('Prediction failed');

      const data = await response.json();
      
      // Format prediction response for display
      setPrediction({
        predictedYield: data.predicted_yield / 1000, // Convert kg to tons for display
        confidence: data.confidence,                  // Model confidence percentage
        recommendation: {
          fertilizer: "NPK 23:23:0 based on soil analysis",
          plantingDate: "Early in the season",
          irrigation: "Moderate irrigation recommended"
        }
      });
      
      toast.success("Prediction completed successfully!");
    } catch (error: any) {
      console.error("Prediction error:", error);
      toast.error(error.message || "Failed to generate prediction");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-4xl mx-auto">
          {/* Page Header Section */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">Crop Yield Prediction</h1>
            <p className="text-lg text-muted-foreground">
              Enter your farm details to get ML-powered yield predictions
            </p>
          </div>

          {/* Main Content Grid: Input Form and Results Side-by-Side */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Prediction Input Form Card */}
            <Card>
              <CardHeader>
                <CardTitle>Farm & Crop Details</CardTitle>
                <CardDescription>
                  Provide information about your location and crop
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePredict} className="space-y-6">
                  
                  {/* County Selection with Combobox */}
                  <div className="space-y-2">
                    <Label htmlFor="county">County</Label>
                    <Popover open={countyOpen} onOpenChange={setCountyOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={countyOpen}
                          className="w-full justify-between"
                        >
                          {county
                            ? KENYA_COUNTIES.find((c) => c === county)
                            : "Select county..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                        <Command>
                          <CommandInput placeholder="Search county..." />
                          <CommandList>
                            <CommandEmpty>No county found.</CommandEmpty>
                            <CommandGroup>
                              {KENYA_COUNTIES.map((countyItem) => (
                                <CommandItem
                                  key={countyItem}
                                  value={countyItem}
                                  onSelect={(currentValue) => {
                                    setCounty(currentValue === county ? "" : currentValue);
                                    setCountyOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      county === countyItem ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  {countyItem}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  {/* Crop Type Selection with Combobox */}
                  <div className="space-y-2">
                    <Label htmlFor="crop">Crop Type</Label>
                    <Popover open={cropOpen} onOpenChange={setCropOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={cropOpen}
                          className="w-full justify-between"
                        >
                          {crop
                            ? CROP_TYPES.find((c) => c.value === crop)?.label
                            : "Select crop..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                        <Command>
                          <CommandInput placeholder="Search crop..." />
                          <CommandList>
                            <CommandEmpty>No crop found.</CommandEmpty>
                            <CommandGroup>
                              {CROP_TYPES.map((cropItem) => (
                                <CommandItem
                                  key={cropItem.value}
                                  value={cropItem.label}
                                  onSelect={(currentValue) => {
                                    const selectedCrop = CROP_TYPES.find(
                                      (c) => c.label === currentValue
                                    );
                                    setCrop(selectedCrop ? selectedCrop.value : "");
                                    setCropOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      crop === cropItem.value ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  {cropItem.icon} {cropItem.label}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  {/* Planting Season Selection */}
                  <div className="space-y-2">
                    <Label htmlFor="season">Planting Season</Label>
                    <Select value={season} onValueChange={setSeason} required>
                      <SelectTrigger id="season">
                        <SelectValue placeholder="Select season" />
                      </SelectTrigger>
                      <SelectContent>
                        {SEASONS.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.icon} {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Farm Area Input */}
                  <div className="space-y-2">
                    <Label htmlFor="area">Planting Area (hectares)</Label>
                    <Input
                      id="area"
                      type="number"
                      step="0.1"
                      min="0.1"
                      placeholder="e.g., 2.5"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      required
                    />
                  </div>

                  {/* Soil Information Section */}
                  <div className="pt-4 border-t">
                    <h3 className="font-semibold mb-4">Soil Information</h3>

                    <div className="space-y-4">
                      {/* Soil Type Classification */}
                      <div className="space-y-2">
                        <Label htmlFor="soilType">Soil Type</Label>
                        <Select value={soilType} onValueChange={setSoilType} required>
                          <SelectTrigger id="soilType">
                            <SelectValue placeholder="Select soil type" />
                          </SelectTrigger>
                          <SelectContent>
                            {SOIL_TYPES.map((s) => (
                              <SelectItem key={s.value} value={s.value}>
                                <div>
                                  <div className="font-medium">{s.label}</div>
                                  <div className="text-xs text-muted-foreground">{s.description}</div>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Soil pH Level Slider */}
                      <div className="space-y-2">
                        <Label>Soil pH: {ph[0].toFixed(1)}</Label>
                        <Slider
                          value={ph}
                          onValueChange={setPh}
                          min={4}
                          max={8}
                          step={0.1}
                          className="py-4"
                        />
                      </div>

                      {/* Soil Nutrient Grid - NPK Values */}
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="nitrogen">N (kg/ha)</Label>
                          <Input
                            id="nitrogen"
                            type="number"
                            placeholder="40"
                            value={nitrogen}
                            onChange={(e) => setNitrogen(e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phosphorus">P (kg/ha)</Label>
                          <Input
                            id="phosphorus"
                            type="number"
                            placeholder="20"
                            value={phosphorus}
                            onChange={(e) => setPhosphorus(e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="potassium">K (kg/ha)</Label>
                          <Input
                            id="potassium"
                            type="number"
                            placeholder="30"
                            value={potassium}
                            onChange={(e) => setPotassium(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      {/* Organic Matter Input */}
                      <div className="space-y-2">
                        <Label htmlFor="organicMatter">Organic Matter (%)</Label>
                        <Input
                          id="organicMatter"
                          type="number"
                          step="0.1"
                          placeholder="2.5"
                          value={organicMatter}
                          onChange={(e) => setOrganicMatter(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Prediction Submission Button */}
                  <Button type="submit" className="w-full" size="lg" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating Prediction...
                      </>
                    ) : (
                      "Generate Prediction"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Prediction Results Card - Displayed after successful prediction */}
            {prediction && (
              <Card className="border-2 border-primary">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Prediction Results
                  </CardTitle>
                  <CardDescription>ML-generated yield forecast</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Main Yield Prediction Display */}
                  <div className="text-center p-6 bg-primary/10 rounded-lg">
                    <div className="text-5xl font-bold text-primary mb-2">
                      {prediction.predictedYield.toFixed(2)}
                    </div>
                    <div className="text-lg text-muted-foreground">
                      tons per hectare
                    </div>
                  </div>

                  {/* Prediction Metrics and Details */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <span className="text-sm font-medium">Confidence</span>
                      <span className="text-sm font-bold">{prediction.confidence}%</span>
                    </div>

                    <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                      <span className="text-sm font-medium">Total Expected Yield</span>
                      <span className="text-sm font-bold">
                        {(prediction.predictedYield * parseFloat(area)).toFixed(2)} tons
                      </span>
                    </div>

                    {/* Farming Recommendations Section */}
                    {prediction.recommendation && (
                      <div className="p-4 bg-accent/20 rounded-lg border border-accent">
                        <h4 className="font-semibold mb-2">Recommendations</h4>
                        <div className="space-y-2 text-sm">
                          {prediction.recommendation.fertilizer && (
                            <p>
                              <strong>Fertilizer:</strong> {prediction.recommendation.fertilizer}
                            </p>
                          )}
                          {prediction.recommendation.plantingDate && (
                            <p>
                              <strong>Optimal Planting:</strong>{" "}
                              {prediction.recommendation.plantingDate}
                            </p>
                          )}
                          {prediction.recommendation.irrigation && (
                            <p>
                              <strong>Irrigation:</strong> {prediction.recommendation.irrigation}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Predict;