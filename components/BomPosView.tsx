import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Package, ShoppingCart, Truck } from 'lucide-react';
import { BOM, PO } from '../types';
import { useBoms, usePOs } from '../services/useData';

const BomPosView: React.FC = () => {
  const { data: boms } = useBoms();
  const { data: pos } = usePOs();
  
  return (
    <div className="space-y-6 pb-20">
      <BomSection data={boms} />
      <PoSection data={pos} />
    </div>
  );
};

const BomSection: React.FC<{ data: BOM[] }> = ({ data }) => (
  <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
    <div className="bg-amber-50 px-6 py-4 border-b border-amber-100 flex justify-between items-center">
      <h2 className="text-lg font-bold text-amber-900 flex items-center gap-2">
        <Package size={20} />
        Bill of Materials (BOMS)
      </h2>
    </div>
    <div className="divide-y divide-slate-100">
      {data.length === 0 ? <div className="p-6 text-sm text-slate-400">No BOMs found.</div> : data.map(bom => <BomRow key={bom.id} bom={bom} />)}
    </div>
  </div>
);

const PoSection: React.FC<{ data: PO[] }> = ({ data }) => (
  <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
    <div className="bg-blue-50 px-6 py-4 border-b border-blue-100 flex justify-between items-center">
      <h2 className="text-lg font-bold text-blue-900 flex items-center gap-2">
        <ShoppingCart size={20} />
        Purchase Orders (POs)
      </h2>
    </div>
    <div className="divide-y divide-slate-100">
      {data.length === 0 ? <div className="p-6 text-sm text-slate-400">No POs found.</div> : data.map(po => <PoRow key={po.id} po={po} />)}
    </div>
  </div>
);

const BomRow: React.FC<{ bom: BOM }> = ({ bom }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <div>
      <div onClick={() => setExpanded(!expanded)} className="px-6 py-4 flex items-center justify-between cursor-pointer hover:bg-slate-50">
        <div>
           <div className="font-medium text-slate-800">{bom.projectName}</div>
           <div className="text-xs text-slate-500">BOM ID: {bom.id} • {bom.items?.length || 0} Items</div>
        </div>
        <div className="flex items-center gap-4">
           <div className="text-right">
             <div className="font-bold text-slate-800">${bom.totalCost?.toLocaleString()}</div>
             <div className={`text-[10px] uppercase font-bold ${bom.status === 'Finalized' ? 'text-green-600' : 'text-slate-500'}`}>{bom.status}</div>
           </div>
           {expanded ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
        </div>
      </div>
      {expanded && (
        <div className="bg-slate-50 p-4 border-t border-slate-100">
           <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-100">
                 <tr>
                    <th className="px-4 py-2">Item</th>
                    <th className="px-4 py-2">Vendor</th>
                    <th className="px-4 py-2 text-right">Qty</th>
                    <th className="px-4 py-2 text-right">Unit Cost</th>
                    <th className="px-4 py-2 text-right">Total</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                 {bom.items && bom.items.map(item => (
                    <tr key={item.id}>
                       <td className="px-4 py-2 font-medium text-slate-700">{item.name}</td>
                       <td className="px-4 py-2 text-slate-500">{item.vendor}</td>
                       <td className="px-4 py-2 text-right">{item.quantity} {item.unit}</td>
                       <td className="px-4 py-2 text-right">${item.unitCost}</td>
                       <td className="px-4 py-2 text-right font-semibold text-slate-800">${item.totalCost}</td>
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>
      )}
    </div>
  );
}

const PoRow: React.FC<{ po: PO }> = ({ po }) => {
    const [expanded, setExpanded] = useState(false);
    return (
      <div>
        <div onClick={() => setExpanded(!expanded)} className="px-6 py-4 flex items-center justify-between cursor-pointer hover:bg-slate-50">
          <div className="flex items-center gap-3">
             <Truck size={18} className="text-slate-400" />
             <div>
                <div className="font-medium text-slate-800">{po.vendorName}</div>
                <div className="text-xs text-slate-500">{po.projectName}</div>
             </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-right">
               <div className="font-bold text-slate-800">${po.totalAmount?.toLocaleString()}</div>
               <div className={`text-[10px] uppercase font-bold ${po.status === 'Approved' ? 'text-green-600' : 'text-orange-500'}`}>{po.status}</div>
             </div>
             {expanded ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
          </div>
        </div>
        {expanded && (
            <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-between items-start">
               <div className="flex-1">
                 <h4 className="text-xs font-bold uppercase text-slate-400 mb-2">Items</h4>
                 <ul className="list-disc pl-4 space-y-1 text-sm text-slate-600">
                    {po.items && po.items.map(i => <li key={i.id}>{i.quantity} {i.unit} x {i.name}</li>)}
                 </ul>
               </div>
               <div className="flex flex-col gap-2">
                  <button className="bg-slate-800 text-white px-3 py-1 rounded text-xs font-medium hover:bg-slate-700">View PDF</button>
                  {po.status === 'Approved' && <button className="border border-green-600 text-green-700 px-3 py-1 rounded text-xs font-medium bg-green-50 hover:bg-green-100">Pay Now</button>}
               </div>
            </div>
        )}
      </div>
    );
}

export default BomPosView;
