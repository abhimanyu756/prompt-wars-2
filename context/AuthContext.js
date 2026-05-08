'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithRedirect,
  signInWithPopup,
  getRedirectResult,
  signOut,
  GoogleAuthProvider,
} from 'firebase/auth';
import { auth, googleProvider } from '@/services/firebase';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Check for redirect result on page load
  useEffect(() => {
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          const credential = GoogleAuthProvider.credentialFromResult(result);
          if (credential?.accessToken) {
            setAccessToken(credential.accessToken);
            // Store token in sessionStorage so it persists across page loads
            sessionStorage.setItem('omnitrip_access_token', credential.accessToken);
          }
        } else {
          // Try to recover token from session storage
          const stored = sessionStorage.getItem('omnitrip_access_token');
          if (stored) setAccessToken(stored);
        }
      })
      .catch((err) => {
        console.error('Redirect result error:', err);
      });
  }, []);

  const loginWithGoogle = async () => {
    try {
      // Try popup first, fall back to redirect
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setAccessToken(credential.accessToken);
        sessionStorage.setItem('omnitrip_access_token', credential.accessToken);
      }
      return result.user;
    } catch (error) {
      console.warn('Popup failed, trying redirect:', error.code);
      // If popup is blocked or COOP issue, use redirect
      if (
        error.code === 'auth/popup-blocked' ||
        error.code === 'auth/popup-closed-by-user' ||
        error.code === 'auth/cancelled-popup-request' ||
        error.message?.includes('Cross-Origin')
      ) {
        await signInWithRedirect(auth, googleProvider);
        return null; // Page will redirect
      }
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setAccessToken(null);
      setUser(null);
      sessionStorage.removeItem('omnitrip_access_token');
    } catch (error) {
      console.error('Logout failed:', error.message);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, accessToken, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
