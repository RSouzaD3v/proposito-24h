"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { apiGet } from "@/lib/api/server";
import type { ComplaintStatus, ModerationWriter, ModerationWritersResponse, ReviewStatus } from "./_lib/moderation";

export type ModerationResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; message: string; code?: string; status?: number };

type SubscriptionFailure = { subscriptionId: string; readerId?: string };

/**
 * Igual ao `apiSend`, mas devolve também o `code` do erro: a exclusão precisa distinguir
 * "ainda tem leitores" (WRITER_HAS_READERS) dos demais conflitos.
 */
async function send<T>(method: "POST" | "PUT" | "DELETE", path: string, body?: unknown, fallback = "Não foi possível concluir a ação."): Promise<ModerationResult<T>> {
  const cookie = (await cookies()).toString();
  try {
    const response = await fetch(`${process.env.API_URL}/v1${path}`, {
      method,
      headers: {
        "x-proxy-key": process.env.INTERNAL_API_KEY ?? "",
        ...(cookie ? { cookie } : {}),
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
        origin: new URL(process.env.NEXTAUTH_URL ?? "").origin,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    if (response.ok) {
      const data = (response.status === 204 ? null : await response.json().catch(() => null)) as T;
      return { ok: true, data };
    }
    const data = (await response.json().catch(() => ({}))) as { message?: string | string[]; code?: string };
    const message = Array.isArray(data.message) ? data.message[0] : data.message;
    return { ok: false, status: response.status, code: data.code, message: message || fallback };
  } catch {
    return { ok: false, message: "Sem conexão com o servidor. Tente de novo." };
  }
}

function refresh() {
  revalidatePath("/admin/moderation", "layout");
  revalidatePath("/admin/readers");
}

async function run<T>(method: "POST" | "PUT" | "DELETE", path: string, body?: unknown, fallback?: string) {
  const result = await send<T>(method, path, body, fallback);
  if (result.ok) refresh();
  return result;
}

const trimmed = (value?: string | null) => value?.trim() || undefined;

export async function suspendWriterAction(writerId: string, reason?: string) {
  return run<{ ok: boolean; status: string }>("POST", `/admin/moderation/writers/${encodeURIComponent(writerId)}/suspend`, { reason: trimmed(reason) }, "Não foi possível suspender o escritor.");
}

export async function reactivateWriterAction(writerId: string) {
  return run<{ ok: boolean; status: string }>("POST", `/admin/moderation/writers/${encodeURIComponent(writerId)}/reactivate`, undefined, "Não foi possível reativar o escritor.");
}

export async function banWriterAction(writerId: string, reason: string) {
  return run<{ ok: boolean; blocked: { kind: string; value: string }[]; platformSubscriptionsNotCanceled: SubscriptionFailure[] }>(
    "POST",
    `/admin/moderation/writers/${encodeURIComponent(writerId)}/ban`,
    { reason: reason.trim() },
    "Não foi possível banir o escritor.",
  );
}

export async function reassignReadersAction(writerId: string, targetWriterId: string) {
  return run<{ moved: number; subscriptionsCanceled: number; subscriptionsNotCanceled: SubscriptionFailure[] }>(
    "POST",
    `/admin/moderation/writers/${encodeURIComponent(writerId)}/reassign-readers`,
    { targetWriterId },
    "Não foi possível remanejar os leitores.",
  );
}

export async function deleteWriterAction(writerId: string, confirmSlug: string) {
  return run<{ ok: boolean; subscriptionsNotCanceled: SubscriptionFailure[] }>(
    "POST",
    `/admin/moderation/writers/${encodeURIComponent(writerId)}/delete`,
    { confirmSlug: confirmSlug.trim() },
    "Não foi possível excluir o escritor.",
  );
}

export async function banReaderAction(readerId: string, reason: string) {
  return run<{ ok: boolean; subscriptionsNotCanceled: SubscriptionFailure[] }>(
    "POST",
    `/admin/moderation/readers/${encodeURIComponent(readerId)}/ban`,
    { reason: reason.trim() },
    "Não foi possível banir o leitor.",
  );
}

export async function unbanReaderAction(readerId: string) {
  return run<{ ok: boolean }>("POST", `/admin/moderation/readers/${encodeURIComponent(readerId)}/unban`, undefined, "Não foi possível desfazer o banimento.");
}

export async function updateComplaintAction(complaintId: string, status: ComplaintStatus, adminNote?: string) {
  return run<{ id: string; status: ComplaintStatus; adminNote: string | null; resolvedAt: string | null }>(
    "PUT",
    `/admin/moderation/complaints/${encodeURIComponent(complaintId)}`,
    { status, adminNote: trimmed(adminNote) },
    "Não foi possível atualizar a reclamação.",
  );
}

export async function setReviewStatusAction(kind: "writer" | "book", reviewId: string, status: ReviewStatus) {
  return run<{ ok: boolean; status: ReviewStatus }>(
    "PUT",
    `/admin/moderation/reviews/${kind}/${encodeURIComponent(reviewId)}`,
    { status },
    "Não foi possível alterar a avaliação.",
  );
}

export async function removeBanAction(banId: string) {
  return run<null>("DELETE", `/admin/moderation/bans/${encodeURIComponent(banId)}`, undefined, "Não foi possível remover o bloqueio.");
}

/** Escritores ativos para o destino do remanejamento (carregado só quando o diálogo abre). */
export async function activeWritersAction(): Promise<ModerationResult<Pick<ModerationWriter, "id" | "name" | "slug" | "readers" | "flags">[]>> {
  try {
    const data = await apiGet<ModerationWritersResponse>("/admin/moderation/writers?status=ACTIVE");
    return { ok: true, data: data.items.map(({ id, name, slug, readers, flags }) => ({ id, name, slug, readers, flags })) };
  } catch {
    return { ok: false, message: "Não foi possível carregar os escritores ativos." };
  }
}
