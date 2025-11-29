import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, MapPin, Edit, ArrowLeft, RefreshCw, Trash2, Target, BarChart3 } from "lucide-react";

const FarmsPage = () => {
  const [farms, setFarms] = useState<any[]>([]);
  const [farmPredictions, setFarmPredictions] = useState<{[key: string]: any[]}>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editingFarm, setEditingFarm] = useState<any>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const navigate = useNavigate();

  // Form state for new farm
  const [newFarm, setNewFarm] = useState({
    farm_name: "",
    county: "",
    sub_county: "",
    total_area_hectares: "",
    latitude: "",
    longitude: ""
  });

  // Kenyan counties for dropdown
  const kenyanCounties = [
    "Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Thika", "Malindi", "Kitale",
    "Kericho", "Kakamega", "Nyeri", "Meru", "Embu", "Machakos", "Kitui", "Garissa",
    "Wajir", "Mandera", "Marsabit", "Isiolo", "Lamu", "Kilifi", "Kwale", "Tana River",
    "Taita-Taveta", "Lamu", "Lam", "Murang'a", "Kiambu", "Turkana", "West Pokot", 
    "Samburu", "Trans Nzoia", "Uasin Gishu", "Elgeyo-Marakwet", "Nandi", "Baringo",
    "Laikipia", "Nakuru", "Narok", "Kajiado", "Bomet", "Kericho", "Bungoma", "Busia",
    "Siaya", "Kisumu", "Homa Bay", "Migori", "Kisii", "Nyamira", "Makueni"
  ];

  useEffect(() => {
    fetchFarms();
  }, []);

  const fetchFarms = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate("/auth");
      return;
    }

    try {
      const { data: farmsData, error } = await supabase
        .from("farms")
        .select("*")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      setFarms(farmsData || []);
      
      // Fetch predictions for each farm
      const predictionsMap: {[key: string]: any[]} = {};
      for (const farm of farmsData || []) {
        const predictions = await fetchFarmPredictions(farm.id);
        predictionsMap[farm.id] = predictions;
      }
      setFarmPredictions(predictionsMap);

    } catch (error: any) {
      console.error("Error fetching farms:", error);
      toast.error("Failed to load farms");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // NEW: Fetch predictions for a specific farm
  const fetchFarmPredictions = async (farmId: string) => {
    try {
      const { data: predictions, error } = await supabase
        .from("predictions")
        .select(`
          *,
          farms (farm_name)
        `)
        .eq("farm_id", farmId)
        .order("created_at", { ascending: false })
        .limit(5);

      if (error) throw error;
      return predictions || [];
    } catch (error) {
      console.error("Error fetching farm predictions:", error);
      return [];
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchFarms();
  };

  const handleAddFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      toast.error("Please sign in to create farms");
      return;
    }

    try {
      const { data, error } = await supabase
        .from("farms")
        .insert({
          user_id: session.user.id,
          farm_name: newFarm.farm_name,
          county: newFarm.county,
          sub_county: newFarm.sub_county || null,
          total_area_hectares: parseFloat(newFarm.total_area_hectares) || 0,
          latitude: newFarm.latitude ? parseFloat(newFarm.latitude) : null,
          longitude: newFarm.longitude ? parseFloat(newFarm.longitude) : null,
        })
        .select()
        .single();

      if (error) throw error;
      
      toast.success("Farm created successfully");
      setIsAddDialogOpen(false);
      resetNewFarmForm();
      fetchFarms();
    } catch (error: any) {
      console.error("Error creating farm:", error);
      toast.error(error.message || "Failed to create farm");
    }
  };

  const handleEditFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingFarm) return;

    try {
      const { error } = await supabase
        .from("farms")
        .update({
          farm_name: editingFarm.farm_name,
          county: editingFarm.county,
          sub_county: editingFarm.sub_county || null,
          total_area_hectares: parseFloat(editingFarm.total_area_hectares) || 0,
          latitude: editingFarm.latitude ? parseFloat(editingFarm.latitude) : null,
          longitude: editingFarm.longitude ? parseFloat(editingFarm.longitude) : null,
        })
        .eq("id", editingFarm.id)
        .eq("user_id", editingFarm.user_id);

      if (error) throw error;
      
      toast.success("Farm updated successfully");
      setIsEditDialogOpen(false);
      setEditingFarm(null);
      fetchFarms();
    } catch (error: any) {
      console.error("Error updating farm:", error);
      toast.error("Failed to update farm");
    }
  };

  const handleDeleteFarm = async (farm: any) => {
    if (!confirm(`Are you sure you want to delete "${farm.farm_name}"? This will also remove all predictions linked to this farm.`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from("farms")
        .delete()
        .eq("id", farm.id)
        .eq("user_id", farm.user_id);

      if (error) throw error;
      
      toast.success("Farm deleted successfully");
      fetchFarms();
    } catch (error: any) {
      console.error("Error deleting farm:", error);
      toast.error("Failed to delete farm");
    }
  };

  const startEditing = (farm: any) => {
    setEditingFarm({
      ...farm,
      total_area_hectares: farm.total_area_hectares?.toString() || "",
      latitude: farm.latitude?.toString() || "",
      longitude: farm.longitude?.toString() || ""
    });
    setIsEditDialogOpen(true);
  };

  const resetNewFarmForm = () => {
    setNewFarm({
      farm_name: "",
      county: "",
      sub_county: "",
      total_area_hectares: "",
      latitude: "",
      longitude: ""
    });
  };

  const getPredictionCount = (farmId: string) => {
    return farmPredictions[farmId]?.length || 0;
  };

  const handleCreatePredictionForFarm = (farm: any) => {
    navigate("/predict", { state: { selectedFarm: farm } });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-24 pb-12 text-center">
          <p>Loading farms...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-4xl mx-auto">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <Button
                variant="ghost"
                className="p-0 mb-2"
                onClick={() => navigate("/dashboard")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <h1 className="text-4xl font-bold mb-2">Manage Farms</h1>
              <p className="text-lg text-muted-foreground">
                View and manage your agricultural farms and their predictions
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={handleRefresh}
                disabled={refreshing}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              
              {/* Add Farm Dialog */}
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Farm
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Farm</DialogTitle>
                    <DialogDescription>
                      Enter the details of your new farm.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddFarm}>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="farm_name">Farm Name</Label>
                        <Input
                          id="farm_name"
                          value={newFarm.farm_name}
                          onChange={(e) => setNewFarm({...newFarm, farm_name: e.target.value})}
                          placeholder="Enter farm name"
                          required
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="county">County</Label>
                        <Select 
                          value={newFarm.county} 
                          onValueChange={(value) => setNewFarm({...newFarm, county: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select county" />
                          </SelectTrigger>
                          <SelectContent>
                            {kenyanCounties.map((county) => (
                              <SelectItem key={county} value={county}>
                                {county}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="sub_county">Sub-County (Optional)</Label>
                        <Input
                          id="sub_county"
                          value={newFarm.sub_county}
                          onChange={(e) => setNewFarm({...newFarm, sub_county: e.target.value})}
                          placeholder="Enter sub-county"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="total_area_hectares">Total Area (Hectares)</Label>
                        <Input
                          id="total_area_hectares"
                          type="number"
                          step="0.1"
                          value={newFarm.total_area_hectares}
                          onChange={(e) => setNewFarm({...newFarm, total_area_hectares: e.target.value})}
                          placeholder="Enter area in hectares"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="latitude">Latitude (Optional)</Label>
                          <Input
                            id="latitude"
                            type="number"
                            step="any"
                            value={newFarm.latitude}
                            onChange={(e) => setNewFarm({...newFarm, latitude: e.target.value})}
                            placeholder="e.g., -1.2921"
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="longitude">Longitude (Optional)</Label>
                          <Input
                            id="longitude"
                            type="number"
                            step="any"
                            value={newFarm.longitude}
                            onChange={(e) => setNewFarm({...newFarm, longitude: e.target.value})}
                            placeholder="e.g., 36.8219"
                          />
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Save Farm</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Edit Farm Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Farm</DialogTitle>
                <DialogDescription>
                  Update the details of your farm.
                </DialogDescription>
              </DialogHeader>
              {editingFarm && (
                <form onSubmit={handleEditFarm}>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="edit_farm_name">Farm Name</Label>
                      <Input
                        id="edit_farm_name"
                        value={editingFarm.farm_name}
                        onChange={(e) => setEditingFarm({...editingFarm, farm_name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit_county">County</Label>
                      <Select 
                        value={editingFarm.county} 
                        onValueChange={(value) => setEditingFarm({...editingFarm, county: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select county" />
                        </SelectTrigger>
                        <SelectContent>
                          {kenyanCounties.map((county) => (
                            <SelectItem key={county} value={county}>
                              {county}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit_sub_county">Sub-County (Optional)</Label>
                      <Input
                        id="edit_sub_county"
                        value={editingFarm.sub_county || ""}
                        onChange={(e) => setEditingFarm({...editingFarm, sub_county: e.target.value})}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit_total_area_hectares">Total Area (Hectares)</Label>
                      <Input
                        id="edit_total_area_hectares"
                        type="number"
                        step="0.1"
                        value={editingFarm.total_area_hectares}
                        onChange={(e) => setEditingFarm({...editingFarm, total_area_hectares: e.target.value})}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="edit_latitude">Latitude (Optional)</Label>
                        <Input
                          id="edit_latitude"
                          type="number"
                          step="any"
                          value={editingFarm.latitude}
                          onChange={(e) => setEditingFarm({...editingFarm, latitude: e.target.value})}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="edit_longitude">Longitude (Optional)</Label>
                        <Input
                          id="edit_longitude"
                          type="number"
                          step="any"
                          value={editingFarm.longitude}
                          onChange={(e) => setEditingFarm({...editingFarm, longitude: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Update Farm</Button>
                  </DialogFooter>
                </form>
              )}
            </DialogContent>
          </Dialog>

          {/* Farms List */}
          {farms.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <MapPin className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No farms yet</h3>
                <p className="text-muted-foreground mb-4">
                  Get started by adding your first farm
                </p>
                <Button onClick={() => setIsAddDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Farm
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6">
              {farms.map((farm) => {
                const predictions = farmPredictions[farm.id] || [];
                return (
                  <Card key={farm.id} className="relative">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span>{farm.farm_name}</span>
                          <Badge variant={predictions.length > 0 ? "default" : "secondary"}>
                            <Target className="h-3 w-3 mr-1" />
                            {predictions.length} prediction{predictions.length !== 1 ? 's' : ''}
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleCreatePredictionForFarm(farm)}
                          >
                            <BarChart3 className="h-4 w-4 mr-1" />
                            Predict
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => startEditing(farm)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteFarm(farm)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm mb-4">
                        <div>
                          <p className="text-muted-foreground">County</p>
                          <p className="font-medium">{farm.county}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Size</p>
                          <p className="font-medium">{farm.total_area_hectares} hectares</p>
                        </div>
                        {farm.sub_county && (
                          <div>
                            <p className="text-muted-foreground">Sub-County</p>
                            <p className="font-medium">{farm.sub_county}</p>
                          </div>
                        )}
                        {farm.latitude && farm.longitude && (
                          <>
                            <div>
                              <p className="text-muted-foreground">Latitude</p>
                              <p className="font-medium">{farm.latitude}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Longitude</p>
                              <p className="font-medium">{farm.longitude}</p>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Farm Predictions */}
                      {predictions.length > 0 && (
                        <div className="mt-4 pt-4 border-t">
                          <h4 className="font-semibold mb-3 flex items-center gap-2">
                            <Target className="h-4 w-4" />
                            Recent Predictions
                          </h4>
                          <div className="space-y-2">
                            {predictions.slice(0, 3).map((pred) => (
                              <div key={pred.id} className="flex items-center justify-between p-2 border rounded">
                                <div>
                                  <span className="font-medium capitalize">{pred.crop_type}</span>
                                  <span className="text-muted-foreground text-sm ml-2">
                                    {pred.season} • {pred.predicted_yield} tons
                                  </span>
                                </div>
                                <Badge variant="outline">
                                  {pred.confidence_score}% confidence
                                </Badge>
                              </div>
                            ))}
                            {predictions.length > 3 && (
                              <p className="text-sm text-muted-foreground text-center">
                                +{predictions.length - 3} more predictions
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default FarmsPage;