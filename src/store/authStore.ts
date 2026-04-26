import { create } from 'zustand';
import { type User as AuthUser, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  initializeAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
  initializeAuth: () => {
    onAuthStateChanged(auth, async (firebaseUser: AuthUser | null) => {
      if (!firebaseUser) {
        localStorage.removeItem('gymos_last_uid');
        set({ user: null, loading: false });
        return;
      }

      localStorage.setItem('gymos_last_uid', firebaseUser.uid);

      const baseUser: User = {
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName,
        photoURL: firebaseUser.photoURL,
        createdAt: new Date().toISOString(),
      };

      // Try cache first for instant feedback
      const cached = localStorage.getItem(`gymos_user_${firebaseUser.uid}`);
      if (cached) {
        set({ user: { ...baseUser, ...JSON.parse(cached) }, loading: false });
      }

      // Proactive Sync: Ensure the user exists in Firestore so they are searchable
      try {
        const docRef = doc(db, 'users', firebaseUser.uid);
        
        // Faster race for better perceived performance
        const userDoc = await Promise.race([
          getDoc(docRef),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Fast-path timeout")), 1500))
        ]) as any;
        
        let finalData: any = { ...baseUser };

        if (userDoc && userDoc.exists && userDoc.exists()) {
          const firestoreData = userDoc.data();
          finalData = { ...baseUser, ...firestoreData };
          
          // Keep Firestore in sync with Auth profile
          if (!firestoreData.displayName && firebaseUser.displayName) {
            setDoc(docRef, { 
              displayName: firebaseUser.displayName,
              photoURL: firebaseUser.photoURL || ""
            }, { merge: true }).catch(() => {});
          }
        } else {
          // USER DOES NOT EXIST IN FIRESTORE YET
          // Auto-provision basic profile so they appear in search results immediately
          console.log("Auto-provisioning user in Firestore...");
          await setDoc(docRef, {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
            photoURL: firebaseUser.photoURL || null,
            createdAt: new Date().toISOString(),
            isOnline: true
          }, { merge: true });
        }

        localStorage.setItem(`gymos_user_${firebaseUser.uid}`, JSON.stringify(finalData));
        set({ user: finalData, loading: false });
      } catch (err) {
        console.error("Auth sync error:", err);
        if (!cached) set({ user: baseUser, loading: false });
        else set({ loading: false });
      }
    });
  },
}));
