
// for firestore
// firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore"; // Changed to Firestore
import { getDatabase } from "firebase/database"; // Keep if you still need Realtime DB

// Your Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBIG2pZ_M7Mfx-Q9AonX-CmgLr1mCzDK1E",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "dostm-b855a.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "dostm-b855a",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "dostm-b855a.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "465453716364",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:465453716364:web:207f63ac524e07dd31bca9",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "", // Optional
  // databaseURL is not needed for Firestore, only for Realtime Database
   databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://dostm-b855a-default-rtdb.firebaseio.com/",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and Firestore
export const auth = getAuth(app);
export const db = getFirestore(app); // Firestore database
export const rtdb = getDatabase(app); // Realtime Database (if you need it)
export default app;


