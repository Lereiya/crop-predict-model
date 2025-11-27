import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface CropPerformance {
  crop: string;
  averageYield: number;
  predictionAccuracy: number;
}

interface CropPerformanceChartProps {
  data: CropPerformance[];
}

const CropPerformanceChart = ({ data }: CropPerformanceChartProps) => {
  // Simple safety check
  if (!data || data.length === 0) {
    return (
      <div className="h-80 w-full flex items-center justify-center border rounded-lg">
        <p className="text-gray-500">No crop data available</p>
      </div>
    );
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="crop" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="averageYield" fill="#8884d8" name="Avg Yield" />
          <Bar dataKey="predictionAccuracy" fill="#82ca9d" name="Accuracy %" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CropPerformanceChart;