import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { User, LogOut, TrendingUp, MapPin, BarChart3, Settings, Calendar, Target, Eye } from "lucide-react";

const Dashboard = () => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [farms, setFarms] = useState<any[]>([]);
  const [farmPredictions, setFarmPredictions] = useState<{[key: string]: any[]}>({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const fetchUserData = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError || !session) {
          navigate("/auth");
          return;
        }

        if (!isMounted) return;

        setUser(session.user);

        // Fetch data sequentially
        const profileData = await fetchProfile(session.user.id);
        if (!isMounted) return;
        setProfile(profileData);

        const farmsData = await fetchFarms(session.user.id);
        if (!isMounted) return;
        setFarms(farmsData);

        const predictionsData = await fetchPredictions(session.user.id);
        if (!isMounted) return;
        setPredictions(predictionsData);

        // Group predictions by farm
        const predictionsByFarm = groupPredictionsByFarm(predictionsData, farmsData);
        setFarmPredictions(predictionsByFarm);

      } catch (error: any) {
        console.error("Unexpected error:", error);
        toast.error("An unexpected error occurred");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const fetchProfile = async (userId: string) => {
      try {
        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single();

        if (profileError && profileError.code === 'PGRST116') {
          const { data: newProfile, error: createError } = await supabase
            .from("profiles")
            .insert({
              id: userId,
              full_name: user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User',
              role: 'farmer'
            })
            .select()
            .single();

          if (createError) {
            console.error("Error creating profile:", createError);
            return null;
          }
          return newProfile;
        } else if (profileError) {
          console.error("Error fetching profile:", profileError);
          return null;
        }
        return profileData;
      } catch (error) {
        console.error("Error handling profile:", error);
        return null;
      }
    };

    // UPDATED: Fetch predictions with farm data
    const fetchPredictions = async (userId: string) => {
      try {
        const { data: predictionsData, error: predictionsError } = await supabase
          .from("predictions")
          .select(`
            *,
            farms (
              farm_name,
              county,
              total_area_hectares
            )
          `)
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(10);

        if (predictionsError) throw predictionsError;
        return predictionsData || [];
      } catch (error) {
        console.error("Error fetching predictions:", error);
        return [];
      }
    };

    const fetchFarms = async (userId: string) => {
      try {
        const { data: farmsData, error: farmsError } = await supabase
          .from("farms")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(6);

        if (farmsError) throw farmsError;
        return farmsData || [];
      } catch (error) {
        console.error("Error fetching farms:", error);
        return [];
      }
    };

    const groupPredictionsByFarm = (predictions: any[], farms: any[]) => {
      const grouped: {[key: string]: any[]} = {};
      
      // Initialize with all farms
      farms.forEach(farm => {
        grouped[farm.id] = [];
      });
      
      // Add a group for predictions without farms
      grouped['no-farm'] = [];
      
      // Group predictions
      predictions.forEach(prediction => {
        if (prediction.farm_id && grouped[prediction.farm_id]) {
          grouped[prediction.farm_id].push(prediction);
        } else {
          grouped['no-farm'].push(prediction);
        }
      });
      
      return grouped;
    };

    fetchUserData();

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        navigate("/auth");
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success("Signed out successfully");
      navigate("/");
    } catch (error: any) {
      toast.error(error.message || "Failed to sign out");
    }
  };

  const handleEditProfile = () => {
    toast.info("Profile editing feature coming soon!");
  };

  const handleViewFarmPredictions = (farmId: string, farmName: string) => {
    const farmPreds = farmPredictions[farmId] || [];
    if (farmPreds.length === 0) {
      toast.info(`No predictions yet for ${farmName}`);
    } else {
      navigate("/farms");
    }
  };

  // Calculations
  const totalHectares = farms.reduce((sum, farm) => sum + (farm.total_area_hectares || 0), 0);
  const averageConfidence = predictions.length > 0 
    ? Math.round(predictions.reduce((sum, pred) => sum + (pred.confidence_score || 0), 0) / predictions.length)
    : 0;

  const getPredictionCountForFarm = (farmId: string) => {
    return farmPredictions[farmId]?.length || 0;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return "text-green-600";
    if (confidence >= 80) return "text-yellow-600";
    return "text-orange-600";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-24 pb-12">
          <div className="max-w-6xl mx-auto text-center">
            <div className="animate-pulse space-y-6">
              <div className="h-8 bg-muted rounded w-1/4 mx-auto mb-4"></div>
              <div className="h-4 bg-muted rounded w-1/2 mx-auto mb-8"></div>
              
              <div className="grid md:grid-cols-4 gap-4 mb-8">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-20 bg-muted rounded-lg"></div>
                ))}
              </div>
              
              <div className="grid md:grid-cols-3 gap-4 mb-8">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-24 bg-muted rounded-lg"></div>
                ))}
              </div>
              
              <div className="h-48 bg-muted rounded-lg"></div>
            </div>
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
          
          {/* Header */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
              <p className="text-muted-foreground">
                Welcome back, {profile?.full_name || user?.email}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleEditProfile} size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Profile
              </Button>
              <Button variant="outline" onClick={handleSignOut} size="sm">
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-primary">{farms.length}</div>
                <p className="text-sm text-muted-foreground">Farms</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-green-600">{predictions.length}</div>
                <p className="text-sm text-muted-foreground">Predictions</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-blue-600">{totalHectares}</div>
                <p className="text-sm text-muted-foreground">Hectares</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-orange-600">
                  {averageConfidence}%
                </div>
                <p className="text-sm text-muted-foreground">Avg Confidence</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <Button
              size="lg"
              className="h-20"
              onClick={() => navigate("/predict")}
            >
              <TrendingUp className="mr-2 h-5 w-5" />
              New Prediction
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-20"
              onClick={() => navigate("/farms")}
            >
              <MapPin className="mr-2 h-5 w-5" />
              Manage Farms
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-20"
              onClick={() => navigate("/analytics")}
            >
              <BarChart3 className="mr-2 h-5 w-5" />
              Analytics
            </Button>
          </div>

          {/* Farms with Predictions */}
          {farms.length > 0 && (
            <Card className="mb-6">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Your Farms & Predictions
                </CardTitle>
                <CardDescription>
                  Farms with their prediction history
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {farms.slice(0, 4).map((farm) => {
                    const predictionCount = getPredictionCountForFarm(farm.id);
                    return (
                      <div
                        key={farm.id}
                        className="p-4 border border-border rounded-lg flex justify-between items-center"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg">{farm.farm_name}</h3>
                            <Badge variant={predictionCount > 0 ? "default" : "secondary"}>
                              {predictionCount} prediction{predictionCount !== 1 ? 's' : ''}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {farm.county} • {farm.total_area_hectares} hectares
                          </p>
                          {farm.sub_county && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Sub-county: {farm.sub_county}
                            </p>
                          )}
                          
                          {/* Show recent predictions for this farm */}
                          {farmPredictions[farm.id] && farmPredictions[farm.id].length > 0 && (
                            <div className="mt-3 space-y-2">
                              <p className="text-xs font-medium text-muted-foreground">Recent predictions:</p>
                              {farmPredictions[farm.id].slice(0, 2).map((pred) => (
                                <div key={pred.id} className="flex items-center gap-2 text-xs">
                                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                  <span className="capitalize">{pred.crop_type}</span>
                                  <span className="text-muted-foreground">{pred.predicted_yield} tons</span>
                                  <span className={`text-xs ${getConfidenceColor(pred.confidence_score)}`}>
                                    {pred.confidence_score}%
                                  </span>
                                </div>
                              ))}
                              {farmPredictions[farm.id].length > 2 && (
                                <p className="text-xs text-muted-foreground">
                                  +{farmPredictions[farm.id].length - 2} more predictions
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleViewFarmPredictions(farm.id, farm.farm_name)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {farms.length > 4 && (
                  <div className="text-center mt-4">
                    <Button variant="outline" onClick={() => navigate("/farms")} size="sm">
                      View All Farms ({farms.length})
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Recent Predictions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="h-5 w-5" />
                All Recent Predictions
              </CardTitle>
              <CardDescription>
                Latest crop yield forecasts across all farms
              </CardDescription>
            </CardHeader>
            <CardContent>
              {predictions.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground">
                  <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-lg font-medium mb-2">No predictions yet</p>
                  <p className="mb-4">Create your first prediction to see it here</p>
                  <Button onClick={() => navigate("/predict")} size="lg">
                    Create First Prediction
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {predictions.slice(0, 5).map((pred) => (
                    <div
                      key={pred.id}
                      className="p-4 border border-border rounded-lg hover:border-primary transition-colors cursor-pointer"
                      onClick={() => toast.info(`Prediction for ${pred.crop_type}: ${pred.predicted_yield} tons`)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold capitalize text-lg">
                              {pred.crop_type}
                            </h3>
                            <Badge variant="outline" className="capitalize">
                              {pred.season}
                            </Badge>
                            {/* UPDATED: Show farm name from joined table */}
                            {pred.farms && (
                              <Badge variant="secondary" className="text-xs">
                                {pred.farms.farm_name}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Predicted Yield: <span className="font-semibold text-foreground">{pred.predicted_yield} tons</span>
                          </p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(pred.created_at).toLocaleDateString()}
                            </span>
                            <span>Area: {pred.planting_area_hectares} ha</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-lg font-bold ${getConfidenceColor(pred.confidence_score)}`}>
                            {pred.confidence_score}%
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">Confidence</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;