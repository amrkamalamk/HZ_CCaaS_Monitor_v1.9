
import React from 'react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, ReferenceLine, BarChart, Bar, Cell 
} from 'recharts';
import { UnifiedDataPoint } from '../types';

interface Props {
  data: UnifiedDataPoint[];
  threshold: number;
}

const MOSChart: React.FC<Props> = ({ data, threshold }) => {
  const tooltipTextColor = '#ffffff';
  const tooltipBgColor = '#1e1f24';

  return (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 50 }}>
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
            height={70}
          />
          <YAxis 
            domain={[0, 5]} 
            stroke="#64748b" 
            fontSize={10}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => value.toFixed(1)}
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
            formatter={(value: number | null) => [value ? value.toFixed(2) : 'N/A', 'MOS Score']}
          />
          <ReferenceLine 
            y={threshold} 
            stroke="#ff4d4d" 
            strokeDasharray="4 4" 
            strokeWidth={1}
            label={{ position: 'right', value: `Goal ${threshold}`, fill: '#ff4d4d', fontSize: 9, fontWeight: 'bold' }} 
          />
          <Bar dataKey="mos" radius={[4, 4, 0, 0]} barSize={12}>
            {data.map((entry, index) => {
              const val = entry.mos;
              if (val === null || val === undefined) return <Cell key={`cell-${index}`} fill="transparent" />;
              // Agreed RAG: <4.3 Red, <4.7 Amber, >=4.7 Green
              const color = val < 4.3 ? '#ff4d4d' :
                            val < 4.7 ? '#fbbf24' :
                            '#10b981';
              return (
                <Cell 
                  key={`cell-${index}`} 
                  fill={color} 
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MOSChart;
