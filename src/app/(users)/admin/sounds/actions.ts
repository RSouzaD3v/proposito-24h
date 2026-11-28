"use server";

import { revalidatePath } from "next/cache";
import { apiSend } from "@/lib/api/server";

export type ActionResult<T = undefined> = { ok: true; data?: T } | { ok: false; message: string };

export type SoundTier = "FREE" | "SUBSCRIPTION" | "PAID_PATRON";
export type SoundCategory = "INSTRUMENTAL" | "NATURE";

export type AtmosphereSoundInput = {
  label: string;
  category: SoundCategory;
  icon: string;
  colorFrom: string;
  colorTo: string;
  audioUrl: string;
  defaultTier: SoundTier;
  active: boolean;
};

export type UploadTarget = { url: string; publicUrl: string };

const fail = (message: string | undefined, fallback: string): ActionResult<never> => ({ ok: false, message: message ?? fallback });

/** URL assinada (60 s) para o navegador enviar o áudio direto para o R2. */
export async function soundUploadUrlAction(contentType: string, fileName: string): Promise<ActionResult<UploadTarget>> {
  const result = await apiSend("POST", "/admin/atmosphere-sounds/upload-url", { contentType, fileName });
  if (!result.ok) return fail(result.message, "Não foi possível preparar o envio do áudio.");
  const data = result.data as UploadTarget;
  return { ok: true, data: { url: data.url, publicUrl: data.publicUrl } };
}

/** Apaga do R2 um áudio enviado que não foi salvo. */
export async function discardSoundUploadAction(url: string): Promise<void> {
  await apiSend("POST", "/admin/atmosphere-sounds/discard-upload", { url });
}

export async function createSoundAction(input: AtmosphereSoundInput): Promise<ActionResult> {
  const result = await apiSend("POST", "/admin/atmosphere-sounds", input);
  if (!result.ok) return fail(result.message, "Não foi possível salvar o som.");
  revalidatePath("/admin/sounds");
  return { ok: true };
}

export async function updateSoundAction(id: string, input: Partial<AtmosphereSoundInput> & { sortOrder?: number }): Promise<ActionResult> {
  const result = await apiSend("PUT", `/admin/atmosphere-sounds/${id}`, input);
  if (!result.ok) return fail(result.message, "Não foi possível salvar o som.");
  revalidatePath("/admin/sounds");
  return { ok: true };
}

export async function deleteSoundAction(id: string): Promise<ActionResult> {
  const result = await apiSend("DELETE", `/admin/atmosphere-sounds/${id}`);
  if (!result.ok) return fail(result.message, "Não foi possível excluir o som.");
  revalidatePath("/admin/sounds");
  return { ok: true };
}
