import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { Quote, Invoice } from '../types';
import { useInvoices, useQuotes } from '../services/useData';

const QuotesInvoicesView: React.FC = () => {
  const { data: invoices } = useInvoices();
  const { data: quotes } = useQuotes();

  return (
    <div className="space-y-6 pb-20">
      <Section title="Invoices" type="invoice" data={invoices} />
      <Section title="Quotes" type="quote" data={quotes} />
    </div>
  );
};

interface SectionProps {
  title: string;
  type: 'invoice' | 'quote';
  data: any[];
}

const Section: React.FC<SectionProps> = ({ title, type, data }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
        <h2 className="text-lg font-bold text-slate-800">{title}</h2>
        <span className="text-xs font-medium bg-slate-200 text-slate-600 px-2 py-1 rounded-full">{data.length} Records</span>
      </div>
      <div className="divide-y divide-slate-100">
        {data.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-sm">No records found.</div>
        ) : (
            data.map((item) => (
            <ExpandableRow key={item.id} item={item} type={type} />
            ))
        )}
      </div>
    </div>
  );
};

const ExpandableRow: React.FC<{ item: any; type: 'invoice' | 'quote' }> = ({ item, type }) => {
  const [expanded, setExpanded] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Paid': return 'text-green-600 bg-green-50';
      case 'Accepted': return 'text-green-600 bg-green-50';
      case 'Pending': return 'text-orange-600 bg-orange-50';
      case 'Sent': return 'text-blue-600 bg-blue-50';
      case 'Rejected': return 'text-red-600 bg-red-50';
      case 'Draft': return 'text-slate-600 bg-slate-100';
      default: return 'text-slate-600 bg-slate-100';
    }
  };

  return (
    <div>
      <div 
        onClick={() => setExpanded(!expanded)}
        className="px-6 py-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className={`p-2 rounded-lg ${type === 'invoice' ? 'bg-indigo-100 text-indigo-600' : 'bg-purple-100 text-purple-600'}`}>
            <FileText size={20} />
          </div>
          <div>
            <div className="font-medium text-slate-800">{item.projectName}</div>
            <div className="text-xs text-slate-500">ID: {item.id} • {item.date || item.dueDate}</div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="font-bold text-slate-800">${(type === 'quote' ? item.totalAmount : item.amount)?.toLocaleString()}</div>
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${getStatusColor(item.status)}`}>
              {item.status}
            </span>
          </div>
          {expanded ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
        </div>
      </div>

      {expanded && (
        <div className="bg-slate-50/50 px-6 py-4 border-t border-slate-100 text-sm">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <h4 className="font-semibold text-slate-700 mb-2">Details</h4>
              <div className="space-y-1 text-slate-600">
                <p>Project ID: <span className="font-mono text-slate-800">{item.projectId}</span></p>
                {type === 'quote' && (
                  <>
                     <p>BOM Cost: ${(item as Quote).totalCost?.toLocaleString()}</p>
                     <p>Profit Margin: {((item as Quote).profitMargin * 100)}%</p>
                  </>
                )}
                {type === 'invoice' && (
                   <p>Linked Quote: {(item as Invoice).quoteId}</p>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end justify-center">
               <button className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-100 transition shadow-sm mb-2">
                  <FileText size={16} />
                  Preview PDF
               </button>
               {item.status === 'Pending' && (
                 <button className="text-xs text-blue-600 hover:underline">Resend Notification</button>
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuotesInvoicesView;
