"use server";

import { revalidatePath } from "next/cache";
import { apiSend } from "@/lib/api/server";

export type ActionResult<T = undefined> = { ok: true; data?: T } | { ok: false; message: string };

export type PurposeInput = {
  title: string;
  summary: string;
  description: string;
  coverUrl: string;
  active: boolean;
  sortOrder: number;
};

export type PurposeDayInput = {
  title: string;
  verseReference: string;
  verseText: string;
  content: string;
  prayer: string;
};

const fail = (message: string | undefined, fallback: string): ActionResult<never> => ({ ok: false, message: message ?? fallback });

/** Campos vazios vão como null: a API guarda "sem valor", não texto vazio. */
const orNull = <T extends Record<string, unknown>>(input: T) =>
  Object.fromEntries(Object.entries(input).map(([key, value]) => [key, typeof value === "string" ? value.trim() || null : value]));

function refresh(id?: string) {
  revalidatePath("/admin/purposes");
  if (id) revalidatePath(`/admin/purposes/${id}`);
}

export async function createPurposeAction(input: PurposeInput): Promise<ActionResult<{ id: string }>> {
  const result = await apiSend("POST", "/admin/prayer-purposes", orNull(input));
  if (!result.ok) return fail(result.message, "Não foi possível criar o propósito.");
  refresh();
  return { ok: true, data: result.data as { id: string } };
}

export async function updatePurposeAction(id: string, input: Partial<PurposeInput>): Promise<ActionResult> {
  const result = await apiSend("PUT", `/admin/prayer-purposes/${id}`, orNull(input));
  if (!result.ok) return fail(result.message, "Não foi possível salvar o propósito.");
  refresh(id);
  return { ok: true };
}

export async function deletePurposeAction(id: string): Promise<ActionResult> {
  const result = await apiSend("DELETE", `/admin/prayer-purposes/${id}`);
  if (!result.ok) return fail(result.message, "Não foi possível excluir o propósito.");
  refresh();
  return { ok: true };
}

export async function savePurposeDayAction(purposeId: string, dayId: string | null, input: PurposeDayInput): Promise<ActionResult> {
  const result = dayId
    ? await apiSend("PUT", `/admin/prayer-purposes/${purposeId}/days/${dayId}`, orNull(input))
    : await apiSend("POST", `/admin/prayer-purposes/${purposeId}/days`, orNull(input));
  if (!result.ok) return fail(result.message, "Não foi possível salvar o dia.");
  refresh(purposeId);
  return { ok: true };
}

export async function movePurposeDayAction(purposeId: string, dayId: string, direction: "up" | "down"): Promise<ActionResult> {
  const result = await apiSend("POST", `/admin/prayer-purposes/${purposeId}/days/${dayId}/move`, { direction });
  if (!result.ok) return fail(result.message, "Não foi possível mover o dia.");
  refresh(purposeId);
  return { ok: true };
}

export async function deletePurposeDayAction(purposeId: string, dayId: string): Promise<ActionResult> {
  const result = await apiSend("DELETE", `/admin/prayer-purposes/${purposeId}/days/${dayId}`);
  if (!result.ok) return fail(result.message, "Não foi possível excluir o dia.");
  refresh(purposeId);
  return { ok: true };
}
