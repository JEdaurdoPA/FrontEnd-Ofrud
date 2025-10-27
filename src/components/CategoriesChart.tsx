import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { MetricsTopCategory } from '../api/types';

interface CategoriesChartProps {
  data: MetricsTopCategory[];
}

export function CategoriesChart({ data }: CategoriesChartProps) {
  const chartData = data.map((category) => ({
    name: category.name,
    reportes: category.reportsCount,
    búsquedas: category.searchCount,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 12 }}
          angle={-45}
          textAnchor="end"
          height={80}
        />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #ccc',
            borderRadius: '4px'
          }}
        />
        <Legend />
        <Bar dataKey="reportes" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        <Bar dataKey="búsquedas" fill="#10b981" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
