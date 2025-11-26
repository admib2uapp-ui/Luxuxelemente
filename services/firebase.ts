import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, setDoc, writeBatch } from "firebase/firestore";
import { MOCK_PROJECTS, MOCK_BOMS, MOCK_QUOTES, MOCK_INVOICES, MOCK_POS, MOCK_REQUESTS, MOCK_STATS, MOCK_CHART_DATA, MOCK_RECURRING } from "../constants";

const firebaseConfig = {
  apiKey: "AIzaSyBFyxK7WlyErhIFnmPG-y0tpZ1eua-fZes",
  authDomain: "cabfin-494ac.firebaseapp.com",
  projectId: "cabfin-494ac",
  storageBucket: "cabfin-494ac.firebasestorage.app",
  messagingSenderId: "639070923328",
  appId: "1:639070923328:web:334079624c213234864da5",
  measurementId: "G-44N9BEF28T"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const initializeDatabase = async () => {
  try {
    // Check if projects exist to determine if seeding is needed
    const projectsSnap = await getDocs(collection(db, "projects"));
    if (!projectsSnap.empty) {
      console.log("Database already initialized.");
      return;
    }

    console.log("Seeding database with initial data...");
    const batch = writeBatch(db);

    // Seed Projects
    MOCK_PROJECTS.forEach(p => {
      const ref = doc(db, "projects", p.id);
      batch.set(ref, p);
    });

    // Seed BOMs
    MOCK_BOMS.forEach(b => {
      const ref = doc(db, "boms", b.id);
      batch.set(ref, b);
    });

    // Seed Quotes
    MOCK_QUOTES.forEach(q => {
      const ref = doc(db, "quotes", q.id);
      batch.set(ref, q);
    });

    // Seed Invoices
    MOCK_INVOICES.forEach(i => {
      const ref = doc(db, "invoices", i.id);
      batch.set(ref, i);
    });

    // Seed POs
    MOCK_POS.forEach(p => {
      const ref = doc(db, "purchase_orders", p.id);
      batch.set(ref, p);
    });

    // Seed Cash Requests
    MOCK_REQUESTS.forEach(r => {
      const ref = doc(db, "cash_requests", r.id);
      batch.set(ref, r);
    });

    // Seed Recurring Expenses
    MOCK_RECURRING.forEach(r => {
        const ref = doc(db, "recurring_expenses", r.id);
        batch.set(ref, r);
    });

    // Seed Stats
    const statsRef = doc(db, "system", "stats");
    batch.set(statsRef, MOCK_STATS);
    
    // Seed Chart Data (as a single document for simplicity or subcollection)
    // For this simple app, we'll store chart data points in a collection 'cash_flow_history'
    MOCK_CHART_DATA.forEach((d, index) => {
        const ref = doc(db, "cash_flow_history", `week-${index + 1}`);
        batch.set(ref, d);
    });

    // Seed Initial Users
    const users = [
        { id: 'u1', name: 'Owner', role: 'OWNER' },
        { id: 'u2', name: 'Admin User', role: 'ADMIN' },
        { id: 'u3', name: 'Hans', role: 'STAFF' },
        { id: 'u4', name: 'Maria', role: 'STAFF' },
    ];
    users.forEach(u => {
        const ref = doc(db, "users", u.id);
        batch.set(ref, u);
    });

    await batch.commit();
    console.log("Database seeded successfully.");

  } catch (error) {
    console.error("Error seeding database:", error);
  }
};