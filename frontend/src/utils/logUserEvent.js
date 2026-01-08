import { db } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export const logLogin = async (userId) => {
  try {
    await addDoc(collection(db, "user_logs"), {
      userId,
      event: "login",
      timestamp: serverTimestamp(),
    });
  } catch (err) {
    console.error("Login log error:", err);
  }
};

export const logSignup = async (userId) => {
  try {
    await addDoc(collection(db, "user_logs"), {
      userId,
      event: "signup",
      timestamp: serverTimestamp(),
    });
  } catch (err) {
    console.error("Signup log error:", err);
  }
};

export const logLogout = async (userId) => {
  try {
    await addDoc(collection(db, "user_logs"), {
      userId,
      event: "logout",
      timestamp: serverTimestamp(),
    });
  } catch (err) {
    console.error("Logout log error:", err);
  }
};