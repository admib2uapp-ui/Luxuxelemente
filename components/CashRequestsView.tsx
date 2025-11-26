import React from 'react';
import { Check, X, Link as LinkIcon, AlertTriangle } from 'lucide-react';
import { useCashRequests } from '../services/useData';

const CashRequestsView: React.FC = () => {
  const { data: requests } = useCashRequests();

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden pb-20">
      <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
        <h2 className="text-lg font-bold text-slate-800">Cash Requests</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-500 uppercase text-xs">
            <tr>
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Requester</th>
              <th className="px-6 py-3">Reason</th>
              <th className="px-6 py-3">PO Link</th>
              <th className="px-6 py-3 text-right">Amount</th>
              <th className="px-6 py-3 text-center">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {requests.length === 0 ? (
               <tr><td colSpan={7} className="px-6 py-4 text-center text-slate-400">No cash requests found.</td></tr>
            ) : (
                requests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-slate-600">{req.date}</td>
                    <td className="px-6 py-4 font-medium text-slate-800">{req.requesterName}</td>
                    <td className="px-6 py-4 text-slate-600">
                    <div>{req.reason}</div>
                    {req.projectId && <div className="text-xs text-slate-400">Project: {req.projectId}</div>}
                    </td>
                    <td className="px-6 py-4">
                        {req.linkType === 'po_linked' ? (
                            <div className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded text-xs w-fit">
                                <LinkIcon size={12} />
                                <span>{req.poId}</span>
                            </div>
                        ) : req.linkType === 'unlinked_pending_admin' ? (
                            <div className="flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded text-xs w-fit border border-amber-100">
                                <AlertTriangle size={12} />
                                <span>Unlinked (Needs Approval)</span>
                            </div>
                        ) : (
                             <span className="text-xs text-slate-400 italic">None</span>
                        )}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-slate-800">${req.amount}</td>
                    <td className="px-6 py-4 text-center">
                    <span
                        className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                        req.status === 'Approved'
                            ? 'bg-green-100 text-green-700'
                            : req.status === 'Pending'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                    >
                        {req.status}
                    </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                    {req.status === 'Pending' && (
                        <div className="flex justify-end gap-2">
                        <button className="p-1 rounded bg-green-50 text-green-600 hover:bg-green-100 border border-green-200">
                            <Check size={16} />
                        </button>
                        <button className="p-1 rounded bg-red-50 text-red-600 hover:bg-red-100 border border-red-200">
                            <X size={16} />
                        </button>
                        </div>
                    )}
                    </td>
                </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CashRequestsView;