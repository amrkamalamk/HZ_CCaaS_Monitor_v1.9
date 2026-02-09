
import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { CallerData } from '../types';

interface Props {
  data: CallerData[];
}

const TopCallersChart: React.FC<Props> = ({ data }) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const tooltipTextColor = '#ffffff';
  const tooltipBgColor = '#1e1f24';

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const chartData = [...data].slice(0, 10);
  const leftMargin = isMobile ? 90 : 140;
  const labelWidth = isMobile ? 80 : 130;

  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart 
          data={chartData} 
          layout="vertical" 
          margin={{ top: 5, right: 30, left: leftMargin, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#2d2f36" />
          <XAxis 
            type="number" 
            stroke="#64748b" 
            fontSize={isMobile ? 8 : 10}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            type="category" 
            dataKey="number" 
            stroke="#ffffff" 
            fontSize={isMobile ? 9 : 11}
            tickLine={false}
            axisLine={false}
            width={labelWidth}
            fontWeight="800"
            orientation="left"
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
            formatter={(value: number) => Number.isInteger(value) ? value : value.toFixed(2)}
          />
          <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={isMobile ? 24 : 32}>
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={index === 0 ? "#ff4d4d" : index < 3 ? "#f97316" : "#fbbf24"} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TopCallersChart;
