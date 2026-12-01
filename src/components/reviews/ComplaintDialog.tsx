"use client";

import { useId, useState, type FormEvent } from "react";
import { CircleCheck } from "lucide-react";
import { AuthAlert } from "@/components/auth/auth-fields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ButtonSpinner } from "@/components/ui/loading-state";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiClient, errorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";

export const COMPLAINT_CATEGORIES = [
  { value: "CONTENT", label: "Conteúdo inadequado" },
  { value: "BEHAVIOR", label: "Comportamento" },
  { value: "BILLING", label: "Cobrança" },
  { value: "SPAM", label: "Spam" },
  { value: "OTHER", label: "Outro" },
] as const;

export type ComplaintCategory = (typeof COMPLAINT_CATEGORIES)[number]["value"];

const MIN = 10;
const MAX = 3000;

/** Reclamação sobre o escritor, enviada à equipe de moderação (o escritor não vê quem reclamou). */
export function ComplaintDialog({
  open,
  onOpenChange,
  writerId,
  writerName,
  onSent,
  className,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  writerId: string;
  writerName: string;
  onSent?: () => void;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className={cn("max-h-[90dvh] gap-5 overflow-y-auto rounded-3xl sm:max-w-md", className)}>
        <ComplaintForm
          writerId={writerId}
          writerName={writerName}
          onBusyChange={setBusy}
          onSent={onSent}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ComplaintForm({
  writerId,
  writerName,
  onBusyChange,
  onSent,
  onClose,
}: {
  writerId: string;
  writerName: string;
  onBusyChange: (busy: boolean) => void;
  onSent?: () => void;
  onClose: () => void;
}) {
  const ids = useId();
  const [category, setCategory] = useState<ComplaintCategory | "">("");
  const [message, setMessage] = useState("");
  const [busy, setBusyState] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const setBusy = (value: boolean) => {
    setBusyState(value);
    onBusyChange(value);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!category) return setError("Escolha o motivo da reclamação.");
    if (message.trim().length < MIN) return setError(`Conte um pouco mais (mínimo de ${MIN} caracteres).`);
    setBusy(true);
    setError(null);
    try {
      await apiClient("POST", `/reader/writers/${encodeURIComponent(writerId)}/complaints`, {
        category,
        message: message.trim(),
      });
      setSent(true);
      onSent?.();
    } catch (cause) {
      setError(errorMessage(cause, "Não foi possível enviar a reclamação."));
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="grid justify-items-center gap-3 py-4 text-center">
        <CircleCheck className="size-10 text-emerald-700 dark:text-emerald-300" aria-hidden />
        <DialogTitle className="text-xl">Reclamação enviada</DialogTitle>
        <DialogDescription className="max-w-sm leading-relaxed">
          A equipe do DevotionalApp vai analisar com cuidado. {writerName} não fica sabendo quem enviou.
        </DialogDescription>
        <Button type="button" onClick={onClose} className="mt-2 h-11 rounded-full px-6">
          Fechar
        </Button>
      </div>
    );
  }

  return (
    <>
      <DialogHeader className="text-left">
        <DialogTitle className="text-xl">Reclamar de {writerName}</DialogTitle>
        <DialogDescription className="leading-relaxed">
          Sua mensagem vai para a equipe de moderação, não para o escritor. Use para problemas sérios: conteúdo
          inadequado, cobrança indevida, comportamento abusivo.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={submit} className="grid gap-5" noValidate>
        <div className="grid gap-2">
          <Label htmlFor={`${ids}-category`} className="text-[13px] font-semibold text-[var(--liquid-ink)]">
            Motivo
          </Label>
          <Select value={category} onValueChange={(value) => setCategory(value as ComplaintCategory)} disabled={busy}>
            <SelectTrigger id={`${ids}-category`} className="h-11 w-full rounded-xl bg-[var(--reader-surface)]">
              <SelectValue placeholder="Escolha um motivo" />
            </SelectTrigger>
            <SelectContent>
              {COMPLAINT_CATEGORIES.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor={`${ids}-message`} className="text-[13px] font-semibold text-[var(--liquid-ink)]">
            O que aconteceu?
          </Label>
          <Textarea
            id={`${ids}-message`}
            value={message}
            onChange={(event) => setMessage(event.target.value.slice(0, MAX))}
            maxLength={MAX}
            rows={5}
            disabled={busy}
            placeholder="Descreva com detalhes, incluindo datas e onde aconteceu."
            className="min-h-32 rounded-xl border-[var(--input)] bg-[var(--reader-surface)] px-4 py-3 text-[15px] leading-relaxed"
          />
          <p className="flex justify-between gap-3 text-xs text-[var(--liquid-muted)]">
            <span>Mínimo de {MIN} caracteres.</span>
            <span className="shrink-0 tabular-nums">
              {message.length}/{MAX}
            </span>
          </p>
        </div>

        {error && <AuthAlert tone="error">{error}</AuthAlert>}

        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>
            Cancelar
          </Button>
          <Button type="submit" disabled={busy} className="h-11 rounded-full px-6 font-bold">
            {busy ? (
              <>
                <ButtonSpinner /> Enviando…
              </>
            ) : (
              "Enviar reclamação"
            )}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
