import React, { useState } from 'react';
import { X, Calculator, AlertTriangle, CheckCircle } from 'lucide-react';
import { sendMessageToGemini } from '../services/geminiService';
import { useStats } from '../services/useData';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  user: { id: string; name: string; role: string };
}

const DailyReconciliationModal: React.FC<Props> = ({ isOpen, onClose, user }) => {
  const [physicalCash, setPhysicalCash] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const stats = useStats();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!physicalCash || !stats) return;

    setIsSubmitting(true);
    
    // Construct the AI prompt for daily reconciliation logic
    // The AI will handle the backend logic as per "Rule 3" in system instructions
    const prompt = `
    ACTION: Daily Morning Cash Reconciliation
    User: ${user.name} (${user.role})
    Date: ${new Date().toISOString().split('T')[0]}
    
    Physical Cash Counted: ${physicalCash}
    System Expected Cash: ${stats.cashInHand}
    
    Please perform the reconciliation check:
    1. Compare physical vs expected.
    2. If different, calculate difference.
    3. If difference < 0, draft a Withdrawal Adjustment (Owner Draw).
    4. If difference > 0, draft a Deposit Adjustment.
    5. Show me the result and ask for confirmation to save the daily position and any adjustment ledger entry.
    `;

    try {
      await sendMessageToGemini(prompt, user.name, user.role);
      onClose(); // Close modal, conversation continues in chat
    } catch (error) {
      console.error("Error submitting reconciliation:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
        <div className="bg-slate-800 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-white">
            <Calculator size={20} className="text-blue-400" />
            <h3 className="font-bold">Daily Cash Reconciliation</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-800 mb-1">System Expected Cash:</p>
            <p className="text-2xl font-bold text-blue-900">
                {stats ? `$${stats.cashInHand.toLocaleString()}` : 'Loading...'}
            </p>
            <p className="text-xs text-blue-600 mt-1">Based on confirmed transactions.</p>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Morning Physical Cash Count</span>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-slate-500 sm:text-sm">$</span>
                </div>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={physicalCash}
                  onChange={(e) => setPhysicalCash(e.target.value)}
                  className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-7 pr-12 sm:text-lg border-slate-300 rounded-md py-3"
                  placeholder="0.00"
                />
              </div>
            </label>

            <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded border border-slate-200">
               <div className="flex gap-2 items-start">
                  <AlertTriangle size={14} className="mt-0.5 text-amber-500 flex-shrink-0"/>
                  <p>Any difference between Physical and Expected cash will be recorded as an <strong>Owner Adjustment</strong> (Withdrawal or Deposit) to ensure the ledger matches reality.</p>
               </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!physicalCash || isSubmitting}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? 'Processing...' : (
                  <>
                    <CheckCircle size={16} />
                    Submit Count
                  </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DailyReconciliationModal;