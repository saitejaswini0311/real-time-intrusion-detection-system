import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const TrafficChart = ({ data }) => {
  return (
    <div className="chart-container glass-panel">
      <div className="chart-header">
        <h3 className="neon-text">Live Network Traffic</h3>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis 
            dataKey="time" 
            stroke="#94a3b8" 
            tick={{ fill: '#94a3b8' }} 
          />
          <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
          <Tooltip 
            contentStyle={{ backgroundColor: 'rgba(10, 14, 23, 0.9)', borderColor: 'rgba(56, 189, 248, 0.2)' }}
            itemStyle={{ color: '#0ea5e9' }}
          />
          <Line 
            type="monotone" 
            dataKey="packets" 
            stroke="#0ea5e9" 
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 8, fill: '#00f0ff' }}
            isAnimationActive={false} // Disable animation for smoother real-time feel
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TrafficChart;
