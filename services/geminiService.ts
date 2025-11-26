import { GoogleGenAI, Chat, GenerativeModel } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { db } from "./firebase";
import { collection, addDoc, query, orderBy, limit, getDocs, Timestamp } from "firebase/firestore";

// Initialize the Gemini client
const initializeGemini = () => {
  if (!process.env.API_KEY) {
    console.warn("API_KEY is missing. Chat functionality will be limited.");
    return null;
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return ai;
};

// Helper to fetch context from DB
const getContextFromDB = async () => {
  try {
     const statsSnap = await getDocs(collection(db, "system")); 
     let stats = {};
     statsSnap.forEach(doc => {
        if(doc.id === 'stats') stats = doc.data();
     });
     
     // We could fetch recent alerts, pending POs here too
     return JSON.stringify(stats);
  } catch (e) {
    return "{}";
  }
};

export const sendMessageToGemini = async (text: string, userId: string, userRole: string): Promise<string> => {
  const ai = initializeGemini();
  
  // Save User Message to Firestore
  try {
    await addDoc(collection(db, "messages"), {
        role: 'user',
        text: text,
        timestamp: Timestamp.now(),
        userId: userId,
        userRole: userRole
    });
  } catch (e) {
    console.error("Failed to save user message", e);
    return "Error: Database write failed. Check permissions.";
  }

  if (!ai) {
    const fallback = "I am LuxusElemente Cash AI. Please configure your API_KEY.";
    await addDoc(collection(db, "messages"), {
        role: 'model',
        text: fallback,
        timestamp: Timestamp.now()
    });
    return fallback;
  }

  try {
    // Build context
    const dbContext = await getContextFromDB();
    
    // FETCH EXTENDED HISTORY
    // Increasing limit to 50 to "remember" more of the conversation flow.
    // The "memory" is stored in Firestore (indefinitely), we just retrieve the recent relevant chunks here.
    const historySnap = await getDocs(query(collection(db, "messages"), orderBy("timestamp", "desc"), limit(50)));
    
    const history = historySnap.docs.map(d => {
        const data = d.data();
        return {
            role: data.role === 'user' ? 'user' : 'model',
            parts: [{ text: data.text }]
        };
    }).reverse();

    // Create a chat session 
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: SYSTEM_INSTRUCTION + `\n\nCURRENT DB CONTEXT: ${dbContext}\nCURRENT USER: ${userId} (${userRole})\n\nNOTE: You are connected to the central database. Use provided context to answer.`,
            temperature: 0.7,
        },
        // Filter out the message we just sent from history to prevent duplication in the prompt
        history: history.filter(h => h.role !== 'user' || h.parts[0].text !== text) 
    });

    const result = await chat.sendMessage({ message: text });
    const responseText = result.text || "I have processed that.";

    // Save AI Response to Firestore
    await addDoc(collection(db, "messages"), {
        role: 'model',
        text: responseText,
        timestamp: Timestamp.now()
    });

    return responseText;

  } catch (error) {
    console.error("Gemini API Error:", error);
    const errorMsg = "I encountered an error accessing my central brain (API Error).";
    await addDoc(collection(db, "messages"), {
        role: 'model',
        text: errorMsg,
        timestamp: Timestamp.now()
    });
    return errorMsg;
  }
};