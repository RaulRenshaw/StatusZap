import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { usePlan } from "@/modules/subscription/hooks/usePlan";
import { useUsage } from "@/modules/plan/hooks/useUsage";
import { cn } from "@/shared/utils/utils";
import { trackProductEvent } from "@/shared/analytics/events";

export function UsageProgress() {
  const { isFree } = usePlan();
  const { usage, loading, percent, isAtLimit } = useUsage();
  const navigate = useNavigate();

  const isAt70 = percent >= 70 && percent < 90;
  const isAt90 = percent >= 90 && percent < 100;

  useEffect(() => {
    if (!usage || !isFree || loading) return;
    if (isAt70 || isAt90 || isAtLimit) {
      trackProductEvent("paywall_viewed", { percent, current: usage.current, limit: usage.limit });
    }
    if (isAtLimit) {
      trackProductEvent("os_limit_reached", { current: usage.current, limit: usage.limit });
    }
  }, [isAt70, isAt90, isAtLimit, isFree, loading, percent, usage]);

  if (!isFree || loading || !usage || percent < 50) return null;

  return (
    <div
      className={cn(
        "rounded-xl border p-4 transition-colors",
        isAtLimit
          ? "border-destructive/40 bg-destructive/5"
          : isAt90
          ? "border-red-200 bg-red-50"
          : isAt70
          ? "border-yellow-200 bg-yellow-50"
          : "border-border bg-card"
      )}
    >
      <div className="mb-2 flex items-center justify-between">
        <p
          className={cn(
            "text-sm font-medium",
            isAtLimit
              ? "text-destructive"
              : isAt90
              ? "text-red-700"
              : isAt70
              ? "text-yellow-700"
              : "text-foreground"
          )}
        >
          {isAtLimit ? "Limite de ordens atingido" : "Ordens ativas"}
        </p>
        <span
          className={cn(
            "tabular-nums text-sm font-semibold",
            isAtLimit
              ? "text-destructive"
              : isAt90
              ? "text-red-700"
              : isAt70
              ? "text-yellow-700"
              : "text-muted-foreground"
          )}
        >
          {usage.current} / {usage.limit}
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            isAtLimit ? "bg-destructive" : isAt90 ? "bg-red-500" : isAt70 ? "bg-yellow-500" : "bg-primary"
          )}
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        {isAtLimit ? (
          <>
            Voce atingiu o limite do plano gratuito. Continue cadastrando novos servicos, remova a marca
            "Powered by StatusZap" e passe ainda mais profissionalismo com sua propria identidade visual.
            Pague via PIX e libere o sistema instantaneamente. {" "}
            <button
              onClick={() => navigate("/assinar")}
              className="font-semibold text-primary underline decoration-dotted hover:no-underline"
            >
              Liberar Sistema via PIX - R$ 29/mes
            </button>
          </>
        ) : isAt90 ? (
          <>
            Faltam apenas 2 OS para atingir o limite do plano gratuito. {" "}
            <button
              onClick={() => navigate("/assinar")}
              className="font-semibold text-primary underline decoration-dotted hover:no-underline"
            >
              Liberar OS ilimitadas via PIX
            </button>
          </>
        ) : isAt70 ? (
          <>
            Voce ja utilizou 70% do plano gratuito. {" "}
            <button
              onClick={() => navigate("/assinar")}
              className="font-semibold text-primary underline decoration-dotted hover:no-underline"
            >
              Conhecer Premium
            </button>
          </>
        ) : (
          <>
            Restam {usage.limit - usage.current} ordens no plano gratuito. {" "}
            <button
              onClick={() => navigate("/assinar")}
              className="font-semibold text-primary underline decoration-dotted hover:no-underline"
            >
              Upgrade para ilimitado
            </button>
          </>
        )}
      </p>
    </div>
  );
}
