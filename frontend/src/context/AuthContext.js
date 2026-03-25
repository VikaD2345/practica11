import React, { createContext, useContext, useState, useEffect } from "react";
import { authApi } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (localStorage.getItem("accessToken")) {
      authApi.me()
        .then((r) => setUser(r.data))
        .catch(() => localStorage.clear())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const r = await authApi.login({ email, password });
    localStorage.setItem("accessToken",  r.data.accessToken);
    localStorage.setItem("refreshToken", r.data.refreshToken);
    const me = await authApi.me();
    setUser(me.data);
  };

  // ✅ Теперь принимает и передаёт role
  const register = async (email, first_name, last_name, password, role = "user") => {
    await authApi.register({ email, first_name, last_name, password, role });
    await login(email, password);
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  const isUser   = !!user;
  const isSeller = user?.role === "seller" || user?.role === "admin";
  const isAdmin  = user?.role === "admin";

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isUser, isSeller, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
