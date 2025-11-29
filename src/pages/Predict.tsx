import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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
import { Loader2, TrendingUp, Check, ChevronsUpDown, MapPin } from "lucide-react";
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

const Predict = () => {
  // State for API call status and prediction results
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<any>(null);
  
  // State for combobox dropdown controls
  const [countyOpen, setCountyOpen] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);

  // Farm selection state
  const [farms, setFarms] = useState<any[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<string>("");

  // Form state management for all input fields
  const [county, setCounty] = useState("");
  const [crop, setCrop] = useState("");
  const [season, setSeason] = useState("");
  const [area, setArea] = useState("");
  const [soilType, setSoilType] = useState("");
  const [ph, setPh] = useState([6.5]);
  const [nitrogen, setNitrogen] = useState("");
  const [phosphorus, setPhosphorus] = useState("");
  const [potassium, setPotassium] = useState("");
  const [organicMatter, setOrganicMatter] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  /**
   * Fetch user's farms for selection dropdown
   */
  useEffect(() => {
    const fetchFarms = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: farmsData, error } = await supabase
          .from("farms")
          .select("id, farm_name, county")
          .eq("user_id", session.user.id)
          .order("farm_name");
        
        if (error) {
          console.error("Error fetching farms:", error);
          toast.error("Failed to load farms");
        } else {
          setFarms(farmsData || []);
        }
      }
    };

    fetchFarms();
  }, []);

  /**
   * Check if farm was preselected from Farms page
   */
  useEffect(() => {
    if (location.state?.selectedFarm) {
      setSelectedFarm(location.state.selectedFarm.id);
      // Optionally pre-fill county if the farm has county data
      const farm = farms.find(f => f.id === location.state.selectedFarm.id);
      if (farm && farm.county) {
        setCounty(farm.county);
      }
    }
  }, [location.state, farms]);

  /**
   * Handles form submission for yield prediction
   */
  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setPrediction(null);

    // Validate required fields
    if (!county || !crop || !season || !area || !soilType || !nitrogen || !phosphorus || !potassium || !organicMatter) {
      toast.error("Please fill in all required fields");
      setLoading(false);
      return;
    }

    try {
      // Get current session for authentication
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Please sign in to make predictions");
        navigate("/auth");
        return;
      }

      // Prepare request data for Supabase function
      const requestData = {
        county,
        crop,
        season,
        area,
        soilType,
        ph: ph[0].toString(),
        nitrogen,
        phosphorus,
        potassium,
        organicMatter,
        farm_id: selectedFarm || null,
      };

      console.log("Sending prediction request:", requestData);

      // Call Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('predict-yield', {
        body: requestData
      });

      if (error) {
        throw new Error(error.message || "Prediction failed");
      }

      // Format prediction response for display
      setPrediction({
        predictedYield: data.predictedYield,
        confidence: data.confidence,
        recommendation: data.recommendation,
        factors: data.factors,
        farmContext: data.farmContext
      });
      
      toast.success("Prediction completed successfully!");
    } catch (error: any) {
      console.error("Prediction error:", error);
      toast.error(error.message || "Failed to generate prediction");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Reset form to initial state
   */
  const handleReset = () => {
    setCounty("");
    setCrop("");
    setSeason("");
    setArea("");
    setSoilType("");
    setPh([6.5]);
    setNitrogen("");
    setPhosphorus("");
    setPotassium("");
    setOrganicMatter("");
    setSelectedFarm("");
    setPrediction(null);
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
              Enter your farm details to get AI-powered yield predictions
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
                  
                  {/* Farm Selection Dropdown - FIXED */}
                  <div className="space-y-2">
                    <Label htmlFor="farm">Select Farm (Optional)</Label>
                    <Select value={selectedFarm} onValueChange={setSelectedFarm}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a farm for this prediction" />
                      </SelectTrigger>
                      <SelectContent>
                        {/* FIX: Use "no-farm" instead of empty string for the "no selection" option */}
                        <SelectItem value="no-farm">
                          General Prediction (No specific farm)
                        </SelectItem>
                        {farms.map((farm) => (
                          <SelectItem key={farm.id} value={farm.id}>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              {farm.farm_name}
                              {farm.county && (
                                <span className="text-xs text-muted-foreground">
                                  ({farm.county})
                                </span>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">
                      {selectedFarm && selectedFarm !== "no-farm"
                        ? "This prediction will be linked to the selected farm" 
                        : "Linking predictions to farms helps organize your data better"
                      }
                    </p>
                  </div>

                  {/* County Selection with Combobox */}
                  <div className="space-y-2">
                    <Label htmlFor="county">County *</Label>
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
                    <Label htmlFor="crop">Crop Type *</Label>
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
                                  value={cropItem.value} // Use value instead of label
                                  onSelect={(currentValue) => {
                                    setCrop(currentValue === crop ? "" : currentValue);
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
                    <Label htmlFor="season">Planting Season *</Label>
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
                    <Label htmlFor="area">Planting Area (hectares) *</Label>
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
                        <Label htmlFor="soilType">Soil Type *</Label>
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
                        <Label>Soil pH: {ph[0].toFixed(1)} *</Label>
                        <Slider
                          value={ph}
                          onValueChange={setPh}
                          min={4}
                          max={8}
                          step={0.1}
                          className="py-4"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Acidic (4.0)</span>
                          <span>Neutral (6.0)</span>
                          <span>Alkaline (8.0)</span>
                        </div>
                      </div>

                      {/* Soil Nutrient Grid - NPK Values */}
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="nitrogen">N (kg/ha) *</Label>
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
                          <Label htmlFor="phosphorus">P (kg/ha) *</Label>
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
                          <Label htmlFor="potassium">K (kg/ha) *</Label>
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
                        <Label htmlFor="organicMatter">Organic Matter (%) *</Label>
                        <Input
                          id="organicMatter"
                          type="number"
                          step="0.1"
                          min="0.1"
                          max="10"
                          placeholder="2.5"
                          value={organicMatter}
                          onChange={(e) => setOrganicMatter(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="flex-1" 
                      onClick={handleReset}
                      disabled={loading}
                    >
                      Reset Form
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1" 
                      size="lg" 
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating Prediction...
                        </>
                      ) : (
                        "Generate Prediction"
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Prediction Results Card */}
            {prediction && (
              <Card className="border-2 border-primary">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Prediction Results
                  </CardTitle>
                  <CardDescription>
                    AI-generated yield forecast
                    {prediction.farmContext?.farm_name && (
                      <span className="ml-2 text-primary">
                        • Linked to: {prediction.farmContext.farm_name}
                      </span>
                    )}
                  </CardDescription>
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
                      <span className="text-sm font-bold text-green-600">{prediction.confidence}%</span>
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
                        <h4 className="font-semibold mb-3">AI Recommendations</h4>
                        <div className="space-y-3 text-sm">
                          {prediction.recommendation.fertilizer && (
                            <div>
                              <strong className="text-primary">Fertilizer:</strong>
                              <p className="mt-1">{prediction.recommendation.fertilizer}</p>
                            </div>
                          )}
                          {prediction.recommendation.plantingDate && (
                            <div>
                              <strong className="text-primary">Optimal Planting:</strong>
                              <p className="mt-1">{prediction.recommendation.plantingDate}</p>
                            </div>
                          )}
                          {prediction.recommendation.irrigation && (
                            <div>
                              <strong className="text-primary">Irrigation:</strong>
                              <p className="mt-1">{prediction.recommendation.irrigation}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Success Message with Navigation */}
                    <div className="text-center pt-4 border-t">
                      <p className="text-sm text-muted-foreground mb-3">
                        Prediction saved to your dashboard
                      </p>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => navigate("/dashboard")}
                      >
                        View in Dashboard
                      </Button>
                    </div>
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