import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { KENYA_COUNTIES, SOIL_TYPES } from "@/lib/constants";
import { Plus, Trash2, Edit, MapPin } from "lucide-react";
import { toast } from "sonner";

/**
 * FARM MANAGEMENT COMPONENT
 * #Component #FarmManagement #DataManagement
 * 
 * FEATURES:
 * - Add multiple farm locations
 * - Edit farm details
 * - Delete farms
 * - Track farm-specific soil data
 */
interface Farm {
  id: string;
  name: string;
  county: string;
  size: number;
  soilType: string;
  coordinates?: string;
}

const FarmManagement = () => {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);
  const [newFarm, setNewFarm] = useState<Omit<Farm, 'id'>>({
    name: '',
    county: '',
    size: 0,
    soilType: '',
    coordinates: ''
  });

  // Load farms from localStorage on component mount
  useEffect(() => {
    const savedFarms = localStorage.getItem('userFarms');
    if (savedFarms) {
      setFarms(JSON.parse(savedFarms));
    }
  }, []);

  // Save farms to localStorage whenever farms change
  useEffect(() => {
    localStorage.setItem('userFarms', JSON.stringify(farms));
  }, [farms]);

  const handleAddFarm = () => {
    if (!newFarm.name || !newFarm.county || !newFarm.size) {
      toast.error("Please fill in all required fields");
      return;
    }

    const farm: Farm = {
      ...newFarm,
      id: Date.now().toString()
    };

    setFarms([...farms, farm]);
    setNewFarm({
      name: '',
      county: '',
      size: 0,
      soilType: '',
      coordinates: ''
    });
    toast.success("Farm added successfully!");
  };

  const handleEditFarm = (farm: Farm) => {
    setEditingFarm(farm);
    setNewFarm({
      name: farm.name,
      county: farm.county,
      size: farm.size,
      soilType: farm.soilType,
      coordinates: farm.coordinates || ''
    });
  };

  const handleUpdateFarm = () => {
    if (!editingFarm || !newFarm.name || !newFarm.county || !newFarm.size) {
      toast.error("Please fill in all required fields");
      return;
    }

    setFarms(farms.map(farm => 
      farm.id === editingFarm.id 
        ? { ...newFarm, id: editingFarm.id }
        : farm
    ));
    setEditingFarm(null);
    setNewFarm({
      name: '',
      county: '',
      size: 0,
      soilType: '',
      coordinates: ''
    });
    toast.success("Farm updated successfully!");
  };

  const handleDeleteFarm = (id: string) => {
    setFarms(farms.filter(farm => farm.id !== id));
    toast.success("Farm deleted successfully!");
  };

  return (
    <div className="space-y-6">
      {/* Add/Edit Farm Form */}
      <Card>
        <CardHeader>
          <CardTitle>
            {editingFarm ? 'Edit Farm' : 'Add New Farm'}
          </CardTitle>
          <CardDescription>
            {editingFarm ? 'Update your farm details' : 'Add a new farm location to track'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="farmName">Farm Name *</Label>
              <Input
                id="farmName"
                placeholder="e.g., Main Farm, North Field"
                value={newFarm.name}
                onChange={(e) => setNewFarm({...newFarm, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="county">County *</Label>
              <Select value={newFarm.county} onValueChange={(value) => setNewFarm({...newFarm, county: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select county" />
                </SelectTrigger>
                <SelectContent>
                  {KENYA_COUNTIES.map(county => (
                    <SelectItem key={county} value={county}>{county}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="size">Farm Size (hectares) *</Label>
              <Input
                id="size"
                type="number"
                step="0.1"
                placeholder="e.g., 5.0"
                value={newFarm.size || ''}
                onChange={(e) => setNewFarm({...newFarm, size: parseFloat(e.target.value) || 0})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="soilType">Soil Type</Label>
              <Select value={newFarm.soilType} onValueChange={(value) => setNewFarm({...newFarm, soilType: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select soil type" />
                </SelectTrigger>
                <SelectContent>
                  {SOIL_TYPES.map(soil => (
                    <SelectItem key={soil.value} value={soil.value}>{soil.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="coordinates">Coordinates (Optional)</Label>
            <Input
              id="coordinates"
              placeholder="e.g., -1.2921, 36.8219"
              value={newFarm.coordinates}
              onChange={(e) => setNewFarm({...newFarm, coordinates: e.target.value})}
            />
          </div>

          <Button 
            onClick={editingFarm ? handleUpdateFarm : handleAddFarm}
            className="w-full"
          >
            <Plus className="mr-2 h-4 w-4" />
            {editingFarm ? 'Update Farm' : 'Add Farm'}
          </Button>

          {editingFarm && (
            <Button 
              variant="outline" 
              onClick={() => {
                setEditingFarm(null);
                setNewFarm({
                  name: '',
                  county: '',
                  size: 0,
                  soilType: '',
                  coordinates: ''
                });
              }}
              className="w-full"
            >
              Cancel Edit
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Farms List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Farms</CardTitle>
          <CardDescription>
            Manage your farm locations and details
          </CardDescription>
        </CardHeader>
        <CardContent>
          {farms.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MapPin className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>No farms added yet. Add your first farm to get started!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {farms.map(farm => (
                <div key={farm.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <MapPin className="h-8 w-8 text-green-600" />
                    <div>
                      <h3 className="font-semibold">{farm.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {farm.county} • {farm.size} hectares • {SOIL_TYPES.find(s => s.value === farm.soilType)?.label || 'Unknown soil'}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditFarm(farm)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteFarm(farm.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default FarmManagement;