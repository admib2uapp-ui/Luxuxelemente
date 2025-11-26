export enum UserRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  STAFF = 'STAFF',
}

export interface CashFlowStats {
  cashInHand: number;
  projectedCashFlow: number;
  monthlyOutflow: number;
}

export interface Project {
  id: string;
  name: string;
  customer: string;
  status: 'Lead' | 'Active' | 'Completed';
}

export interface BOMItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitCost: number;
  totalCost: number;
  vendor?: string;
}

export interface BOM {
  id: string;
  projectId: string;
  projectName: string;
  items: BOMItem[];
  totalCost: number;
  status: 'Draft' | 'Finalized';
}

export interface Quote {
  id: string;
  projectId: string;
  projectName: string;
  bomId: string;
  totalCost: number;
  profitMargin: number;
  totalAmount: number;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected';
  date: string;
}

export interface Invoice {
  id: string;
  quoteId: string;
  projectId: string;
  projectName: string;
  amount: number;
  status: 'Pending' | 'Paid';
  dueDate: string;
  pdfUrl?: string;
}

export interface PO {
  id: string;
  projectId: string;
  projectName: string;
  vendorName: string;
  items: BOMItem[];
  totalAmount: number;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Paid';
}

export interface CashRequest {
  id: string;
  requesterName: string;
  amount: number;
  reason: string;
  projectId?: string;
  status: 'Pending' | 'Approved' | 'Paid' | 'Rejected';
  date: string;
  // New linking fields
  poId?: string;
  poItemId?: string;
  linkType?: 'po_linked' | 'unlinked_pending_admin' | 'unlinked_approved';
}

export interface RecurringExpense {
  id: string;
  name: string;
  amount: number;
  currency: string;
  frequency: 'weekly' | 'monthly' | 'yearly';
  nextDueDate: string;
  active: boolean;
}

export interface DailyCashPosition {
  id: string;
  date: string;
  expectedEndOfDayCash: number;
  physicalMorningCash: number;
  difference: number;
  differenceType: 'none' | 'withdrawal' | 'deposit';
  adjustmentLedgerEntryId?: string;
  enteredByUserId: string;
  timestamp: any; 
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isThinking?: boolean;
}