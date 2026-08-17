"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { login as loginRequest, register as registerRequest } from "@/lib/api";
import {
  clearSession,
  readSession,
  writeSession,
  type Session,
} from "@/lib/session";

type AuthContextValue = {
  session: Session | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSession(readSession());
    setReady(true);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      ready,
      async login(email, password) {
        const result = await loginRequest(email, password);
        const next = {
          token: result.token,
          userId: result.userId,
          email: result.email,
          displayName: result.displayName,
          role: result.role ?? "Author",
        };
        writeSession(next);
        setSession(next);
      },
      async register(email, password, displayName) {
        const result = await registerRequest(email, password, displayName);
        const next = {
          token: result.token,
          userId: result.userId,
          email: result.email,
          displayName: result.displayName,
          role: result.role ?? "Author",
        };
        writeSession(next);
        setSession(next);
      },
      logout() {
        clearSession();
        setSession(null);
      },
    }),
    [session, ready],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
