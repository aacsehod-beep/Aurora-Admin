"use client";

import React, { createContext, useContext, useState } from "react";
import { Role, User } from "@/lib/types";
import { MOCK_USERS } from "@/lib/constants";

interface AuthContextValue {
  user: User | null;
  role: Role | null;
  login: (userId: string) => void;
  logout: () => void;
  switchRole: (role: Role) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Default to admin for dev preview
const DEFAULT_USER = MOCK_USERS[0];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(DEFAULT_USER);

  function login(userId: string) {
    const found = MOCK_USERS.find((u) => u.id === userId);
    if (found) setUser(found);
  }

  function logout() {
    setUser(DEFAULT_USER);
  }

  function switchRole(role: Role) {
    const found = MOCK_USERS.find((u) => u.role === role);
    if (found) setUser(found);
  }

  return (
    <AuthContext.Provider value={{ user, role: user.role, login, logout, switchRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
