"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlarmClock, CircleMinus, CirclePlus, Flame, Heart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { daysLabel, journeyHref, purposeRequest, type PurposeEnrollment } from "../_lib/purposes";

type Entry = { id: string; title: string; daysPraying: number };
type Link = { kind: "none" } | { kind: "entry"; id: string } | { kind: "new" };

/** Antes de começar: ligar a um pedido do caderno (ou criar um) e escolher o horário do lembrete do app. */
export function StartPurposeDialog({
  purposeId,
  purposeTitle,
  totalDays,
  entries,
  initialEntryId,
}: {
  purposeId: string;
  purposeTitle: string;
  totalDays: number;
  entries: Entry[];
  initialEntryId?: string;
}) {
  const router = useRouter();
  const preselected = entries.some((entry) => entry.id === initialEntryId);
  const [open, setOpen] = useState(preselected);
  const [link, setLink] = useState<Link>(preselected ? { kind: "entry", id: initialEntryId! } : { kind: "none" });
  const [newTitle, setNewTitle] = useState("");
  const [reminder, setReminder] = useState(true);
  const [time, setTime] = useState("07:00");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start(event: React.FormEvent) {
    event.preventDefault();
    if (link.kind === "new" && !newTitle.trim()) return setError("Escreva pelo que você vai orar.");
    setBusy(true);
    setError(null);
    try {
      const enrollment = await purposeRequest<PurposeEnrollment>(`/${purposeId}/start`, "POST", {
        journalEntryId: link.kind === "entry" ? link.id : null,
        newRequestTitle: link.kind === "new" ? newTitle.trim() : null,
        reminderTime: reminder && time ? time : null,
      });
      router.push(journeyHref(enrollment.id));
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const option = (selected: boolean) =>
    cn(
      "flex min-h-14 w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors",
      selected ? "bg-[color-mix(in_srgb,var(--liquid-accent)_14%,transparent)]" : "hover:bg-black/[0.04]",
    );

  return (
    <>
      <Button variant="glass-primary" className="h-11 rounded-full px-5" style={{ backgroundColor: "var(--liquid-accent)" }} onClick={() => setOpen(true)}>
        <Flame className="size-4" /> Começar · {daysLabel(totalDays)}
      </Button>

      <Dialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
          <form onSubmit={start} className="grid gap-5">
            <DialogHeader>
              <DialogTitle>Começar propósito</DialogTitle>
              <DialogDescription>{purposeTitle}</DialogDescription>
            </DialogHeader>

            <fieldset className="grid gap-1.5">
              <legend className="mb-1 text-sm font-semibold text-[var(--liquid-ink)]">Por qual pedido você vai orar?</legend>
              <p className="mb-1 text-xs text-[var(--liquid-muted)]">Ligado a um pedido do caderno, você acompanha os dois juntos.</p>
              <button type="button" role="radio" aria-checked={link.kind === "none"} className={option(link.kind === "none")} onClick={() => setLink({ kind: "none" })}>
                <CircleMinus className="size-5 shrink-0 text-[var(--liquid-muted)]" />
                <span className="font-medium text-[var(--liquid-ink)]">Sem pedido específico</span>
              </button>
              {entries.map((entry) => {
                const selected = link.kind === "entry" && link.id === entry.id;
                return (
                  <button key={entry.id} type="button" role="radio" aria-checked={selected} className={option(selected)} onClick={() => setLink({ kind: "entry", id: entry.id })}>
                    <Heart className="size-5 shrink-0" style={{ color: "var(--liquid-accent)" }} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-[var(--liquid-ink)]">{entry.title}</span>
                      <span className="block text-xs text-[var(--liquid-muted)]">
                        {entry.daysPraying === 0 ? "Começou hoje" : `${daysLabel(entry.daysPraying)} orando`}
                      </span>
                    </span>
                  </button>
                );
              })}
              <button type="button" role="radio" aria-checked={link.kind === "new"} className={option(link.kind === "new")} onClick={() => setLink({ kind: "new" })}>
                <CirclePlus className="size-5 shrink-0 text-[var(--liquid-muted)]" />
                <span>
                  <span className="block font-medium text-[var(--liquid-ink)]">Novo pedido</span>
                  <span className="block text-xs text-[var(--liquid-muted)]">Vai para o seu caderno de oração</span>
                </span>
              </button>
              {link.kind === "new" && (
                <Input autoFocus value={newTitle} onChange={(event) => setNewTitle(event.target.value)} maxLength={120} placeholder="Ex.: A cura do meu pai" className="mt-1 h-11" />
              )}
            </fieldset>

            <div className="grid gap-3 rounded-2xl border border-black/5 p-4">
              <div className="flex items-center gap-3">
                <AlarmClock className="size-5 shrink-0" style={{ color: "var(--liquid-accent)" }} />
                <div className="min-w-0 flex-1">
                  <Label htmlFor="purpose-reminder">Lembrete diário</Label>
                  <p className="text-xs text-[var(--liquid-muted)]">Chega no app do celular, até terminar o propósito.</p>
                </div>
                <Switch id="purpose-reminder" checked={reminder} onCheckedChange={setReminder} />
              </div>
              {reminder && (
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="purpose-time">Horário</Label>
                  <Input id="purpose-time" type="time" value={time} onChange={(event) => setTime(event.target.value)} className="h-10 w-32" />
                </div>
              )}
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <Button type="submit" variant="glass-primary" disabled={busy} className="h-11 rounded-full" style={{ backgroundColor: "var(--liquid-accent)" }}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Flame className="size-4" />} Começar agora
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
