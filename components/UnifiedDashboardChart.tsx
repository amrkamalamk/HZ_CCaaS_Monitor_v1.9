
import React from 'react';
import { 
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, Cell
} from 'recharts';
import { UnifiedDataPoint } from '../types';

interface Props {
  data: UnifiedDataPoint[];
}

const CustomDot = (props: any) => {
  const { cx, cy, value } = props;
  if (value === null || value === undefined) return null;
  const color = value < 80 ? '#ff4d4d' : value < 90 ? '#fbbf24' : '#10b981';
  return (
    <circle cx={cx} cy={cy} r={4} fill={color} stroke="#131417" strokeWidth={1} />
  );
};

const UnifiedDashboardChart: React.FC<Props> = ({ data }) => {
  const tooltipTextColor = '#ffffff';
  const tooltipBgColor = '#1e1f24';

  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 20, right: 10, left: -20, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2d2f36" />
          <XAxis 
            dataKey="timestamp" 
            stroke="#64748b" 
            fontSize={10}
            tickLine={false}
            axisLine={false}
            interval={2}
            angle={270}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            yAxisId="left"
            stroke="#64748b" 
            fontSize={10}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            domain={[0, 100]}
            stroke="#64748b" 
            fontSize={10}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `${val}%`}
          />
          <Tooltip 
            cursor={{fill: 'rgba(255, 255, 255, 0.05)'}}
            contentStyle={{ 
              borderRadius: '12px', 
              border: '1px solid rgba(255, 255, 255, 0.05)', 
              boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)',
              fontSize: '12px',
              backgroundColor: tooltipBgColor,
              color: tooltipTextColor
            }}
            labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
            itemStyle={{ color: tooltipTextColor }}
            formatter={(value: number, name: string) => [value ? (Number.isInteger(value) ? value.toString() : value.toFixed(1)) + (name === 'SL%' ? '%' : '') : '0', name]}
          />
          <Legend 
            verticalAlign="top" 
            align="right" 
            iconType="circle"
            wrapperStyle={{ 
              fontSize: '10px', 
              fontWeight: 'bold', 
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              paddingBottom: '20px',
              color: '#64748b'
            }}
          />
          <Bar yAxisId="left" dataKey="answered" name="Answered" stackId="traffic" barSize={18} fillOpacity={0.8}>
            {data.map((entry, index) => {
               // If SL is met (>= 90), make it emerald green
               const sl = entry.slPercent || 0;
               const color = sl >= 90 ? '#10b981' : '#ffffff';
               return <Cell key={`cell-ans-${index}`} fill={color} />;
            })}
          </Bar>
          <Bar yAxisId="left" dataKey="abandoned" name="Abandoned" stackId="traffic" fill="#ff4d4d" radius={[4, 4, 0, 0]} barSize={18} fillOpacity={0.8} />
          <Line 
            yAxisId="right" 
            type="monotone" 
            dataKey="slPercent" 
            name="SL%" 
            stroke="#ffca28" 
            strokeWidth={2}
            dot={<CustomDot />}
            connectNulls
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default UnifiedDashboardChart;
