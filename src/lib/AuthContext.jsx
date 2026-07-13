// @ts-nocheck

/** @typedef {{ type: string, message: string }} AuthError */
/** @typedef {{
 *  user: any,
 *  isAuthenticated: boolean,
 *  isLoadingAuth: boolean,
 *  isLoadingPublicSettings: boolean,
 *  authError: AuthError|null,
 *  appPublicSettings: any,
 *  authChecked: boolean,
 *  logout: (shouldRedirect?: boolean) => void,
 *  navigateToLogin: () => void,
 *  checkUserAuth: () => Promise<void>,
 *  checkAppState: () => Promise<void>
 * }} AuthContextValue
 */

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

import { appParams } from '@/lib/app-params';
import { authService } from '@/services/auth';

/** @type {React.Context<AuthContextValue|undefined>} */
const AuthContext = createContext(undefined);

/** @param {{ children: any }} props */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [appPublicSettings, setAppPublicSettings] = useState(null);

  const checkUserAuth = useCallback(async () => {
    setIsLoadingAuth(true);
    setAuthError(null);

    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      setIsAuthenticated(!!currentUser);
      setAuthChecked(true);
    } catch (error) {
      setUser(null);
      setIsAuthenticated(false);
      setAuthChecked(true);
      setAuthError({
        type: 'auth_required',
        message: 'Authentication required'
      });
    } finally {
      setIsLoadingAuth(false);
    }
  }, []);

  const checkAppState = useCallback(async () => {
    setIsLoadingPublicSettings(true);
    setAuthError(null);

    try {
      // Standalone mode: no Base44 "public settings".
      setAppPublicSettings({ id: appParams?.appId || 'app', public_settings: {} });
      await checkUserAuth();
    } catch (e) {
      setAuthError({ type: 'unknown', message: e?.message || 'Failed to load app' });
      setAuthChecked(true);
      setIsAuthenticated(false);
    } finally {
      setIsLoadingPublicSettings(false);
    }
  }, [checkUserAuth]);

  useEffect(() => {
    checkAppState();
  }, [checkAppState]);

  const logout = (shouldRedirect = true) => {
    authService.logout().finally(() => {
      setUser(null);
      setIsAuthenticated(false);
      setAuthError(null);
      setAuthChecked(true);
      if (shouldRedirect) window.location.href = '/login';
    });
  };

  const navigateToLogin = () => {
    window.location.href = '/login';
  };

  /** @type {AuthContextValue} */
  const value = {
    user,
    isAuthenticated,
    isLoadingAuth,
    isLoadingPublicSettings,
    authError,
    appPublicSettings,
    authChecked,
    logout,
    navigateToLogin,
    checkUserAuth,
    checkAppState
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

