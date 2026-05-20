/**
 * AuthContext — integrado com backend.
 * Stores accountPlan so usePlan() can read without extra API calls.
 */
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/shared/services/api";
import { clearStoredAuth, loadStoredAuth, saveStoredAuth } from "@/shared/auth/session";
import { mapAuthResponse } from "@/modules/auth/utils/auth-mapper";

export interface AppUser {
  id: string;
  email: string;
  shopName?: string;
  roles?: string[];
  accountPlan?: "free" | "premium";
  isNewSignup?: boolean;
}

export interface AppSession {
  token: string;
  expiresAt?: string;
}

interface AuthContextValue {
  user: AppUser | null;
  session: AppSession | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, shopName?: string) => Promise<void>;
  signOut: () => Promise<void>;
  applySession: (user: AppUser, session: AppSession) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,    setUser]    = useState<AppUser | null>(null);
  const [session, setSession] = useState<AppSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { user: u, session: s } = loadStoredAuth();
    setUser(u);
    setSession(s);
    setLoading(false);
  }, []);

  function applySession(appUser: AppUser, appSession: AppSession) {
    setUser(appUser);
    setSession(appSession);
    saveStoredAuth(appUser, appSession);
  }

  function applyAuthResponse(data: Awaited<ReturnType<typeof api.login>>) {
    const { user: appUser, session: appSession } = mapAuthResponse(data);
    applySession(appUser, appSession);
  }

  async function signIn(email: string, password: string) {
    applyAuthResponse(await api.login(email, password));
  }

  async function signUp(email: string, password: string, shopName?: string) {
    const { user: appUser, session: appSession } = mapAuthResponse(
      await api.register(email, password, shopName)
    );
    applySession({ ...appUser, isNewSignup: true }, appSession);
  }

  async function signOut() {
    if (session?.token) api.logout().catch(() => {});
    clearStoredAuth();
    setUser(null);
    setSession(null);
  }

  return (
    <AuthContext.Provider value={{ user, session, loading, signIn, signOut, signUp, applySession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
