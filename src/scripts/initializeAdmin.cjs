

// setupFirestoreAdmin.cjs
const { initializeApp } = require('firebase/app');
const { getAuth, createUserWithEmailAndPassword } = require('firebase/auth');
const { getFirestore, doc, setDoc, Timestamp } = require('firebase/firestore');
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

console.log('Firebase Config:', firebaseConfig);

console.log('Setting up Firestore admin for new project...');
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function setupAdmin() {
  const email = "admin@example.com";
  const password = "admin123";
  
  try {
    console.log('Creating admin user...');
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;
    
    console.log('Creating admin document in Firestore...');
    const adminDocRef = doc(db, 'admins', uid);
    
    await setDoc(adminDocRef, {
      email: email,
      name: 'Super Admin',
      createdAt: Timestamp.now(),
      isAdmin: true,
      role: 'super-admin',
      status: 'active',
      uid: uid,
      permissions: ['all']
    });
    
    console.log('\n🎉 ADMIN SETUP COMPLETE!');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('UID:', uid);
    console.log('\n✅ Ready to login!');
    
  } catch (error) {
    console.error('Error:', error.code, error.message);
  }
}

setupAdmin();