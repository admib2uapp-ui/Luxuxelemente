import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from './firebase';
import { Project, BOM, Quote, Invoice, PO, CashRequest, ChatMessage, CashFlowStats, RecurringExpense, DailyCashPosition } from '../types';

export const useCollection = <T>(collectionName: string, orderByField?: string) => {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let q = collection(db, collectionName);
    if (orderByField) {
        q = query(collection(db, collectionName), orderBy(orderByField, 'desc')) as any;
    }
    
    const unsubscribe = onSnapshot(q, 
      (snapshot: any) => {
        const items: T[] = [];
        snapshot.forEach((doc: any) => {
          items.push({ id: doc.id, ...doc.data() } as T);
        });
        setData(items);
        setLoading(false);
      },
      (err) => {
        console.error(`Error fetching ${collectionName}:`, err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [collectionName, orderByField]);

  return { data, loading, error };
};

export const useProjects = () => useCollection<Project>('projects');
export const useBoms = () => useCollection<BOM>('boms');
export const useQuotes = () => useCollection<Quote>('quotes');
export const useInvoices = () => useCollection<Invoice>('invoices');
export const usePOs = () => useCollection<PO>('purchase_orders');
export const useCashRequests = () => useCollection<CashRequest>('cash_requests', 'date');
export const useRecurringExpenses = () => useCollection<RecurringExpense>('recurring_expenses', 'nextDueDate');
export const useDailyCashPositions = () => useCollection<DailyCashPosition>('daily_cash_positions', 'date');

export const useMessages = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    
    useEffect(() => {
        // Limit initial load to last 100 messages to prevent massive reads, 
        // but ChatInterface scrolls to bottom so it feels like "always remembering"
        const q = query(collection(db, "messages"), orderBy("timestamp", "asc"), limit(100));
        
        const unsubscribe = onSnapshot(q, 
            (snapshot) => {
                const msgs: ChatMessage[] = [];
                snapshot.forEach(doc => {
                    const data = doc.data();
                    // Convert Firestore Timestamp to Date
                    const date = data.timestamp?.toDate ? data.timestamp.toDate() : new Date();
                    msgs.push({
                        id: doc.id,
                        role: data.role as 'user' | 'model',
                        text: data.text,
                        timestamp: date
                    });
                });
                setMessages(msgs);
            },
            (error) => {
                console.error("Error fetching messages:", error);
            }
        );
        return () => unsubscribe();
    }, []);
    return messages;
};

export const useStats = () => {
    const [stats, setStats] = useState<CashFlowStats | null>(null);
    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, "system"), 
            (snapshot) => {
                snapshot.forEach(doc => {
                    if(doc.id === 'stats') setStats(doc.data() as CashFlowStats);
                });
            },
            (error) => console.error("Error fetching stats:", error)
        );
        return () => unsubscribe();
    }, []);
    return stats;
}

export const useChartData = () => {
     const [data, setData] = useState<any[]>([]);
     useEffect(() => {
         const unsubscribe = onSnapshot(collection(db, "cash_flow_history"), 
            (snapshot) => {
                const items: any[] = [];
                snapshot.forEach(doc => items.push(doc.data()));
                items.sort((a,b) => a.name.localeCompare(b.name));
                setData(items);
            },
            (error) => console.error("Error fetching chart data:", error)
        );
         return () => unsubscribe();
     }, []);
     return data;
}

export const useUsers = () => useCollection<{id:string, name:string, role:string}>('users');