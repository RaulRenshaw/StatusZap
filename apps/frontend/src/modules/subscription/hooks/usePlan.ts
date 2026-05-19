import { useMemo } from "react";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import type { AccountPlan } from "@/modules/subscription/types";

export function usePlan(): { plan: AccountPlan; isFree: boolean; isPremium: boolean } {
  const { user } = useAuth();

  const plan = useMemo<AccountPlan>(() => {
    return user?.accountPlan ?? "free";
  }, [user?.accountPlan]);

  return {
    plan,
    isFree: plan === "free",
    isPremium: plan === "premium",
  };
}
