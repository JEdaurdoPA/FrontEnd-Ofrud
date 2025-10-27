import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { MetricsTopHost } from '../api/types';

interface HostsChartProps {
  data: MetricsTopHost[];
}

export function HostsChart({ data }: HostsChartProps) {
  const chartData = data.map((host) => ({
    name: host.host || 'Desconocido',
    aprobados: host.approvedReportsCount,
    pendientes: host.pendingReportsCount,
    total: host.reportsCount,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={chartData}
        layout="vertical"
        margin={{ top: 20, right: 30, left: 100, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
        <XAxis type="number" tick={{ fontSize: 12 }} />
        <YAxis
          dataKey="name"
          type="category"
          tick={{ fontSize: 11 }}
          width={90}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #ccc',
            borderRadius: '4px'
          }}
        />
        <Legend />
        <Bar dataKey="aprobados" fill="#10b981" radius={[0, 4, 4, 0]} />
        <Bar dataKey="pendientes" fill="#f59e0b" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
