import { ApiError } from "@/shared/services/http";

/** Extrai mensagem legivel de erros desconhecidos */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "Nao foi possivel concluir a solicitacao. Tente novamente.";
}
