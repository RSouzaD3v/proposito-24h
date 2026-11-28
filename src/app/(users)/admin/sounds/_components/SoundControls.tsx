"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Check, FileAudio, Lock, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ButtonSpinner } from "@/components/ui/loading-state";
import { ATMOSPHERE_ICONS, atmosphereIcon } from "@/lib/atmosphere/icons";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "../../_components/ConfirmDialog";
import {
  createSoundAction,
  deleteSoundAction,
  discardSoundUploadAction,
  soundUploadUrlAction,
  updateSoundAction,
  type AtmosphereSoundInput,
  type SoundCategory,
  type SoundTier,
} from "../actions";

/** Mesmo limite da API (ATMOSPHERE_LIMITS). */
const LABEL_MAX = 40;
const MAX_BYTES = 25 * 1024 * 1024;
const ACCEPT = "audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/m4a,audio/aac,.mp3,.m4a,.aac";

export type AtmosphereSound = {
  id: string;
  label: string;
  category: SoundCategory;
  icon: string;
  colorFrom: string;
  colorTo: string;
  audioUrl: string;
  defaultTier: SoundTier;
  active: boolean;
  sortOrder: number;
  hiddenByWriters: number;
};

export const CATEGORY_LABEL: Record<SoundCategory, string> = { INSTRUMENTAL: "Músicas instrumentais", NATURE: "Sons da criação" };

export const TIER_LABEL: Record<SoundTier, string> = {
  FREE: "Grátis",
  SUBSCRIPTION: "Assinantes",
  PAID_PATRON: "Assinantes ou compra",
};

/** Gradientes no mesmo tom dos sons que já vêm no app. */
const PRESETS: [string, string][] = [
  ["#3b3a36", "#141311"],
  ["#8a5a2b", "#2e1a0c"],
  ["#8c6a2f", "#2a1d0b"],
  ["#7a3622", "#24100a"],
  ["#d28a3c", "#3a2414"],
  ["#4f6b63", "#16231f"],
  ["#3f7a5a", "#10261b"],
  ["#7f9a3f", "#24300f"],
  ["#3c7a97", "#0f2733"],
  ["#5a4f86", "#17132b"],
];

/** Mesmo cartão do leitor (app e web), para o admin ver como vai ficar. */
export function SoundTilePreview({
  label,
  icon,
  colors,
  locked,
  className,
}: {
  label: string;
  icon: string;
  colors: [string, string];
  locked?: boolean;
  className?: string;
}) {
  const Icon = atmosphereIcon(icon);
  return (
    <div
      className={cn("relative flex h-[120px] w-[104px] shrink-0 flex-col justify-end overflow-hidden rounded-2xl border-[1.5px] border-white/15 p-2 text-white", className)}
      style={{ backgroundImage: `linear-gradient(to bottom, transparent 35%, rgb(0 0 0 / 0.55)), linear-gradient(to bottom, ${colors[0]}, ${colors[1]})` }}
    >
      <Icon className="absolute top-5 left-1/2 size-8 -translate-x-1/2 text-white/90" strokeWidth={1.6} aria-hidden />
      <span className="line-clamp-2 text-center text-[12.5px] leading-4 font-semibold">{label || "Nome do som"}</span>
      {locked && (
        <span className="absolute top-1.5 left-1.5 flex items-center gap-1 rounded-full bg-black/55 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wide text-[#f4efe4]">
          <Lock className="size-2.5" aria-hidden /> Assinantes
        </span>
      )}
    </div>
  );
}

function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
      {children}
    </p>
  );
}

type Form = Omit<AtmosphereSoundInput, "audioUrl"> & { audioUrl: string; fileName: string };

function initialForm(item?: AtmosphereSound, category: SoundCategory = "NATURE"): Form {
  return {
    label: item?.label ?? "",
    category: item?.category ?? category,
    icon: item?.icon ?? (category === "NATURE" ? "leaf" : "music"),
    colorFrom: item?.colorFrom ?? PRESETS[5][0],
    colorTo: item?.colorTo ?? PRESETS[5][1],
    audioUrl: item?.audioUrl ?? "",
    defaultTier: item?.defaultTier ?? "SUBSCRIPTION",
    active: item?.active ?? true,
    fileName: "",
  };
}

const formatDuration = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, "0")}`;

/** Cria (sem `item`) ou edita um som. O áudio sobe direto para o R2 assim que é escolhido. */
export function SoundDialog({ item, category }: { item?: AtmosphereSound; category?: SoundCategory }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Form>(() => initialForm(item, category));
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);
  /** Áudios enviados nesta edição e ainda não salvos: apagados do R2 se o admin desistir. */
  const pendingUploads = useRef<string[]>([]);

  useEffect(() => {
    if (!open) return;
    setForm(initialForm(item, category));
    setError(null);
    setProgress(0);
    setDuration(null);
    pendingUploads.current = [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((current) => ({ ...current, [key]: value }));

  const discardPending = (keep?: string) => {
    for (const url of pendingUploads.current) if (url !== keep) void discardSoundUploadAction(url);
    pendingUploads.current = [];
  };

  const close = (next: boolean) => {
    if (pending || uploading) return;
    if (!next) discardPending();
    setOpen(next);
  };

  const upload = async (file: File) => {
    setError(null);
    if (file.size > MAX_BYTES) return setError("O áudio pode ter até 25 MB. Exporte em MP3 de 128–192 kbps.");
    const contentType = file.type || (file.name.toLowerCase().endsWith(".m4a") ? "audio/mp4" : file.name.toLowerCase().endsWith(".aac") ? "audio/aac" : "audio/mpeg");
    setUploading(true);
    setProgress(0);
    try {
      const target = await soundUploadUrlAction(contentType, file.name);
      if (!target.ok || !target.data) throw new Error(target.ok ? undefined : target.message);
      // XMLHttpRequest para mostrar o progresso (fetch ainda não informa o envio).
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", target.data!.url);
        xhr.setRequestHeader("Content-Type", contentType);
        xhr.upload.onprogress = (event) => event.lengthComputable && setProgress(event.loaded / event.total);
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error()));
        xhr.onerror = () => reject(new Error());
        xhr.send(file);
      });
      pendingUploads.current.push(target.data.publicUrl);
      setForm((current) => ({
        ...current,
        audioUrl: target.data!.publicUrl,
        fileName: file.name,
        label: current.label || file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, LABEL_MAX),
      }));
    } catch (failure) {
      setError((failure as Error).message || "Não foi possível enviar o áudio. Tente de novo.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const label = form.label.replace(/\s+/g, " ").trim();
    if (!label) return setError("Dê um nome ao som.");
    if (label.length > LABEL_MAX) return setError(`O nome pode ter até ${LABEL_MAX} caracteres.`);
    if (!form.audioUrl) return setError("Envie o áudio do som.");
    const { fileName: _fileName, ...input } = { ...form, label };
    startTransition(async () => {
      const result = item ? await updateSoundAction(item.id, input) : await createSoundAction(input);
      if (!result.ok) return setError(result.message);
      discardPending(input.audioUrl);
      setOpen(false);
      router.refresh();
    });
  };

  const colors: [string, string] = [form.colorFrom, form.colorTo];

  return (
    <>
      {item ? (
        <Button variant="ghost" size="icon" className="size-8 rounded-full text-[var(--liquid-muted)]" onClick={() => setOpen(true)} aria-label={`Editar ${item.label}`}>
          <Pencil className="size-4" />
        </Button>
      ) : (
        <Button onClick={() => setOpen(true)} className="rounded-full">
          <Plus className="size-4" /> Novo som
        </Button>
      )}

      <Dialog open={open} onOpenChange={close}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{item ? "Editar som" : "Novo som"}</DialogTitle>
            <DialogDescription>
              O áudio vai para o CDN e aparece na Atmosfera Devocional do app e da web. Use um trecho que emende no fim (ele toca em loop).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="grid gap-5">
            <div className="grid gap-6 md:grid-cols-[1fr_180px]">
              <div className="grid gap-4">
                <div className="grid gap-1.5">
                  <Label>Áudio</Label>
                  <input ref={fileInput} type="file" accept={ACCEPT} className="hidden" onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])} />
                  <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed p-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--admin-sunken)] text-[var(--liquid-ink)]">
                      {uploading ? <ButtonSpinner /> : <FileAudio className="size-4" aria-hidden />}
                    </span>
                    <div className="min-w-0 flex-1 text-sm">
                      {uploading ? (
                        <>
                          <p className="font-medium">Enviando… {Math.round(progress * 100)}%</p>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--admin-sunken)]">
                            <div className="h-full bg-[var(--liquid-ink)] transition-[width]" style={{ width: `${progress * 100}%` }} />
                          </div>
                        </>
                      ) : form.audioUrl ? (
                        <p className="flex items-center gap-1.5 truncate font-medium">
                          <Check className="size-4 shrink-0 text-emerald-700" aria-hidden />
                          {form.fileName || "Áudio enviado"}
                          {duration != null && <span className="font-normal text-[var(--liquid-muted)]">· {formatDuration(duration)}</span>}
                        </p>
                      ) : (
                        <p className="text-[var(--liquid-muted)]">MP3, M4A ou AAC, até 25 MB.</p>
                      )}
                    </div>
                    <Button type="button" variant="outline" size="sm" className="rounded-full" disabled={uploading || pending} onClick={() => fileInput.current?.click()}>
                      <Upload className="size-3.5" /> {form.audioUrl ? "Trocar" : "Escolher arquivo"}
                    </Button>
                  </div>
                  {form.audioUrl && !uploading && (
                     
                    <audio
                      key={form.audioUrl}
                      src={form.audioUrl}
                      controls
                      preload="metadata"
                      className="mt-1 h-9 w-full"
                      onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setDuration(e.currentTarget.duration)}
                    />
                  )}
                </div>

                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sound-label">Nome</Label>
                    <span className={cn("text-xs tabular-nums", form.label.length > LABEL_MAX ? "font-semibold text-red-600" : "text-slate-500")}>
                      {form.label.length}/{LABEL_MAX}
                    </span>
                  </div>
                  <Input id="sound-label" value={form.label} onChange={(e) => set("label", e.target.value)} placeholder="Ex.: Fogueira à noite" />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-1.5">
                    <Label>Seção</Label>
                    <Select value={form.category} onValueChange={(value) => set("category", value as SoundCategory)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="INSTRUMENTAL">{CATEGORY_LABEL.INSTRUMENTAL}</SelectItem>
                        <SelectItem value="NATURE">{CATEGORY_LABEL.NATURE}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-1.5">
                    <Label>Acesso padrão</Label>
                    <Select value={form.defaultTier} onValueChange={(value) => set("defaultTier", value as SoundTier)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(Object.keys(TIER_LABEL) as SoundTier[]).map((tier) => (
                          <SelectItem key={tier} value={tier}>
                            {TIER_LABEL[tier]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <p className="-mt-2 text-xs text-slate-500">
                  Vale para os escritores que ainda não escolheram. Cada escritor pode liberar grátis, deixar só para assinantes ou não oferecer o som.
                </p>

                <div className="grid gap-1.5">
                  <Label>Ícone</Label>
                  <div role="radiogroup" aria-label="Ícone" className="grid grid-cols-7 gap-1.5 sm:grid-cols-10">
                    {ATMOSPHERE_ICONS.map(({ key, label, icon: Icon }) => (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={form.icon === key}
                        aria-label={label}
                        title={label}
                        onClick={() => set("icon", key)}
                        className={cn(
                          "flex aspect-square items-center justify-center rounded-lg border text-[var(--liquid-ink)] transition-colors",
                          form.icon === key ? "border-[var(--liquid-ink)] bg-[var(--admin-sunken)]" : "border-transparent hover:bg-[var(--admin-sunken)]",
                        )}
                      >
                        <Icon className="size-4" aria-hidden />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-1.5">
                  <Label>Cor do cartão</Label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {PRESETS.map(([from, to]) => {
                      const selected = form.colorFrom === from && form.colorTo === to;
                      return (
                        <button
                          key={from}
                          type="button"
                          aria-label={`Gradiente ${from}`}
                          aria-pressed={selected}
                          onClick={() => setForm((current) => ({ ...current, colorFrom: from, colorTo: to }))}
                          className={cn("size-8 rounded-full ring-offset-2 transition-shadow", selected && "ring-2 ring-[var(--liquid-ink)]")}
                          style={{ backgroundImage: `linear-gradient(to bottom, ${from}, ${to})` }}
                        />
                      );
                    })}
                    <label className="ml-1 flex items-center gap-1 text-xs text-[var(--liquid-muted)]">
                      <input type="color" value={form.colorFrom} onChange={(e) => set("colorFrom", e.target.value)} className="size-7 cursor-pointer rounded border-0 bg-transparent p-0" aria-label="Cor de cima" />
                      <input type="color" value={form.colorTo} onChange={(e) => set("colorTo", e.target.value)} className="size-7 cursor-pointer rounded border-0 bg-transparent p-0" aria-label="Cor de baixo" />
                      Personalizar
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl border p-3">
                  <div>
                    <Label htmlFor="sound-active">Disponível</Label>
                    <p className="text-xs text-slate-500">Desligado, o som some do app e da web para todos os leitores.</p>
                  </div>
                  <Switch id="sound-active" checked={form.active} onCheckedChange={(value) => set("active", value)} />
                </div>
              </div>

              <div className="hidden flex-col items-center gap-3 rounded-2xl bg-[#0f1d16] p-4 md:flex">
                <p className="text-xs font-medium text-[#f4efe4]/70">Prévia</p>
                <SoundTilePreview label={form.label.trim()} icon={form.icon} colors={colors} />
                <SoundTilePreview label={form.label.trim()} icon={form.icon} colors={colors} locked className="opacity-90" />
                <p className="text-center text-[11px] leading-snug text-[#f4efe4]/60">Com cadeado para quem não tem acesso.</p>
              </div>
            </div>

            {error && <ErrorText>{error}</ErrorText>}
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={pending || uploading}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" disabled={pending || uploading}>
                {pending && <ButtonSpinner />} Salvar
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function SoundActiveSwitch({ id, active, label }: { id: string; active: boolean; label: string }) {
  const router = useRouter();
  const [checked, setChecked] = useState(active);
  const [pending, startTransition] = useTransition();

  useEffect(() => setChecked(active), [active]);

  return (
    <Switch
      checked={checked}
      disabled={pending}
      aria-label={checked ? `Desativar ${label}` : `Ativar ${label}`}
      onCheckedChange={(next) =>
        startTransition(async () => {
          setChecked(next);
          const result = await updateSoundAction(id, { active: next });
          if (!result.ok) return setChecked(!next);
          router.refresh();
        })
      }
    />
  );
}

/** Sobe/desce o som dentro da seção (troca a ordem com o vizinho). */
export function MoveSoundButtons({
  current,
  index,
  previous,
  next,
}: {
  current: AtmosphereSound;
  /** Posição na seção; a ordem salva passa a ser a posição, então empates antigos se resolvem. */
  index: number;
  previous?: AtmosphereSound;
  next?: AtmosphereSound;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const swap = (other: AtmosphereSound, otherIndex: number) =>
    startTransition(async () => {
      await Promise.all([updateSoundAction(current.id, { sortOrder: otherIndex }), updateSoundAction(other.id, { sortOrder: index })]);
      router.refresh();
    });
  return (
    <div className="flex flex-col">
      <Button variant="ghost" size="icon" className="size-6 rounded-full text-[var(--liquid-muted)]" disabled={!previous || pending} onClick={() => previous && swap(previous, index - 1)} aria-label={`Subir ${current.label}`}>
        <ArrowUp className="size-3.5" />
      </Button>
      <Button variant="ghost" size="icon" className="size-6 rounded-full text-[var(--liquid-muted)]" disabled={!next || pending} onClick={() => next && swap(next, index + 1)} aria-label={`Descer ${current.label}`}>
        <ArrowDown className="size-3.5" />
      </Button>
    </div>
  );
}

export function DeleteSoundButton({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="size-8 rounded-full text-[var(--liquid-muted)] hover:bg-red-50 hover:text-red-700"
        onClick={() => setOpen(true)}
        aria-label={`Excluir ${label}`}
      >
        <Trash2 className="size-4" />
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`Excluir “${label}”?`}
        description={<>O áudio é apagado do CDN e o som sai do app e da web. Para tirar só por um tempo, use o interruptor.</>}
        confirmLabel="Excluir"
        destructive
        pending={pending}
        error={error}
        onConfirm={() =>
          startTransition(async () => {
            const result = await deleteSoundAction(id);
            if (!result.ok) return setError(result.message);
            setOpen(false);
            router.refresh();
          })
        }
      />
    </>
  );
}
