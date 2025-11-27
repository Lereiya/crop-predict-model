import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface YieldData {
  date: string;
  predicted: number;
  actual?: number;
  crop: string;
}

interface YieldChartProps {
  data: YieldData[];
}

const YieldChart = ({ data }: YieldChartProps) => {
  // Simple safety check
  if (!data || data.length === 0) {
    return (
      <div className="h-80 w-full flex items-center justify-center border rounded-lg">
        <p className="text-gray-500">No yield data available</p>
      </div>
    );
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="predicted" stroke="#8884d8" name="Predicted" />
          <Line type="monotone" dataKey="actual" stroke="#82ca9d" name="Actual" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default YieldChart;