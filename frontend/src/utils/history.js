import { db } from "../firebase";
import { collection, addDoc, getDocs, query, where, orderBy, limit, serverTimestamp } from "firebase/firestore";

// This 'export' makes saveHistoryItem visible to App.jsx
export const saveHistoryItem = async (userId, item) => {
  try {
    return await addDoc(collection(db, "history"), {
      ...item,
      userId,
      timestamp: serverTimestamp()
    });
  } catch (err) {
    console.error("History save error:", err);
  }
};

export const getUserHistory = async (userId) => {
  try {
    const q = query(
      collection(db, "history"),
      where("userId", "==", userId),
      orderBy("timestamp", "desc"),
      limit(20)
    );
    const querySnapshot = await getDocs(q);
    return { items: querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) };
  } catch (err) {
    console.error("History load error:", err);
    return { items: [] };
  }
};