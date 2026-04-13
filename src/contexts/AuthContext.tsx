import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';

interface UserProfile {
  uid: string;
  email: string;
  persona: 'cade' | 'morgan' | null;
  streak: number;
  lastCompleted: string;
  xp: number;
}

interface SharedState {
  cadeLastCompleted: string;
  morganLastCompleted: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  sharedState: SharedState | null;
  loading: boolean;
  setPersona: (persona: 'cade' | 'morgan') => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  updateSharedState: (data: Partial<SharedState>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  sharedState: null,
  loading: true,
  setPersona: async () => {},
  updateProfile: async () => {},
  updateSharedState: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [sharedState, setSharedState] = useState<SharedState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const docRef = doc(db, 'users', currentUser.uid);
        const unsubscribeProfile = onSnapshot(docRef, (docSnap) => {
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
          } else {
            // Create default profile
            const newProfile: UserProfile = {
              uid: currentUser.uid,
              email: currentUser.email || '',
              persona: null,
              streak: 0,
              lastCompleted: '',
              xp: 0,
            };
            setDoc(docRef, newProfile).catch(console.error);
            setProfile(newProfile);
          }
          setLoading(false);
        }, (error) => {
          console.error("Error fetching profile:", error);
          setLoading(false);
        });

        const sharedRef = doc(db, 'shared', 'couple');
        const unsubscribeShared = onSnapshot(sharedRef, (docSnap) => {
          if (docSnap.exists()) {
            setSharedState(docSnap.data() as SharedState);
          } else {
            const newState: SharedState = {
              cadeLastCompleted: '',
              morganLastCompleted: '',
            };
            setDoc(sharedRef, newState).catch(console.error);
            setSharedState(newState);
          }
        });

        return () => {
          unsubscribeProfile();
          unsubscribeShared();
        };
      } else {
        setProfile(null);
        setSharedState(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const setPersona = async (persona: 'cade' | 'morgan') => {
    if (!user) return;
    const docRef = doc(db, 'users', user.uid);
    await setDoc(docRef, { persona }, { merge: true });
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;
    const docRef = doc(db, 'users', user.uid);
    await setDoc(docRef, data, { merge: true });
  };

  const updateSharedState = async (data: Partial<SharedState>) => {
    const docRef = doc(db, 'shared', 'couple');
    await setDoc(docRef, data, { merge: true });
  };

  return (
    <AuthContext.Provider value={{ user, profile, sharedState, loading, setPersona, updateProfile, updateSharedState }}>
      {children}
    </AuthContext.Provider>
  );
};
