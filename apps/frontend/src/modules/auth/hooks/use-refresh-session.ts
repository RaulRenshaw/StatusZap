import { useState, useCallback } from "react";
import { request } from "@/shared/services/http";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import type { AuthResponse } from "@/shared/services/api";
import { mapAuthResponse } from "@/modules/auth/utils/auth-mapper";

export function useRefreshSession() {
  const { signOut, applySession } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshSession = useCallback(async () => {
    setRefreshing(true);
    setError(null);

    try {
      const data = await request<AuthResponse>("/auth/refresh", { method: "POST" });
      const { user, session } = mapAuthResponse(data);
      applySession(user, session);
    } catch (err: any) {
      setError(err?.message ?? "Erro ao atualizar sessao.");
      if (err?.status === 401) {
        await signOut();
      }
    } finally {
      setRefreshing(false);
    }
  }, [applySession, signOut]);

  return { refreshSession, refreshing, error };
}
