// testNewFirebase.cjs
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc } = require('firebase/firestore');
require('dotenv').config({ path: '../../.env' }); // Adjust path as needed


const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
  measurementId: process.env.VITE_FIREBASE_MEASUREMENT_ID,
  databaseURL: process.env.VITE_FIREBASE_DATABASE_URL
};

console.log('Testing new Firebase project...');
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function test() {
  try {
    const testRef = collection(db, 'test');
    await addDoc(testRef, {
      message: 'New Firebase project is working!',
      timestamp: new Date().toISOString()
    });
    console.log('✅ New Firebase project is working correctly!');
  } catch (error) {
    console.error('❌ Error:', error.code, error.message);
  }
}

test();