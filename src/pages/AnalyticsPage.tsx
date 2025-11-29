import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BarChart3, TrendingUp, MapPin, Target, Crop, Users } from "lucide-react";

const AnalyticsPage = () => {
  const [stats, setStats] = useState({
    totalFarms: 0,
    totalPredictions: 0,
    totalHectares: 0,
    averageConfidence: 0,
    mostCommonCrop: "None",
    totalYield: 0,
    farmsWithPredictions: 0
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate("/auth");
      return;
    }

    try {
      // Fetch farms
      const { data: farms } = await supabase
        .from("farms")
        .select("total_area_hectares")
        .eq("user_id", session.user.id);

      // UPDATED: Fetch predictions with farm data
      const { data: predictions } = await supabase
        .from("predictions")
        .select(`
          crop_type, 
          confidence_score, 
          predicted_yield,
          farm_id,
          farms (farm_name)
        `)
        .eq("user_id", session.user.id);

      const totalHectares = farms?.reduce((sum, farm) => sum + (farm.total_area_hectares || 0), 0) || 0;
      const averageConfidence = predictions && predictions.length > 0 
        ? Math.round(predictions.reduce((sum, pred) => sum + (pred.confidence_score || 0), 0) / predictions.length)
        : 0;

      const totalYield = predictions?.reduce((sum, pred) => sum + (pred.predicted_yield || 0), 0) || 0;

      // Find most common crop
      const cropCounts: { [key: string]: number } = {};
      predictions?.forEach(pred => {
        cropCounts[pred.crop_type] = (cropCounts[pred.crop_type] || 0) + 1;
      });
      const mostCommonCrop = Object.keys(cropCounts).length > 0 
        ? Object.keys(cropCounts).reduce((a, b) => cropCounts[a] > cropCounts[b] ? a : b)
        : "None";

      // Calculate farms with predictions
      const farmsWithPredictions = new Set(predictions?.filter(p => p.farm_id).map(p => p.farm_id)).size;

      setStats({
        totalFarms: farms?.length || 0,
        totalPredictions: predictions?.length || 0,
        totalHectares,
        averageConfidence,
        mostCommonCrop,
        totalYield: Math.round(totalYield * 100) / 100,
        farmsWithPredictions
      });

    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-24 pb-12">
          <div className="max-w-6xl mx-auto text-center">
            <p>Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Button variant="ghost" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-4xl font-bold mb-2">Analytics</h1>
              <p className="text-muted-foreground">Insights into your farming operations</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Farms</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalFarms}</div>
                <p className="text-xs text-muted-foreground">Agricultural properties</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Predictions</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalPredictions}</div>
                <p className="text-xs text-muted-foreground">Yield forecasts made</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Hectares</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalHectares}</div>
                <p className="text-xs text-muted-foreground">Land under management</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Confidence</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.averageConfidence}%</div>
                <p className="text-xs text-muted-foreground">Prediction accuracy</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Most Common Crop</CardTitle>
                <Crop className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold capitalize">{stats.mostCommonCrop}</div>
                <p className="text-xs text-muted-foreground">Frequently predicted</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Farms with Predictions</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.farmsWithPredictions}</div>
                <p className="text-xs text-muted-foreground">Active farms</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Performance Insights</CardTitle>
              <CardDescription>
                Key metrics from your farming operations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">Farm Efficiency</h3>
                    <p className="text-sm text-muted-foreground">
                      {stats.totalFarms > 0 ? `${Math.round(stats.totalHectares / stats.totalFarms)} hectares per farm` : 'No farms yet'}
                    </p>
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {stats.totalFarms > 0 ? Math.round(stats.totalHectares / stats.totalFarms) : 0}
                  </div>
                </div>
                
                <div className="flex justify-between items-center p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">Prediction Activity</h3>
                    <p className="text-sm text-muted-foreground">
                      {stats.totalFarms > 0 ? `${Math.round(stats.totalPredictions / stats.totalFarms)} predictions per farm` : 'No predictions yet'}
                    </p>
                  </div>
                  <div className="text-2xl font-bold text-blue-600">
                    {stats.totalFarms > 0 ? Math.round(stats.totalPredictions / stats.totalFarms) : 0}
                  </div>
                </div>

                <div className="flex justify-between items-center p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">Prediction Coverage</h3>
                    <p className="text-sm text-muted-foreground">
                      {stats.totalFarms > 0 ? `${Math.round((stats.farmsWithPredictions / stats.totalFarms) * 100)}% of farms have predictions` : 'No farms yet'}
                    </p>
                  </div>
                  <div className="text-2xl font-bold text-purple-600">
                    {stats.totalFarms > 0 ? Math.round((stats.farmsWithPredictions / stats.totalFarms) * 100) : 0}%
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AnalyticsPage;