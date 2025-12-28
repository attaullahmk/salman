
// context/AuthContext.tsx
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc,
  Timestamp,
  collection,
  query,
  where,
  getDocs,
  updateDoc
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  createSuperAdmin: (email: string, password: string, name?: string) => Promise<void>;
  isAuthenticated: boolean;
  loading: boolean;
  canManageAdmins: () => boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(() => {
    // Try to load user from localStorage on initial render
    const savedUser = localStorage.getItem('portfolio_admin_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // Save user to localStorage whenever it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('portfolio_admin_user', JSON.stringify(user));
      localStorage.setItem('portfolio_admin_timestamp', Date.now().toString());
    } else {
      localStorage.removeItem('portfolio_admin_user');
      localStorage.removeItem('portfolio_admin_timestamp');
    }
  }, [user]);

  const canManageAdmins = () => {
    return user?.role === 'super-admin';
  };

  useEffect(() => {
    console.log("🔥 AuthProvider: Setting up auth listener for Firestore");
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log("🔄 Auth state changed:", firebaseUser?.email);
      setFirebaseUser(firebaseUser);

      if (firebaseUser) {
        try {
          // Check if user is admin in Firestore (admins collection only)
          console.log("📋 Checking admin status in admins collection for:", firebaseUser.uid);
          const adminDocRef = doc(db, 'admins', firebaseUser.uid);
          const adminSnapshot = await getDoc(adminDocRef);
          
          if (adminSnapshot.exists()) {
            const adminData = adminSnapshot.data();
            console.log("✅ Admin data found:", adminData);
            
            const formattedUser: User = {
              id: firebaseUser.uid,
              email: firebaseUser.email || '',
              name: adminData.name || firebaseUser.email?.split('@')[0] || 'Admin',
              role: adminData.role || 'admin',
              status: adminData.status || 'active',
              createdAt: adminData.createdAt?.toDate?.()?.toISOString() || 
                        adminData.createdAt || 
                        new Date().toISOString(),
              permissions: adminData.permissions || [],
              isSuperAdmin: adminData.role === 'super-admin'
            };
            setUser(formattedUser);
            
            // Update last login time
            try {
              await updateDoc(adminDocRef, {
                lastLogin: Timestamp.now()
              });
            } catch (updateError) {
              console.warn("Could not update last login:", updateError);
            }
          } else {
            console.warn('User is not an admin - no record found in admins collection');
            await auth.signOut();
            setUser(null);
            localStorage.removeItem('portfolio_admin_user');
          }
        } catch (error) {
          console.error('❌ Error checking admin status:', error);
          setUser(null);
          localStorage.removeItem('portfolio_admin_user');
        }
      } else {
        console.log("👤 No firebase user");
        setUser(null);
        localStorage.removeItem('portfolio_admin_user');
      }
      
      setLoading(false);
      if (!initialized) setInitialized(true);
    });

    return () => {
      console.log("🧹 AuthProvider: Cleaning up auth listener");
      unsubscribe();
    };
  }, [initialized]);

  const login = async (email: string, password: string) => {
    console.log("🔐 Attempting login for:", email);
    
    try {
      setLoading(true);
      
      // First, try to sign in
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log("✅ Firebase auth successful, UID:", userCredential.user.uid);
      
      // Check if user is admin in Firestore (admins collection only)
      const adminDocRef = doc(db, 'admins', userCredential.user.uid);
      const adminSnapshot = await getDoc(adminDocRef);
      
      console.log("📋 Admin check result:", adminSnapshot.exists());
      
      if (!adminSnapshot.exists()) {
        console.log("❌ User not found in admins collection");
        await auth.signOut();
        localStorage.removeItem('portfolio_admin_user');
        throw new Error('Access denied. Admin privileges required.');
      }
      
      // Admin found in admins collection
      const adminData = adminSnapshot.data();
      console.log("✅ Admin data retrieved from admins collection:", adminData);
      
      const formattedUser: User = {
        id: userCredential.user.uid,
        email: userCredential.user.email || '',
        name: adminData.name || userCredential.user.email?.split('@')[0] || 'Admin',
        role: adminData.role || 'admin',
        status: adminData.status || 'active',
        createdAt: adminData.createdAt?.toDate?.()?.toISOString() || 
                  adminData.createdAt || 
                  new Date().toISOString(),
        permissions: adminData.permissions || [],
        isSuperAdmin: adminData.role === 'super-admin'
      };
      
      setUser(formattedUser);
      setFirebaseUser(userCredential.user);
      
      // Update last login in admins collection
      await updateDoc(adminDocRef, {
        lastLogin: Timestamp.now()
      });
      
      console.log("🎉 Login successful for user:", email);
      
    } catch (error: any) {
      console.error('❌ Login error details:', error.code, error.message);
      
      let errorMessage = 'Login failed';
      
      switch (error.code) {
        case 'auth/invalid-email':
          errorMessage = 'Invalid email address format';
          break;
        case 'auth/user-disabled':
          errorMessage = 'This account has been disabled';
          break;
        case 'auth/user-not-found':
          errorMessage = 'No account found with this email';
          break;
        case 'auth/wrong-password':
          errorMessage = 'Incorrect password';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Too many failed attempts. Please try again later';
          break;
        case 'auth/network-request-failed':
          errorMessage = 'Network error. Please check your connection';
          break;
        case 'auth/invalid-credential':
          errorMessage = 'Invalid credentials';
          break;
        default:
          if (error.message.includes('Admin privileges required')) {
            errorMessage = error.message;
          } else {
            errorMessage = error.message || 'Login failed. Please try again.';
          }
      }
      
      // Clear any stored user on login failure
      localStorage.removeItem('portfolio_admin_user');
      localStorage.removeItem('portfolio_admin_timestamp');
      
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    console.log("🚪 Starting logout process...");
    
    try {
      // Clear all browser storage related to auth
      localStorage.removeItem('portfolio_admin_user');
      localStorage.removeItem('portfolio_admin_timestamp');
      
      // Clear other Firebase storage
      Object.keys(localStorage).forEach(key => {
        if (key.includes('firebase') || key.includes('Firebase')) {
          localStorage.removeItem(key);
        }
      });
      
      // SessionStorage
      sessionStorage.clear();

      // Clear Firestore/IndexedDB cache
      const clearDatabaseCaches = async () => {
        try {
          if (db && (db as any).clearPersistence) {
            await (db as any).clearPersistence();
          }
          
          if (typeof window !== 'undefined' && window.indexedDB) {
            if (window.indexedDB.databases) {
              const databases = await window.indexedDB.databases();
              databases.forEach(dbInfo => {
                if (dbInfo.name) {
                  window.indexedDB.deleteDatabase(dbInfo.name);
                }
              });
            } else {
              const dbNames = [
                'firebaseLocalStorageDb',
                'firestore/[DEFAULT]/dostm-b855a/main',
                'firestore/[DEFAULT]/dostm-b855a',
                'FirebaseStorage'
              ];
              
              dbNames.forEach(dbName => {
                try {
                  window.indexedDB.deleteDatabase(dbName);
                } catch (e) {
                  // Ignore errors
                }
              });
            }
          }
        } catch (dbError) {
          console.warn('Database cache clear warning:', dbError);
        }
      };

      await clearDatabaseCaches();
      
      // Sign out from Firebase Auth (do this LAST)
      await signOut(auth);
      
      // Clear React state
      setUser(null);
      setFirebaseUser(null);
      
      console.log('✅ Logout completed successfully');
      
    } catch (error: any) {
      console.error('❌ Logout error:', error);
      
      // Even if there's an error, try to clear state
      localStorage.clear();
      sessionStorage.clear();
      setUser(null);
      setFirebaseUser(null);
      
      throw new Error('Logout completed with warnings');
    }
  };

  const createSuperAdmin = async (email: string, password: string, name?: string) => {
    console.log("👑 Creating SUPER ADMIN:", email);
    
    // Check if current user is super-admin
    if (user?.role !== 'super-admin') {
      throw new Error('Only super-admin can create new super-admins');
    }
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      console.log("✅ User created in Authentication, UID:", userCredential.user.uid);
      
      const adminName = name || email.split('@')[0];
      
      // Store admin info in Firestore (admins collection only)
      const adminDocRef = doc(db, 'admins', userCredential.user.uid);
      
      const adminData = {
        email: email,
        name: adminName,
        createdAt: Timestamp.now(),
        role: 'super-admin',
        status: 'active',
        uid: userCredential.user.uid,
        permissions: ['all'],
        createdBy: user?.id
      };
      
      // Create in admins collection
      await setDoc(adminDocRef, adminData);
      
      console.log("✅ Super Admin created in Firestore");
      return userCredential.user.uid;
      
    } catch (error: any) {
      console.error('❌ Create super-admin error:', error.code, error.message);
      
      let errorMessage = 'Failed to create super-admin';
      
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'Email already in use';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Invalid email address';
          break;
        case 'auth/weak-password':
          errorMessage = 'Password should be at least 6 characters';
          break;
        case 'auth/operation-not-allowed':
          errorMessage = 'Email/password accounts are not enabled. Please check Firebase Console';
          break;
        case 'permission-denied':
          errorMessage = 'Permission denied. Please check Firestore security rules';
          break;
      }
      
      throw new Error(errorMessage);
    }
  };

  const value: AuthContextType = {
    user,
    firebaseUser,
    login,
    logout,
    createSuperAdmin,
    isAuthenticated: !!user,
    loading,
    canManageAdmins
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};