/**
 * Chamadas à API a partir do navegador, pelo mesmo domínio (/api/v1 → API), para o cookie de sessão acompanhar.
 * Erros viram `ApiClientError` com a mensagem amigável que a API devolve.
 */

export class ApiClientError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string,
  ) {
    super(message);
  }
}

const FALLBACK: Record<number, string> = {
  401: "Sua sessão expirou. Entre novamente.",
  403: "Você não tem permissão para fazer isso.",
  404: "Não encontrado.",
  429: "Muitas tentativas. Aguarde um pouco e tente de novo.",
};

export async function apiClient<T = unknown>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  path: string,
  body?: unknown,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/v1${path}`, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError(0, "Sem conexão. Verifique sua internet e tente de novo.");
  }
  if (response.ok) {
    if (response.status === 204) return null as T;
    return (await response.json().catch(() => null)) as T;
  }
  const data = (await response.json().catch(() => ({}))) as { message?: string | string[]; code?: string };
  const message = Array.isArray(data.message) ? data.message[0] : data.message;
  throw new ApiClientError(
    response.status,
    message || FALLBACK[response.status] || "Algo deu errado. Tente novamente.",
    data.code,
  );
}

export const errorMessage = (error: unknown, fallback = "Algo deu errado. Tente novamente.") =>
  error instanceof Error && error.message ? error.message : fallback;
