import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { FraudStats } from '../api/types';

interface TrendsChartProps {
  data: FraudStats;
}

export function TrendsChart({ data }: TrendsChartProps) {
  const chartData = [
    {
      period: 'Esta semana',
      reportes: data.reportsThisWeek,
    },
    {
      period: 'Este mes',
      reportes: data.reportsThisMonth,
    },
    {
      period: 'Total aprobados',
      reportes: data.totalReportsApproved,
    },
  ];

  return (
    <ResponsiveContainer width="100%" height={250}>
      <AreaChart
        data={chartData}
        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
      >
        <defs>
          <linearGradient id="colorReportes" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
        <XAxis
          dataKey="period"
          tick={{ fontSize: 12 }}
        />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#fff',
            border: '1px solid #ccc',
            borderRadius: '4px'
          }}
        />
        <Area
          type="monotone"
          dataKey="reportes"
          stroke="#3b82f6"
          fillOpacity={1}
          fill="url(#colorReportes)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
