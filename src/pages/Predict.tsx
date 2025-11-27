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
import { Loader2, TrendingUp } from "lucide-react";

const Predict = () => {
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<any>(null);

  // Form state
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

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setPrediction(null);

    try {
      const { data, error } = await supabase.functions.invoke("predict-yield", {
        body: {
          county,
          crop,
          season,
          area: parseFloat(area),
          soilType,
          ph: ph[0],
          nitrogen: parseFloat(nitrogen),
          phosphorus: parseFloat(phosphorus),
          potassium: parseFloat(potassium),
          organicMatter: parseFloat(organicMatter),
        },
      });

      if (error) throw error;

      setPrediction(data);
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
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">Crop Yield Prediction</h1>
            <p className="text-lg text-muted-foreground">
              Enter your farm details to get AI-powered yield predictions
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Farm & Crop Details</CardTitle>
                <CardDescription>
                  Provide information about your location and crop
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePredict} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="county">County</Label>
                    <Select value={county} onValueChange={setCounty} required>
                      <SelectTrigger id="county">
                        <SelectValue placeholder="Select county" />
                      </SelectTrigger>
                      <SelectContent>
                        {KENYA_COUNTIES.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="crop">Crop Type</Label>
                    <Select value={crop} onValueChange={setCrop} required>
                      <SelectTrigger id="crop">
                        <SelectValue placeholder="Select crop" />
                      </SelectTrigger>
                      <SelectContent>
                        {CROP_TYPES.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            {c.icon} {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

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

                  <div className="pt-4 border-t">
                    <h3 className="font-semibold mb-4">Soil Information</h3>

                    <div className="space-y-4">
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

            {prediction && (
              <Card className="border-2 border-primary">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Prediction Results
                  </CardTitle>
                  <CardDescription>AI-generated yield forecast</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="text-center p-6 bg-primary/10 rounded-lg">
                    <div className="text-5xl font-bold text-primary mb-2">
                      {prediction.predictedYield.toFixed(2)}
                    </div>
                    <div className="text-lg text-muted-foreground">
                      tons per hectare
                    </div>
                  </div>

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
