"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ButtonSpinner } from "@/components/ui/loading-state";
import { ConfirmDialog } from "../../_components/ConfirmDialog";
import {
  createPurposeAction,
  deletePurposeAction,
  deletePurposeDayAction,
  movePurposeDayAction,
  type PurposeDayInput,
  type PurposeInput,
  savePurposeDayAction,
  updatePurposeAction,
} from "../actions";

/** Mesmos limites da API (PURPOSE_LIMITS). */
export const LIMITS = {
  title: 120,
  summary: 160,
  description: 4000,
  coverUrl: 500,
  dayTitle: 120,
  verseReference: 60,
  verseText: 2000,
  content: 8000,
  prayer: 4000,
} as const;

export type PurposeFields = PurposeInput & { id?: string };
export type PurposeDay = {
  id: string;
  day: number;
  title: string;
  verseReference: string | null;
  verseText: string | null;
  content: string;
  prayer: string | null;
  completions: number;
};

const EMPTY: PurposeInput = { title: "", summary: "", description: "", coverUrl: "", active: true, sortOrder: 0 };
const EMPTY_DAY: PurposeDayInput = { title: "", verseReference: "", verseText: "", content: "", prayer: "" };

function ErrorText({ children }: { children: React.ReactNode }) {
  return <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{children}</p>;
}

function Counter({ value, max }: { value: string; max: number }) {
  return <span className="text-[11px] tabular-nums text-slate-400">{value.length}/{max}</span>;
}

/** Cria (sem `purpose`) ou edita os dados gerais de um propósito. */
export function PurposeFormDialog({ purpose, defaultOpen = false, dayCount = 0 }: { purpose?: PurposeFields; defaultOpen?: boolean; dayCount?: number }) {
  const router = useRouter();
  const editing = Boolean(purpose?.id);
  const [open, setOpen] = useState(defaultOpen);
  const [form, setForm] = useState<PurposeInput>(purpose ?? EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;
    setForm(purpose ?? EMPTY);
    setError(null);
    // Só ao abrir: recarregar a cada render apagaria o que está sendo digitado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = <K extends keyof PurposeInput>(key: K, value: PurposeInput[K]) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (form.title.trim().length < 3) return setError("O nome precisa ter pelo menos 3 caracteres.");
    if (form.coverUrl.trim() && !form.coverUrl.trim().startsWith("https://")) return setError("A capa precisa ser um link https://.");
    if (!Number.isInteger(form.sortOrder) || form.sortOrder < 0) return setError("Ordem: use um número inteiro a partir de 0.");
    startTransition(async () => {
      if (editing && purpose?.id) {
        const result = await updatePurposeAction(purpose.id, form);
        if (!result.ok) return setError(result.message);
        setOpen(false);
        router.refresh();
        return;
      }
      const result = await createPurposeAction(form);
      if (!result.ok || !result.data) return setError(result.ok ? "Não foi possível criar o propósito." : result.message);
      router.push(`/admin/purposes/${result.data.id}`);
    });
  };

  return (
    <>
      {editing ? (
        <Button variant="glass" size="sm" className="rounded-full" onClick={() => setOpen(true)}>
          <Pencil className="size-3.5" /> Editar dados
        </Button>
      ) : (
        <Button variant="glass-primary" className="rounded-full" onClick={() => setOpen(true)}>
          <Plus className="size-4" /> Novo propósito
        </Button>
      )}

      <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={submit} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>{editing ? "Dados do propósito" : "Novo propósito de oração"}</DialogTitle>
              <DialogDescription>
                {editing ? "As mudanças aparecem no app na próxima vez que o leitor abrir." : "Depois de criar, você monta os dias (ex.: 7 dias)."}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-1.5">
              <div className="flex items-center justify-between"><Label htmlFor="purpose-title">Nome</Label><Counter value={form.title} max={LIMITS.title} /></div>
              <Input id="purpose-title" value={form.title} maxLength={LIMITS.title} onChange={(e) => set("title", e.target.value)} placeholder="Ex.: 7 dias orando pela família" autoFocus />
            </div>
            <div className="grid gap-1.5">
              <div className="flex items-center justify-between"><Label htmlFor="purpose-summary">Frase do cartão</Label><Counter value={form.summary} max={LIMITS.summary} /></div>
              <Input id="purpose-summary" value={form.summary} maxLength={LIMITS.summary} onChange={(e) => set("summary", e.target.value)} placeholder="Uma linha que convida a começar (opcional)" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="purpose-description">Apresentação</Label>
              <Textarea id="purpose-description" rows={4} value={form.description} maxLength={LIMITS.description} onChange={(e) => set("description", e.target.value)} placeholder="Para quem é, como funciona e o que esperar (opcional)" />
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
              <div className="grid gap-1.5">
                <Label htmlFor="purpose-cover">Imagem de capa (URL)</Label>
                <div className="flex items-center gap-3">
                  <Input id="purpose-cover" value={form.coverUrl} maxLength={LIMITS.coverUrl} onChange={(e) => set("coverUrl", e.target.value)} placeholder="https://… (opcional)" />
                  {form.coverUrl.startsWith("https://") && (
                     
                    <img src={form.coverUrl} alt="" className="size-10 shrink-0 rounded-lg object-cover" />
                  )}
                </div>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="purpose-order">Ordem</Label>
                <Input id="purpose-order" type="number" min={0} value={form.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border p-3">
              <div>
                <Label htmlFor="purpose-active">Disponível no app</Label>
                <p className="text-xs text-slate-500">
                  {editing && dayCount === 0 ? "Sem dias, o propósito não aparece no app mesmo ativo." : "Desativado, some do catálogo; quem já começou continua."}
                </p>
              </div>
              <Switch id="purpose-active" checked={form.active} onCheckedChange={(value) => set("active", value)} />
            </div>

            {error && <ErrorText>{error}</ErrorText>}
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={pending}>Cancelar</Button>
              </DialogClose>
              <Button type="submit" disabled={pending}>
                {pending && <ButtonSpinner />} {editing ? "Salvar" : "Criar e montar os dias"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function PurposeActiveSwitch({ id, title, active }: { id: string; title: string; active: boolean }) {
  const router = useRouter();
  const [checked, setChecked] = useState(active);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => setChecked(active), [active]);

  const apply = (next: boolean) =>
    startTransition(async () => {
      setError(null);
      setChecked(next);
      const result = await updatePurposeAction(id, { active: next });
      if (!result.ok) {
        setChecked(!next);
        setError(result.message);
        return;
      }
      setConfirm(false);
      router.refresh();
    });

  return (
    <>
      <Switch
        checked={checked}
        disabled={pending}
        onCheckedChange={(next) => (next ? apply(true) : setConfirm(true))}
        aria-label={checked ? `Desativar ${title}` : `Ativar ${title}`}
      />
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Desativar propósito?"
        description={<>O propósito <b>{title}</b> sai do catálogo do app. Quem já começou continua até o fim.</>}
        confirmLabel="Desativar"
        destructive
        pending={pending}
        error={error}
        onConfirm={() => apply(false)}
      />
    </>
  );
}

export function DeletePurposeButton({ id, title, participants }: { id: string; title: string; participants: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const blocked = participants > 0;
  return (
    <>
      <Button variant="ghost" size="sm" className="rounded-full text-red-700 hover:bg-red-50" onClick={() => setOpen(true)}>
        <Trash2 className="size-3.5" /> Excluir
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={blocked ? "Propósito com participantes" : "Excluir propósito?"}
        description={
          blocked
            ? `${participants} ${participants === 1 ? "leitor já começou" : "leitores já começaram"} este propósito, e o progresso deles depende dele. Desative-o para tirar do app.`
            : <>O propósito <b>{title}</b> e todos os dias serão apagados. Esta ação não pode ser desfeita.</>
        }
        confirmLabel={blocked ? "Entendi" : "Excluir"}
        destructive={!blocked}
        pending={pending}
        error={error}
        onConfirm={() =>
          blocked
            ? setOpen(false)
            : startTransition(async () => {
                const result = await deletePurposeAction(id);
                if (!result.ok) return setError(result.message);
                router.push("/admin/purposes");
              })
        }
      />
    </>
  );
}

/** Cria (sem `day`) ou edita um dia do propósito. */
export function PurposeDayDialog({ purposeId, day, number }: { purposeId: string; day?: PurposeDay; number: number }) {
  const router = useRouter();
  const editing = Boolean(day);
  const initial = (): PurposeDayInput =>
    day
      ? { title: day.title, verseReference: day.verseReference ?? "", verseText: day.verseText ?? "", content: day.content, prayer: day.prayer ?? "" }
      : EMPTY_DAY;
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<PurposeDayInput>(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;
    setForm(initial());
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = <K extends keyof PurposeDayInput>(key: K, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.title.trim()) return setError("Dê um título ao dia.");
    if (!form.content.trim()) return setError("Escreva a reflexão do dia.");
    if (form.verseText.trim() && !form.verseReference.trim()) return setError("Informe a referência do versículo (ex.: Salmos 91:1).");
    startTransition(async () => {
      const result = await savePurposeDayAction(purposeId, day?.id ?? null, form);
      if (!result.ok) return setError(result.message);
      setOpen(false);
      router.refresh();
    });
  };

  return (
    <>
      {editing ? (
        <Button variant="ghost" size="icon" className="size-8 rounded-full text-[var(--liquid-muted)]" onClick={() => setOpen(true)} aria-label={`Editar dia ${number}`}>
          <Pencil className="size-4" />
        </Button>
      ) : (
        <Button variant="glass-primary" size="sm" className="rounded-full" onClick={() => setOpen(true)}>
          <Plus className="size-3.5" /> Dia {number}
        </Button>
      )}

      <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <form onSubmit={submit} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Dia {number}</DialogTitle>
              <DialogDescription>O leitor libera um dia por vez, um por dia do calendário.</DialogDescription>
            </DialogHeader>

            <div className="grid gap-1.5">
              <div className="flex items-center justify-between"><Label htmlFor="day-title">Título do dia</Label><Counter value={form.title} max={LIMITS.dayTitle} /></div>
              <Input id="day-title" value={form.title} maxLength={LIMITS.dayTitle} onChange={(e) => set("title", e.target.value)} placeholder="Ex.: Entregando o lar a Deus" autoFocus />
            </div>

            <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
              <div className="grid gap-1.5">
                <Label htmlFor="day-ref">Versículo (referência)</Label>
                <Input id="day-ref" value={form.verseReference} maxLength={LIMITS.verseReference} onChange={(e) => set("verseReference", e.target.value)} placeholder="Josué 24:15" />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="day-verse">Texto do versículo</Label>
                <Textarea id="day-verse" rows={2} value={form.verseText} maxLength={LIMITS.verseText} onChange={(e) => set("verseText", e.target.value)} placeholder="Opcional" />
              </div>
            </div>

            <div className="grid gap-1.5">
              <div className="flex items-center justify-between"><Label htmlFor="day-content">Reflexão</Label><Counter value={form.content} max={LIMITS.content} /></div>
              <Textarea id="day-content" rows={7} value={form.content} maxLength={LIMITS.content} onChange={(e) => set("content", e.target.value)} placeholder="Orientação e reflexão para este dia" />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="day-prayer">Oração sugerida</Label>
              <Textarea id="day-prayer" rows={4} value={form.prayer} maxLength={LIMITS.prayer} onChange={(e) => set("prayer", e.target.value)} placeholder="Senhor, … (opcional)" />
            </div>

            {error && <ErrorText>{error}</ErrorText>}
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={pending}>Cancelar</Button>
              </DialogClose>
              <Button type="submit" disabled={pending}>
                {pending && <ButtonSpinner />} {editing ? "Salvar dia" : "Adicionar dia"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function MoveDayButtons({ purposeId, dayId, first, last }: { purposeId: string; dayId: string; first: boolean; last: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const move = (direction: "up" | "down") =>
    startTransition(async () => {
      const result = await movePurposeDayAction(purposeId, dayId, direction);
      if (result.ok) router.refresh();
    });
  return (
    <span className="flex flex-col">
      <Button variant="ghost" size="icon" className="size-6 rounded-full text-[var(--liquid-muted)]" disabled={first || pending} onClick={() => move("up")} aria-label="Subir">
        <ArrowUp className="size-3.5" />
      </Button>
      <Button variant="ghost" size="icon" className="size-6 rounded-full text-[var(--liquid-muted)]" disabled={last || pending} onClick={() => move("down")} aria-label="Descer">
        <ArrowDown className="size-3.5" />
      </Button>
    </span>
  );
}

export function DeleteDayButton({ purposeId, dayId, number, participants }: { purposeId: string; dayId: string; number: number; participants: number }) {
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
        aria-label={`Excluir dia ${number}`}
      >
        <Trash2 className="size-4" />
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`Excluir dia ${number}?`}
        description={
          participants > 0
            ? `Os dias seguintes sobem uma posição. ${participants} ${participants === 1 ? "leitor está" : "leitores estão"} neste propósito: quem já passou deste dia não perde o progresso, mas o total de dias muda.`
            : "Os dias seguintes sobem uma posição. Esta ação não pode ser desfeita."
        }
        confirmLabel="Excluir"
        destructive
        pending={pending}
        error={error}
        onConfirm={() =>
          startTransition(async () => {
            const result = await deletePurposeDayAction(purposeId, dayId);
            if (!result.ok) return setError(result.message);
            setOpen(false);
            router.refresh();
          })
        }
      />
    </>
  );
}
