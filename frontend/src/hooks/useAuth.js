// =============================================================
//  ShopMe — useAuth Hook
//  Manages login, register, logout, and user session
// =============================================================

import { useState, useEffect, useCallback } from "react";
import { authAPI, getAccessToken } from "../services/api";

export function useAuth() {
  const [user,      setUser]      = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // On mount — restore session from stored token
  useEffect(() => {
    const restore = async () => {
      if (getAccessToken()) {
        const { data } = await authAPI.getProfile();
        if (data) setUser(data);
      }
      setAuthLoading(false);
    };
    restore();
  }, []);

  const login = useCallback(async (email, password) => {
    const { data, error } = await authAPI.login(email, password);
    if (error) return { error };
    setUser(data.user);
    return { data };
  }, []);

  const register = useCallback(async (payload) => {
    const { data, error } = await authAPI.register(payload);
    if (error) return { error };
    // Auto-login after register
    if (data.tokens) {
      const { setTokens } = await import("../services/api");
      setTokens(data.tokens.access, data.tokens.refresh);
    }
    setUser(data.user);
    return { data };
  }, []);

  const logout = useCallback(async () => {
    await authAPI.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const { data, error } = await authAPI.updateProfile(payload);
    if (data) setUser(data);
    return { data, error };
  }, []);

  return {
    user,
    isLoggedIn: !!user,
    authLoading,
    login,
    register,
    logout,
    updateProfile,
  };
}
