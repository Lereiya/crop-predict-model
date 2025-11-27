import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { KENYA_COUNTIES, CROP_TYPES } from "@/lib/constants";
import { BarChart3, Download, Filter } from "lucide-react";
import YieldChart from "./YieldChart";
import CropPerformanceChart from "./CropPerformanceChart";

/**
 * ADVANCED ANALYTICS COMPONENT
 * #Component #Analytics #DataAnalysis #BusinessIntelligence
 * 
 * FEATURES:
 * - Filter analytics by date range, crop, county
 * - Export data functionality
 * - Multiple chart visualizations
 * - Performance metrics
 */
const AdvancedAnalytics = () => {
  const [selectedCounty, setSelectedCounty] = useState<string>("all");
  const [selectedCrop, setSelectedCrop] = useState<string>("all");
  const [timeRange, setTimeRange] = useState<string>("6months");

  // Mock analytics data - replace with real data from your backend
  const analyticsData = {
    yieldHistory: [
      { date: 'Jan', predicted: 2.5, actual: 2.3, crop: 'Maize' },
      { date: 'Feb', predicted: 3.1, actual: 2.9, crop: 'Beans' },
      { date: 'Mar', predicted: 2.8, actual: 2.7, crop: 'Maize' },
      { date: 'Apr', predicted: 3.5, actual: 3.2, crop: 'Wheat' },
      { date: 'May', predicted: 2.9, actual: 2.8, crop: 'Maize' },
      { date: 'Jun', predicted: 3.2, actual: 3.1, crop: 'Potatoes' },
    ],
    cropPerformance: [
      { crop: 'Maize', averageYield: 2.7, predictionAccuracy: 85 },
      { crop: 'Beans', averageYield: 1.8, predictionAccuracy: 78 },
      { crop: 'Wheat', averageYield: 3.2, predictionAccuracy: 92 },
      { crop: 'Potatoes', averageYield: 4.1, predictionAccuracy: 88 },
    ],
    metrics: {
      totalPredictions: 24,
      averageAccuracy: 86,
      bestPerformingCrop: 'Wheat',
      mostFrequentCounty: 'Nakuru'
    }
  };

  const handleExportData = () => {
    // Simple export functionality - can be enhanced with CSV generation
    const dataStr = JSON.stringify(analyticsData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'farm-analytics.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredYieldHistory = analyticsData.yieldHistory.filter(item => {
    if (selectedCrop !== "all" && item.crop !== selectedCrop) return false;
    if (selectedCounty !== "all") {
      // Add county filtering logic when you have county data
      return true;
    }
    return true;
  });

  const filteredCropPerformance = analyticsData.cropPerformance.filter(item => {
    if (selectedCrop !== "all" && item.crop !== selectedCrop) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Analytics Header with Filters */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Advanced Analytics
              </CardTitle>
              <CardDescription>
                Deep insights into your farming performance
              </CardDescription>
            </div>
            <Button onClick={handleExportData} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export Data
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Filter className="h-4 w-4" />
                County
              </label>
              <Select value={selectedCounty} onValueChange={setSelectedCounty}>
                <SelectTrigger>
                  <SelectValue placeholder="All counties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Counties</SelectItem>
                  {KENYA_COUNTIES.map(county => (
                    <SelectItem key={county} value={county}>{county}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Crop Type</label>
              <Select value={selectedCrop} onValueChange={setSelectedCrop}>
                <SelectTrigger>
                  <SelectValue placeholder="All crops" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Crops</SelectItem>
                  {CROP_TYPES.map(crop => (
                    <SelectItem key={crop.value} value={crop.label}>{crop.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Time Range</label>
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3months">Last 3 Months</SelectItem>
                  <SelectItem value="6months">Last 6 Months</SelectItem>
                  <SelectItem value="1year">Last Year</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Quick Metrics</label>
              <div className="text-sm p-2 bg-muted rounded-md">
                {analyticsData.metrics.totalPredictions} predictions
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Average Accuracy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {analyticsData.metrics.averageAccuracy}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Prediction model accuracy
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Best Performing Crop</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {analyticsData.metrics.bestPerformingCrop}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Highest prediction accuracy
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Most Active County</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {analyticsData.metrics.mostFrequentCounty}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Most predictions from this county
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Yield Trends</CardTitle>
            <CardDescription>
              Filtered yield predictions and actual results
            </CardDescription>
          </CardHeader>
          <CardContent>
            <YieldChart data={filteredYieldHistory} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Crop Performance</CardTitle>
            <CardDescription>
              Filtered crop performance metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CropPerformanceChart data={filteredCropPerformance} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdvancedAnalytics;