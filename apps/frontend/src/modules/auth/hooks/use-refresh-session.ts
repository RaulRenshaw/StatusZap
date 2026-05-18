/**
 * use-refresh-session.ts
 *
 * Chama POST /auth/refresh e atualiza o contexto de autenticação local
 * (localStorage + AuthContext) com os dados mais recentes do banco —
 * especialmente o accountPlan após um upgrade FREE → PREMIUM.
 *
 * Uso típico: chamar após o usuário retornar da tela de checkout do Mercado Pago.
 *
 * Exemplo:
 *   const { refreshSession, refreshing } = useRefreshSession();
 *   await refreshSession();   // token + user atualizados automaticamente
 */

import { useState, useCallback } from "react";
import { request } from "@/shared/services/http";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import type { AuthResponse } from "@/shared/services/api";

const SESSION_KEY = "sr:session";
const USER_KEY    = "sr:user";

export function useRefreshSession() {
  const { signOut } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshSession = useCallback(async () => {
    setRefreshing(true);
    setError(null);

    try {
      const data = await request<AuthResponse>("/auth/refresh", { method: "POST" });

      // Atualiza localStorage com os dados frescos do banco
      const updatedUser = {
        id:          data.user.id,
        email:       data.user.email,
        shopName:    data.user.shopName,
        roles:       data.user.roles,
        accountPlan: (data.user as any).accountPlan ?? "free",
      };
      const updatedSession = {
        token:     data.session.token,
        expiresAt: data.session.expiresAt,
      };

      localStorage.setItem(USER_KEY,    JSON.stringify(updatedUser));
      localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession));

      // Força recarga da página para o AuthProvider reler o localStorage
      // (alternativa sem reload: expor setUser/setSession no contexto)
      window.location.reload();
    } catch (err: any) {
      setError(err?.message ?? "Erro ao atualizar sessão.");
      // Token inválido ou expirado → forçar logout limpo
      if (err?.status === 401) {
        await signOut();
      }
    } finally {
      setRefreshing(false);
    }
  }, [signOut]);

  return { refreshSession, refreshing, error };
}
