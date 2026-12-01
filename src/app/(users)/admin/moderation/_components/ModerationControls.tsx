"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Ban, CheckCircle2, Eye, EyeOff, RotateCcw, ShieldOff, XCircle } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ButtonSpinner } from "@/components/ui/loading-state";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "../../_components/ConfirmDialog";
import {
  banReaderAction,
  removeBanAction,
  setReviewStatusAction,
  unbanReaderAction,
  updateComplaintAction,
} from "../actions";
import type { ComplaintStatus, ReviewStatus } from "../_lib/moderation";

export function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
      {children}
    </p>
  );
}

/** Lista de assinaturas que a API não conseguiu cancelar: a equipe precisa cancelar à mão no Stripe. */
export function FailedSubscriptions({ items }: { items: { subscriptionId: string; readerId?: string }[] }) {
  if (!items.length) return null;
  return (
    <div className="rounded-lg border border-[#ecd9b4] bg-[#fbf4e6] p-3 text-[13px] text-[#6b4708]">
      <p className="font-semibold">
        {items.length === 1 ? "1 assinatura não foi cancelada" : `${items.length} assinaturas não foram canceladas`} automaticamente
      </p>
      <p className="mt-0.5 text-xs">Cancele manualmente no painel de pagamentos para não haver nova cobrança:</p>
      <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto font-mono text-[11.5px]">
        {items.map((item) => (
          <li key={item.subscriptionId} className="select-all break-all">
            {item.subscriptionId}
            {item.readerId && <span className="text-[#8a6a2b]"> · leitor {item.readerId}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Publicar / ocultar uma avaliação. */
export function ReviewToggle({ kind, id, status }: { kind: "writer" | "book"; id: string; status: ReviewStatus }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next: ReviewStatus = status === "PUBLISHED" ? "HIDDEN" : "PUBLISHED";

  const apply = () =>
    startTransition(async () => {
      const result = await setReviewStatusAction(kind, id, next);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(next === "HIDDEN" ? "Avaliação ocultada" : "Avaliação publicada", {
        description: next === "HIDDEN" ? "Ela some da página pública e da média." : "Ela volta a contar na média e na página pública.",
      });
      router.refresh();
    });

  return (
    <Button variant="outline" size="sm" className="h-7 bg-white px-2.5 text-xs" onClick={apply} disabled={pending}>
      {pending ? <ButtonSpinner /> : next === "HIDDEN" ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
      {next === "HIDDEN" ? "Ocultar" : "Publicar"}
    </Button>
  );
}

const COMPLAINT_ACTION: Record<ComplaintStatus, { title: string; verb: string; description: string; done: string }> = {
  RESOLVED: {
    title: "Marcar como resolvida",
    verb: "Resolver",
    description: "Use quando a equipe tomou alguma providência (contato com o escritor, reembolso, remoção de conteúdo…).",
    done: "Reclamação resolvida",
  },
  DISMISSED: {
    title: "Descartar reclamação",
    verb: "Descartar",
    description: "Use quando a reclamação não procede. Ela deixa de contar como aberta para o escritor.",
    done: "Reclamação descartada",
  },
  OPEN: {
    title: "Reabrir reclamação",
    verb: "Reabrir",
    description: "A reclamação volta para a fila e conta de novo como aberta para o escritor.",
    done: "Reclamação reaberta",
  },
};

/** Botões da reclamação: resolver / descartar com nota interna, ou reabrir. */
export function ComplaintActions({ id, status, adminNote }: { id: string; status: ComplaintStatus; adminNote: string | null }) {
  const router = useRouter();
  const [target, setTarget] = useState<ComplaintStatus | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const open = (next: ComplaintStatus) => {
    setTarget(next);
    setNote(adminNote ?? "");
    setError(null);
  };

  const submit = () => {
    if (!target) return;
    startTransition(async () => {
      setError(null);
      const result = await updateComplaintAction(id, target, note);
      if (!result.ok) return setError(result.message);
      toast.success(COMPLAINT_ACTION[target].done);
      setTarget(null);
      router.refresh();
    });
  };

  const meta = target ? COMPLAINT_ACTION[target] : null;

  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        {status === "OPEN" ? (
          <>
            <Button size="sm" className="h-7 px-2.5 text-xs" onClick={() => open("RESOLVED")}>
              <CheckCircle2 className="size-3.5" /> Resolver
            </Button>
            <Button variant="outline" size="sm" className="h-7 bg-white px-2.5 text-xs" onClick={() => open("DISMISSED")}>
              <XCircle className="size-3.5" /> Descartar
            </Button>
          </>
        ) : (
          <Button variant="outline" size="sm" className="h-7 bg-white px-2.5 text-xs" onClick={() => open("OPEN")}>
            <RotateCcw className="size-3.5" /> Reabrir
          </Button>
        )}
      </div>

      <Dialog open={target !== null} onOpenChange={(next) => !pending && !next && setTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{meta?.title}</DialogTitle>
            <DialogDescription>{meta?.description}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <Label htmlFor={`complaint-note-${id}`}>Nota interna (opcional)</Label>
            <Textarea
              id={`complaint-note-${id}`}
              rows={3}
              maxLength={2000}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="O que foi feito ou por que foi descartada. Só a equipe vê."
            />
          </div>
          {error && <ErrorText>{error}</ErrorText>}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={pending}>
                Cancelar
              </Button>
            </DialogClose>
            <Button onClick={submit} disabled={pending}>
              {pending && <ButtonSpinner />} {meta?.verb}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Remover um item da lista de bloqueio. */
export function RemoveBanButton({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const confirm = () =>
    startTransition(async () => {
      setError(null);
      const result = await removeBanAction(id);
      if (!result.ok) return setError(result.message);
      toast.success("Bloqueio removido", { description: `${label} pode voltar a se cadastrar.` });
      setOpen(false);
      router.refresh();
    });

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 px-2.5 text-xs text-[var(--admin-bad)] hover:bg-[#f6e2dd] hover:text-[var(--admin-bad)]"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
      >
        <ShieldOff className="size-3.5" /> Remover
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Remover da lista de bloqueio?"
        description={
          <>
            <strong className="break-all">{label}</strong> poderá ser usado de novo em um cadastro. Isso não reativa contas já
            banidas: para isso, use “Reativar” na ficha do escritor ou “Desbanir” na lista de leitores.
          </>
        }
        confirmLabel="Remover bloqueio"
        destructive
        pending={pending}
        error={error}
        onConfirm={confirm}
      />
    </>
  );
}

/** Banir (com motivo) ou desbanir um leitor. */
export function ReaderBanButton({
  readerId,
  readerLabel,
  banned,
  className,
}: {
  readerId: string;
  readerLabel: string;
  banned: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [failed, setFailed] = useState<{ subscriptionId: string; readerId?: string }[]>([]);
  const [pending, startTransition] = useTransition();

  const openDialog = () => {
    setReason("");
    setError(null);
    setFailed([]);
    setOpen(true);
  };

  const submit = () =>
    startTransition(async () => {
      setError(null);
      if (banned) {
        const result = await unbanReaderAction(readerId);
        if (!result.ok) return setError(result.message);
        toast.success("Banimento desfeito", { description: `${readerLabel} pode voltar a entrar.` });
        setOpen(false);
        router.refresh();
        return;
      }
      if (reason.trim().length < 3) return setError("Escreva o motivo (pelo menos 3 caracteres).");
      const result = await banReaderAction(readerId, reason);
      if (!result.ok) return setError(result.message);
      toast.success("Leitor banido", { description: "Sessões encerradas e e-mail bloqueado." });
      router.refresh();
      const notCanceled = result.data?.subscriptionsNotCanceled ?? [];
      if (notCanceled.length) setFailed(notCanceled);
      else setOpen(false);
    });

  const done = failed.length > 0;

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "h-7 px-2 text-xs",
          banned ? "text-[var(--liquid-ink)]" : "text-[var(--admin-bad)] hover:bg-[#f6e2dd] hover:text-[var(--admin-bad)]",
          className,
        )}
        onClick={openDialog}
      >
        {banned ? <RotateCcw className="size-3.5" /> : <Ban className="size-3.5" />}
        {banned ? "Desbanir" : "Banir"}
      </Button>

      <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{banned ? "Desfazer banimento?" : done ? "Leitor banido" : "Banir leitor"}</DialogTitle>
            <DialogDescription>
              {banned ? (
                <>
                  <strong>{readerLabel}</strong> volta a poder entrar e o e-mail sai da lista de bloqueio. Assinaturas canceladas no
                  banimento não voltam sozinhas.
                </>
              ) : done ? (
                "O acesso foi bloqueado, mas algumas cobranças precisam de atenção."
              ) : (
                <>
                  <strong>{readerLabel}</strong> perde o acesso na hora (sessões no app e na web são encerradas), as assinaturas são
                  canceladas e o e-mail fica bloqueado para novos cadastros.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {!banned && !done && (
            <div className="grid gap-1.5">
              <Label htmlFor={`ban-reason-${readerId}`}>Motivo (obrigatório)</Label>
              <Textarea
                id={`ban-reason-${readerId}`}
                rows={3}
                maxLength={1000}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Ex.: assédio a outros leitores, fraude no pagamento…"
                autoFocus
              />
            </div>
          )}
          <FailedSubscriptions items={failed} />
          {error && <ErrorText>{error}</ErrorText>}

          <DialogFooter>
            {done ? (
              <Button onClick={() => setOpen(false)}>Entendi</Button>
            ) : (
              <>
                <DialogClose asChild>
                  <Button variant="outline" disabled={pending}>
                    Cancelar
                  </Button>
                </DialogClose>
                <Button variant={banned ? "default" : "destructive"} onClick={submit} disabled={pending || (!banned && reason.trim().length < 3)}>
                  {pending && <ButtonSpinner />} {banned ? "Desbanir" : "Banir leitor"}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
