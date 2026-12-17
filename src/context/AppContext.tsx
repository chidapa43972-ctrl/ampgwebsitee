import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { INITIAL_CMS_DATA } from '../constants/cmsSeed';
import { auth, googleProvider } from '../firebase';
import { checkFirebaseAdminAccess } from '../services/firebaseCmsService';
import { fetchPublicCmsData, type DataMode } from '../services/cmsService';
import type { CmsDatabase, Language } from '../types/cms';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  cms: CmsDatabase;
  loading: boolean;
  error: string | null;
  dataMode: DataMode;
  refreshPublicData: () => Promise<void>;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  authReady: boolean;
  firebaseUser: User | null;
  isFirebaseAdmin: boolean;
  signInAdminWithGoogle: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [cms, setCms] = useState<CmsDatabase>(INITIAL_CMS_DATA);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [dataMode, setDataMode] = useState<DataMode>('firebase');
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3500);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const allowed = await checkFirebaseAdminAccess(user);
          setIsFirebaseAdmin(allowed);
        } catch {
          setIsFirebaseAdmin(false);
        }
      } else {
        setIsFirebaseAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInAdminWithGoogle = useCallback(async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    const allowed = await checkFirebaseAdminAccess(cred.user);
    setFirebaseUser(cred.user);
    setIsFirebaseAdmin(allowed);
  }, []);

  const signOutAdmin = useCallback(async () => {
    setAdminToken(null);
    setIsFirebaseAdmin(false);
    await signOut(auth);
  }, []);

  const refreshPublicData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchPublicCmsData();
      setCms(res.data);
      setDataMode(res.mode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load website data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  return (
    <AppContext.Provider
      value={{
        cms,
        loading,
        error,
        dataMode,
        refreshPublicData,
        adminToken,
        setAdminToken,
        authReady,
        firebaseUser,
        isFirebaseAdmin,
        signInAdminWithGoogle,
        signOutAdmin,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}

export function detectDefaultLanguage(): Language {
  if (typeof navigator !== 'undefined') {
    const lang = (navigator.language || '').toLowerCase();
    if (lang.startsWith('th')) return 'th';
  }
  return 'en';
}
