import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useChartData } from '../services/useData';

const CashFlowChart: React.FC = () => {
  const data = useChartData();
  
  return (
    <div className="h-48 w-full bg-white rounded-lg shadow-sm p-4 border border-slate-200">
      <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">Cash Flow Trends</h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{
            top: 5,
            right: 0,
            left: 0,
            bottom: 0,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={{fontSize: 10}} tickLine={false} axisLine={false} />
          <YAxis tick={{fontSize: 10}} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val/1000}k`} />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            itemStyle={{ fontSize: '12px' }}
          />
          <Area type="monotone" dataKey="cashIn" stackId="1" stroke="#10b981" fill="#d1fae5" name="Cash In" />
          <Area type="monotone" dataKey="cashOut" stackId="2" stroke="#ef4444" fill="#fee2e2" name="Cash Out" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CashFlowChart;
