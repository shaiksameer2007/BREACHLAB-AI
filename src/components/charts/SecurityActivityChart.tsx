import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SecurityActivityPoint } from '../../types/incident';

interface SecurityActivityChartProps {
  data: SecurityActivityPoint[];
}

export function SecurityActivityChart({ data }: SecurityActivityChartProps) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis
            dataKey="time"
            stroke="#64748b"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={{ stroke: '#1e293b' }}
            tickLine={false}
          />
          <YAxis
            stroke="#64748b"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#080f1e',
              border: '1px solid #334155',
              borderRadius: '10px',
              fontSize: '12px',
              color: '#e2e8f0',
            }}
            itemStyle={{ padding: '2px 0' }}
          />
          <Area
            type="monotone"
            dataKey="alerts"
            name="Security Alerts"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="#3b82f6"
            fillOpacity={0.14}
          />
          <Area
            type="monotone"
            dataKey="blocked"
            name="Blocked Threats"
            stroke="#10b981"
            strokeWidth={2}
            fill="#10b981"
            fillOpacity={0.1}
          />
          <Area
            type="monotone"
            dataKey="anomalousLogins"
            name="Anomalous Logins"
            stroke="#f59e0b"
            strokeWidth={2}
            fill="#f59e0b"
            fillOpacity={0.08}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
