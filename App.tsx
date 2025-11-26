import React, { useState, useEffect } from 'react';
import { LayoutDashboard, FileText, ShoppingCart, DollarSign, Wallet, TrendingUp, TrendingDown, Menu, UserCircle, Calculator, RefreshCcw } from 'lucide-react';
import CashFlowChart from './components/CashFlowChart';
import ChatInterface from './components/ChatInterface';
import QuotesInvoicesView from './components/QuotesInvoicesView';
import BomPosView from './components/BomPosView';
import CashRequestsView from './components/CashRequestsView';
import RecurringExpensesView from './components/RecurringExpensesView';
import DailyReconciliationModal from './components/DailyReconciliationModal';
import { initializeDatabase } from './services/firebase';
import { useStats, useUsers } from './services/useData';

type Tab = 'dashboard' | 'quotes' | 'bom' | 'requests' | 'recurring';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isReconciliationOpen, setIsReconciliationOpen] = useState(false);
  
  // Data from Firestore
  const stats = useStats();
  const { data: users, loading: usersLoading } = useUsers();
  
  // Simple User Selection for demo purposes
  const [currentUser, setCurrentUser] = useState<{id:string, name:string, role:string} | null>(null);

  useEffect(() => {
    // Attempt to seed DB if empty
    initializeDatabase();
  }, []);

  useEffect(() => {
      // Default to first user when users load
      if (!currentUser && users.length > 0) {
          setCurrentUser(users[0]);
      }
  }, [users, currentUser]);

  const renderContent = () => {
    if (!currentUser) return <div className="p-10 text-center">Loading User Context...</div>;

    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
            <div className="lg:col-span-2 flex flex-col gap-6 h-full overflow-hidden">
               <div className="flex-none">
                 <CashFlowChart />
               </div>
               <div className="flex-1 min-h-0">
                 <ChatInterface user={currentUser} />
               </div>
            </div>
            <div className="hidden lg:block lg:col-span-1 bg-white rounded-lg shadow-sm border border-slate-200 p-4 overflow-y-auto">
               <h3 className="font-bold text-slate-700 mb-4">Quick Actions</h3>
               <div className="space-y-2">
                 <button 
                    onClick={() => setIsReconciliationOpen(true)}
                    className="w-full text-left p-3 rounded-md bg-blue-50 border border-blue-100 hover:bg-blue-100 text-sm font-medium text-blue-800 hover:text-blue-900 transition flex items-center gap-2"
                 >
                   <Calculator size={16} />
                   Daily Morning Cash Count
                 </button>
                 <button className="w-full text-left p-3 rounded-md bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700 transition">
                   + Create New Project
                 </button>
                 <button className="w-full text-left p-3 rounded-md bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700 transition">
                   + Upload Invoice
                 </button>
                 <button className="w-full text-left p-3 rounded-md bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700 transition">
                   + Request Petty Cash
                 </button>
               </div>
               
               <h3 className="font-bold text-slate-700 mt-8 mb-4">Pending Approvals</h3>
               <div className="space-y-3">
                 <div className="p-3 border border-orange-200 bg-orange-50 rounded-md text-sm">
                   <div className="flex justify-between font-semibold text-orange-800">
                     <span>PO-001-B</span>
                     <span>$250.00</span>
                   </div>
                   <div className="text-orange-600 text-xs mt-1">Hardware Pro - Blum Hinges</div>
                   <button className="mt-2 w-full bg-orange-200 text-orange-800 text-xs font-bold py-1 rounded hover:bg-orange-300">Review</button>
                 </div>
               </div>
            </div>
          </div>
        );
      case 'quotes':
        return <QuotesInvoicesView />;
      case 'bom':
        return <BomPosView />;
      case 'requests':
        return <CashRequestsView />;
      case 'recurring':
        return <RecurringExpensesView />;
      default:
        return <div>Not implemented</div>;
    }
  };

  const NavItem = ({ id, label, icon: Icon }: { id: Tab; label: string; icon: any }) => (
    <button
      onClick={() => {
        setActiveTab(id);
        setIsMobileMenuOpen(false);
      }}
      className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all text-sm font-medium ${
        activeTab === id
          ? 'bg-blue-600 text-white shadow-md'
          : 'text-slate-600 hover:bg-slate-200'
      }`}
    >
      <Icon size={18} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#f3f4f6]">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-700 rounded-lg flex items-center justify-center text-white font-bold">L</div>
              <span className="text-xl font-bold text-slate-800 tracking-tight">Luxus<span className="text-blue-600">Elemente</span></span>
            </div>
            
            {/* Desktop Nav */}
            <nav className="hidden md:flex space-x-2">
              <NavItem id="dashboard" label="Dashboard" icon={LayoutDashboard} />
              <NavItem id="quotes" label="Quotes/Inv" icon={FileText} />
              <NavItem id="bom" label="BOM & POs" icon={ShoppingCart} />
              <NavItem id="requests" label="Requests" icon={DollarSign} />
              <NavItem id="recurring" label="Recurring" icon={RefreshCcw} />
            </nav>

            <div className="flex items-center gap-4">
                {/* User Switcher for Demo */}
                <div className="hidden md:flex items-center gap-2 bg-slate-100 p-1 rounded-full">
                    {usersLoading ? (
                        <span className="text-xs px-2">Loading...</span>
                    ) : (
                        <select 
                            className="bg-transparent text-xs font-medium text-slate-700 outline-none cursor-pointer"
                            value={currentUser?.id || ''}
                            onChange={(e) => setCurrentUser(users.find(u => u.id === e.target.value) || null)}
                        >
                            {users.map(u => (
                                <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                            ))}
                        </select>
                    )}
                    <UserCircle size={20} className="text-slate-500"/>
                </div>
                
                <button className="md:hidden p-2 text-slate-600" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                  <Menu size={24} />
                </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 px-4 py-2 space-y-2 shadow-lg absolute w-full z-50">
             <NavItem id="dashboard" label="Dashboard" icon={LayoutDashboard} />
             <NavItem id="quotes" label="Quotes/Inv" icon={FileText} />
             <NavItem id="bom" label="BOM/PO" icon={ShoppingCart} />
             <NavItem id="requests" label="Requests" icon={DollarSign} />
             <NavItem id="recurring" label="Recurring" icon={RefreshCcw} />
             <div className="pt-2 border-t border-slate-100">
                <button 
                    onClick={() => { setIsReconciliationOpen(true); setIsMobileMenuOpen(false); }}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-blue-700 bg-blue-50 rounded"
                >
                    <Calculator size={18} /> Daily Morning Cash Count
                </button>
             </div>
             <div className="pt-2 border-t border-slate-100">
                <p className="text-xs text-slate-500 mb-1">Switch User:</p>
                <select 
                    className="w-full bg-slate-50 border border-slate-200 text-sm rounded p-2"
                    value={currentUser?.id || ''}
                    onChange={(e) => setCurrentUser(users.find(u => u.id === e.target.value) || null)}
                >
                    {users.map(u => (
                        <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                    ))}
                </select>
             </div>
          </div>
        )}
      </header>

      {/* Cash Flow Summary Bar (Sticky below header) */}
      <div className="bg-slate-800 text-white shadow-md sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm">
            
            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
               <div className="flex items-center gap-2">
                  <div className="p-2 bg-green-500/20 rounded-full text-green-400">
                    <Wallet size={18} />
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs uppercase">Cash In Hand</div>
                    <div className="text-xl font-bold text-green-400">
                        {stats ? `$${stats.cashInHand.toLocaleString()}` : '---'}
                    </div>
                  </div>
               </div>
            </div>

            <div className="h-8 w-px bg-slate-600 hidden sm:block"></div>

            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
               <div className="flex items-center gap-2">
                  <div className="p-2 bg-yellow-500/20 rounded-full text-yellow-400">
                    <TrendingUp size={18} />
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs uppercase">Projected (30d)</div>
                    <div className="text-lg font-semibold text-yellow-400">
                        {stats ? `+$${stats.projectedCashFlow.toLocaleString()}` : '---'}
                    </div>
                  </div>
               </div>
            </div>

            <div className="h-8 w-px bg-slate-600 hidden sm:block"></div>

            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
               <div className="flex items-center gap-2">
                  <div className="p-2 bg-red-500/20 rounded-full text-red-400">
                    <TrendingDown size={18} />
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs uppercase">Avg Monthly Out</div>
                    <div className="text-lg font-semibold text-red-400">
                        {stats ? `-$${stats.monthlyOutflow.toLocaleString()}` : '---'}
                    </div>
                  </div>
               </div>
            </div>

          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {renderContent()}
      </main>

      {/* Daily Reconciliation Modal */}
      <DailyReconciliationModal 
         isOpen={isReconciliationOpen} 
         onClose={() => setIsReconciliationOpen(false)} 
         user={currentUser || {id:'', name:'', role:''}}
      />

    </div>
  );
};

export default App;