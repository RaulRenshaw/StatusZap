import type { AccountPlan } from "@/modules/subscription/types";
import type { AuthResponse } from "@/shared/services/api";
import type { AppSession, AppUser } from "@/modules/auth/hooks/use-auth";

export function mapAuthResponse(data: AuthResponse): { user: AppUser; session: AppSession } {
  const user: AppUser = {
    id: data.user.id,
    email: data.user.email,
    shopName: data.user.shopName,
    roles: data.user.roles,
    accountPlan: ((data.user as any).accountPlan as AccountPlan) ?? "free",
  };

  const session: AppSession = {
    token: data.session.token,
    expiresAt: data.session.expiresAt,
  };

  return { user, session };
}
