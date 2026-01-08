import { db } from "../firebase";
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  serverTimestamp 
} from "firebase/firestore";

// This function creates the collection in your database
export const createUserCollection = async (userId, name) => {
  try {
    return await addDoc(collection(db, "collections"), {
      userId,
      name,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    console.error("Create collection error:", err);
    throw err;
  }
};

// This function gets your collections to show in the sidebar
export const loadUserCollections = async (userId) => {
  try {
    const q = query(collection(db, "collections"), where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (err) {
    console.error("Load collections error:", err);
    return [];
  }
};

// This function saves an API request into a collection
export const saveCollectionItem = async (userId, collectionId, item) => {
  try {
    return await addDoc(collection(db, "collections", collectionId, "requests"), {
      ...item,
      userId,
      savedAt: serverTimestamp()
    });
  } catch (err) {
    console.error("Save item error:", err);
    throw err;
  }
};