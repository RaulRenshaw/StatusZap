export const SESSION_KEY = "sr:session";
export const USER_KEY = "sr:user";

export interface StoredSession {
  token: string;
  expiresAt?: string;
}

export interface StoredUser {
  id: string;
  email: string;
  shopName?: string;
  roles?: string[];
  accountPlan?: "free" | "premium";
  isNewSignup?: boolean;
}

export function loadStoredAuth(): { session: StoredSession | null; user: StoredUser | null } {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    return { session, user };
  } catch {
    return { session: null, user: null };
  }
}

export function saveStoredAuth(user: StoredUser, session: StoredSession) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredAuth() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredToken(): string | null {
  const { session } = loadStoredAuth();
  return session?.token ?? null;
}
