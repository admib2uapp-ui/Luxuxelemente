import React from 'react';
import { RefreshCcw, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { useRecurringExpenses } from '../services/useData';

const RecurringExpensesView: React.FC = () => {
  const { data: recurring } = useRecurringExpenses();

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden pb-20">
      <div className="bg-purple-50 px-6 py-4 border-b border-purple-100 flex justify-between items-center">
        <h2 className="text-lg font-bold text-purple-900 flex items-center gap-2">
          <RefreshCcw size={20} />
          Recurring Expenses (Live Liabilities)
        </h2>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-500 uppercase text-xs">
            <tr>
              <th className="px-6 py-3">Expense Name</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Frequency</th>
              <th className="px-6 py-3">Next Due</th>
              <th className="px-6 py-3 text-center">Active</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recurring.length === 0 ? (
               <tr><td colSpan={5} className="px-6 py-4 text-center text-slate-400">No recurring expenses configured.</td></tr>
            ) : (
                recurring.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-800">{item.name}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">${item.amount.toLocaleString()} <span className="text-xs text-slate-400 font-normal">{item.currency}</span></td>
                    <td className="px-6 py-4 capitalize text-slate-600">
                        <span className="bg-slate-100 px-2 py-1 rounded text-xs border border-slate-200">{item.frequency}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 flex items-center gap-2">
                        <Calendar size={14} className="text-slate-400"/>
                        {item.nextDueDate}
                    </td>
                    <td className="px-6 py-4 text-center">
                       {item.active ? (
                           <span className="inline-flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-full text-[10px] font-bold uppercase">
                               <CheckCircle size={12}/> Active
                           </span>
                       ) : (
                           <span className="inline-flex items-center gap-1 text-slate-400 bg-slate-100 px-2 py-1 rounded-full text-[10px] font-bold uppercase">
                               <XCircle size={12}/> Inactive
                           </span>
                       )}
                    </td>
                </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
      <div className="p-4 bg-slate-50 text-xs text-slate-500 border-t border-slate-200">
          <strong>Note:</strong> These expenses are automatically subtracted from "Projected Cash Flow" based on their due dates.
      </div>
    </div>
  );
};

export default RecurringExpensesView;