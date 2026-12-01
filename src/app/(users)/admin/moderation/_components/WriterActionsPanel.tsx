"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { ArrowRightLeft, Ban, CircleAlert, PauseCircle, PlayCircle, Search, Trash2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { ButtonSpinner } from "@/components/ui/loading-state";
import { GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/utils";
import { INT } from "../../_lib/format";
import {
  activeWritersAction,
  banWriterAction,
  deleteWriterAction,
  reactivateWriterAction,
  reassignReadersAction,
  suspendWriterAction,
} from "../actions";
import { BAN_KIND, type BanKind, type WriterStatus } from "../_lib/moderation";
import { ErrorText, FailedSubscriptions } from "./ModerationControls";

type Writer = { id: string; name: string; slug: string; status: WriterStatus; readers: number };
type Dialogs = "suspend" | "reactivate" | "ban" | "reassign" | "delete" | null;
type Failure = { subscriptionId: string; readerId?: string };
type Outcome = { title: string; lines: string[]; failed: Failure[]; then?: () => void };

function ActionRow({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2.5 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-stretch xl:flex-row xl:items-center">
      <div className="flex min-w-0 gap-2.5">
        <Icon className="mt-0.5 size-4 shrink-0 text-[var(--liquid-muted)]" />
        <div className="min-w-0">
          <p className="text-[13.5px] font-semibold text-[var(--liquid-ink)]">{title}</p>
          <p className="text-xs text-[var(--liquid-muted)]">{description}</p>
        </div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function WriterActionsPanel({ writer }: { writer: Writer }) {
  const router = useRouter();
  const [dialog, setDialog] = useState<Dialogs>(null);
  const [reason, setReason] = useState("");
  const [confirmSlug, setConfirmSlug] = useState("");
  const [error, setError] = useState<{ text: string; hasReaders?: boolean } | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [pending, startTransition] = useTransition();

  // Remanejamento
  const [targets, setTargets] = useState<{ id: string; name: string; slug: string; readers: number }[] | null>(null);
  const [targetsError, setTargetsError] = useState<string | null>(null);
  const [targetQuery, setTargetQuery] = useState("");
  const [targetId, setTargetId] = useState<string | null>(null);

  const deleted = writer.status === "DELETED";
  const active = writer.status === "ACTIVE";

  const open = (next: Exclude<Dialogs, null>) => {
    setReason("");
    setConfirmSlug("");
    setError(null);
    setDialog(next);
    if (next === "reassign") {
      setTargetId(null);
      setTargetQuery("");
      setTargetsError(null);
      if (!targets) {
        void activeWritersAction().then((result) => {
          if (result.ok) setTargets(result.data.filter((item) => item.id !== writer.id));
          else setTargetsError(result.message);
        });
      }
    }
  };
  const close = () => !pending && setDialog(null);

  const filteredTargets = useMemo(() => {
    const term = targetQuery.trim().toLocaleLowerCase("pt-BR");
    const list = targets ?? [];
    return term ? list.filter((item) => `${item.name} ${item.slug}`.toLocaleLowerCase("pt-BR").includes(term)) : list;
  }, [targets, targetQuery]);
  const target = targets?.find((item) => item.id === targetId) ?? null;

  const finish = (message: string, result?: Outcome) => {
    setDialog(null);
    router.refresh();
    if (result && (result.failed.length || result.lines.length)) setOutcome(result);
    else toast.success(message);
  };

  const submit = () => {
    setError(null);
    startTransition(async () => {
      switch (dialog) {
        case "suspend": {
          const result = await suspendWriterAction(writer.id, reason);
          if (!result.ok) return setError({ text: result.message });
          return finish("Escritor suspenso. Ele perdeu o acesso ao estúdio e a página pública saiu do ar.");
        }
        case "reactivate": {
          const result = await reactivateWriterAction(writer.id);
          if (!result.ok) return setError({ text: result.message });
          return finish("Escritor reativado. O acesso e a página pública voltaram.");
        }
        case "ban": {
          if (reason.trim().length < 3) return setError({ text: "Escreva o motivo (pelo menos 3 caracteres)." });
          const result = await banWriterAction(writer.id, reason);
          if (!result.ok) return setError({ text: result.message });
          const blocked = result.data.blocked ?? [];
          return finish("Escritor banido.", {
            title: "Escritor banido",
            lines: blocked.length
              ? blocked.map((item) => `${BAN_KIND[item.kind as BanKind] ?? item.kind} bloqueado: ${item.value}`)
              : ["Nenhum CPF/CNPJ ou e-mail válido para bloquear foi encontrado."],
            failed: result.data.platformSubscriptionsNotCanceled ?? [],
          });
        }
        case "reassign": {
          if (!target) return setError({ text: "Escolha o escritor de destino." });
          const result = await reassignReadersAction(writer.id, target.id);
          if (!result.ok) return setError({ text: result.message });
          const { moved, subscriptionsCanceled, subscriptionsNotCanceled } = result.data;
          return finish(`${INT.format(moved)} leitores remanejados para ${target.name}.`, {
            title: "Leitores remanejados",
            lines: [
              `${INT.format(moved)} ${moved === 1 ? "leitor foi levado" : "leitores foram levados"} para ${target.name} (como gratuitos).`,
              `${INT.format(subscriptionsCanceled)} ${subscriptionsCanceled === 1 ? "assinatura paga cancelada" : "assinaturas pagas canceladas"} com ${writer.name}.`,
            ],
            failed: subscriptionsNotCanceled ?? [],
          });
        }
        case "delete": {
          if (confirmSlug.trim() !== writer.slug) return setError({ text: "O endereço digitado não confere." });
          const result = await deleteWriterAction(writer.id, confirmSlug);
          if (!result.ok) {
            return setError({ text: result.message, hasReaders: result.code === "WRITER_HAS_READERS" });
          }
          const failed = result.data.subscriptionsNotCanceled ?? [];
          setDialog(null);
          if (failed.length) {
            setOutcome({
              title: "Escritor excluído",
              lines: ["Conteúdo, marca e dados pessoais foram apagados. Vendas e assinaturas ficaram no histórico, anonimizadas."],
              failed,
              then: () => router.push("/admin/moderation"),
            });
          } else {
            toast.success("Escritor excluído definitivamente.");
            router.push("/admin/moderation");
          }
          return;
        }
      }
    });
  };

  const goReassign = () => open("reassign");

  return (
    <>
      <GlassCard padding="none" className="divide-y divide-[var(--admin-line-soft)]">
        <div className="px-4 py-3">
          <h2 className="text-[15px] font-semibold tracking-tight text-[var(--liquid-ink)]">Ações</h2>
          <p className="text-xs text-[var(--liquid-muted)]">Cada ação pede confirmação.</p>
        </div>

        {deleted ? (
          <p className="px-4 py-6 text-[13px] text-[var(--liquid-muted)]">Este escritor foi excluído. Não há mais ações disponíveis.</p>
        ) : (
          <>
            {active ? (
              <ActionRow icon={PauseCircle} title="Suspender" description="Perde o acesso e sai do ar. Nada é apagado.">
                <Button variant="outline" size="sm" className="w-full bg-white sm:w-auto" onClick={() => open("suspend")}>
                  Suspender
                </Button>
              </ActionRow>
            ) : (
              <ActionRow
                icon={PlayCircle}
                title="Reativar"
                description={writer.status === "BANNED" ? "Desfaz o banimento e libera CPF/CNPJ e e-mails." : "Devolve o acesso e a página pública."}
              >
                <Button size="sm" className="w-full sm:w-auto" onClick={() => open("reactivate")}>
                  Reativar
                </Button>
              </ActionRow>
            )}

            <ActionRow
              icon={ArrowRightLeft}
              title="Remanejar leitores"
              description={writer.readers ? `${INT.format(writer.readers)} leitores vinculados.` : "Nenhum leitor vinculado."}
            >
              <Button variant="outline" size="sm" className="w-full bg-white sm:w-auto" onClick={goReassign} disabled={!writer.readers}>
                Remanejar
              </Button>
            </ActionRow>

            {writer.status !== "BANNED" && (
              <ActionRow icon={Ban} title="Banir" description="Sem acesso e CPF/CNPJ e e-mails bloqueados para novos cadastros.">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full border-[#efc9c0] bg-white text-[var(--admin-bad)] hover:bg-[#fbefec] hover:text-[var(--admin-bad)] sm:w-auto"
                  onClick={() => open("ban")}
                >
                  Banir
                </Button>
              </ActionRow>
            )}

            <div className="rounded-b-[var(--glass-radius)] bg-[#fdf6f4] px-4 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--admin-bad)]">Zona de perigo</p>
              <div className="mt-2 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-stretch xl:flex-row xl:items-center">
                <div className="flex min-w-0 gap-2.5">
                  <Trash2 className="mt-0.5 size-4 shrink-0 text-[var(--admin-bad)]" />
                  <div>
                    <p className="text-[13.5px] font-semibold text-[var(--liquid-ink)]">Excluir definitivamente</p>
                    <p className="text-xs text-[var(--liquid-muted)]">
                      {writer.readers ? "Remaneje os leitores antes." : "Apaga conteúdo, marca e dados. Não tem volta."}
                    </p>
                  </div>
                </div>
                <Button variant="destructive" size="sm" className="w-full shrink-0 sm:w-auto" onClick={() => open("delete")}>
                  Excluir
                </Button>
              </div>
            </div>
          </>
        )}
      </GlassCard>

      {/* Suspender / Reativar / Banir */}
      <Dialog open={dialog === "suspend" || dialog === "reactivate" || dialog === "ban"} onOpenChange={(next) => !next && close()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {dialog === "suspend" ? `Suspender ${writer.name}?` : dialog === "reactivate" ? `Reativar ${writer.name}?` : `Banir ${writer.name}?`}
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-2">
                {dialog === "suspend" && (
                  <p>
                    O escritor perde o acesso ao estúdio e a página pública sai do ar. Conteúdo, leitores, vendas e assinaturas ficam
                    guardados; dá para reativar depois.
                  </p>
                )}
                {dialog === "reactivate" && (
                  <p>
                    O escritor volta a entrar no estúdio e a página pública volta ao ar.
                    {writer.status === "BANNED" && " O CPF/CNPJ e os e-mails dele saem da lista de bloqueio."}
                  </p>
                )}
                {dialog === "ban" && (
                  <>
                    <p>
                      Mais grave que suspender: o escritor perde o acesso, a assinatura dele com a plataforma é cancelada e{" "}
                      <strong>o CPF/CNPJ e os e-mails dos administradores da conta ficam bloqueados</strong> — não conseguem criar outra
                      conta.
                    </p>
                    <p>Os leitores continuam vinculados; considere remanejá-los para outro escritor.</p>
                  </>
                )}
              </div>
            </DialogDescription>
          </DialogHeader>
          {dialog !== "reactivate" && (
            <div className="grid gap-1.5">
              <Label htmlFor="moderation-reason">{dialog === "ban" ? "Motivo (obrigatório)" : "Motivo (opcional)"}</Label>
              <Textarea
                id="moderation-reason"
                rows={3}
                maxLength={1000}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder={dialog === "ban" ? "Ex.: conteúdo ofensivo reincidente, fraude…" : "Ex.: aguardando documentação"}
                autoFocus
              />
              <p className="text-xs text-[var(--liquid-muted)]">Só a equipe vê o motivo.</p>
            </div>
          )}
          {error && <ErrorText>{error.text}</ErrorText>}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={pending}>
                Cancelar
              </Button>
            </DialogClose>
            <Button
              variant={dialog === "ban" ? "destructive" : "default"}
              onClick={submit}
              disabled={pending || (dialog === "ban" && reason.trim().length < 3)}
            >
              {pending && <ButtonSpinner />}
              {dialog === "suspend" ? "Suspender" : dialog === "reactivate" ? "Reativar" : "Banir escritor"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remanejar leitores */}
      <Dialog open={dialog === "reassign"} onOpenChange={(next) => !next && close()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Remanejar leitores</DialogTitle>
            <DialogDescription>
              Os {INT.format(writer.readers)} leitores de {writer.name} passam para o escritor escolhido, como leitores gratuitos.
              Assinaturas pagas com {writer.name} são canceladas para não haver nova cobrança.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-2">
            <Label htmlFor="reassign-search">Escritor de destino (só ativos)</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--liquid-muted)]" aria-hidden />
              <Input
                id="reassign-search"
                value={targetQuery}
                onChange={(event) => setTargetQuery(event.target.value)}
                placeholder="Buscar por nome ou endereço"
                className="bg-white pl-9"
                disabled={!targets}
              />
            </div>
            <div role="radiogroup" aria-label="Escritor de destino" className="max-h-64 overflow-y-auto rounded-lg border border-[var(--admin-line)] bg-white">
              {targetsError ? (
                <p className="px-3 py-6 text-center text-sm text-red-700">{targetsError}</p>
              ) : !targets ? (
                <p className="flex items-center justify-center gap-2 px-3 py-6 text-sm text-[var(--liquid-muted)]">
                  <ButtonSpinner /> Carregando escritores…
                </p>
              ) : filteredTargets.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-[var(--liquid-muted)]">
                  {targets.length ? "Nenhum escritor encontrado." : "Não há outro escritor ativo."}
                </p>
              ) : (
                filteredTargets.map((item) => {
                  const checked = item.id === targetId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={checked}
                      onClick={() => setTargetId(item.id)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 border-b border-[var(--admin-line-soft)] px-3 py-2 text-left text-[13px] last:border-0",
                        checked ? "bg-[#f7efe8]" : "hover:bg-[#faf8f4]",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={cn(
                            "flex size-4 shrink-0 items-center justify-center rounded-full border",
                            checked ? "border-[var(--liquid-accent)]" : "border-[#cfc7b9]",
                          )}
                          aria-hidden
                        >
                          {checked && <span className="size-2 rounded-full bg-[var(--liquid-accent)]" />}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-[var(--liquid-ink)]">{item.name}</span>
                          <span className="block truncate text-xs text-[var(--liquid-muted)]">/{item.slug}</span>
                        </span>
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-[var(--liquid-muted)]">{INT.format(item.readers)} leitores</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {target && (
            <p className="rounded-lg bg-[var(--admin-sunken)] px-3 py-2 text-[13px] text-[var(--liquid-ink)]">
              {INT.format(writer.readers)} leitores irão de <strong>{writer.name}</strong> para <strong>{target.name}</strong>.
            </p>
          )}
          {error && <ErrorText>{error.text}</ErrorText>}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={pending}>
                Cancelar
              </Button>
            </DialogClose>
            <Button onClick={submit} disabled={pending || !target}>
              {pending && <ButtonSpinner />} Remanejar leitores
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Excluir definitivamente */}
      <Dialog open={dialog === "delete"} onOpenChange={(next) => !next && close()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Excluir {writer.name} definitivamente?</DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-2">
                <p>
                  Saem para sempre: devocionais, orações, versículos, personalização, domínio, avaliações e os dados pessoais dos
                  administradores. Livros vão para o arquivo e planos são desativados.
                </p>
                <p>
                  <strong>Vendas e assinaturas continuam no histórico, anonimizadas</strong>, para a contabilidade. Assinaturas ainda
                  ativas são canceladas.
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>

          {writer.readers > 0 && !error?.hasReaders && (
            <div className="flex gap-2 rounded-lg border border-[#ecd9b4] bg-[#fbf4e6] p-3 text-[13px] text-[#6b4708]">
              <CircleAlert className="mt-0.5 size-4 shrink-0" />
              <p>
                Este escritor ainda tem {INT.format(writer.readers)} leitores. A exclusão só é aceita depois de remanejá-los para outro
                escritor.
              </p>
            </div>
          )}

          <div className="grid gap-1.5">
            <Label htmlFor="confirm-slug">
              Para confirmar, digite o endereço <code className="rounded bg-[var(--admin-sunken)] px-1 py-px text-[12px]">{writer.slug}</code>
            </Label>
            <Input
              id="confirm-slug"
              value={confirmSlug}
              onChange={(event) => setConfirmSlug(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="bg-white font-mono"
            />
          </div>

          {error && (
            <div className="grid gap-2">
              <ErrorText>{error.text}</ErrorText>
              {error.hasReaders && (
                <Button variant="outline" className="bg-white" onClick={goReassign} disabled={pending}>
                  <ArrowRightLeft className="size-4" /> Remanejar leitores primeiro
                </Button>
              )}
            </div>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={pending}>
                Cancelar
              </Button>
            </DialogClose>
            <Button variant="destructive" onClick={submit} disabled={pending || confirmSlug.trim() !== writer.slug}>
              {pending && <ButtonSpinner />} Excluir definitivamente
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Resultado (contagens e cobranças que a equipe precisa cancelar) */}
      <Dialog
        open={outcome !== null}
        onOpenChange={(next) => {
          if (next) return;
          const then = outcome?.then;
          setOutcome(null);
          then?.();
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{outcome?.title}</DialogTitle>
            <DialogDescription>Resumo do que foi feito.</DialogDescription>
          </DialogHeader>
          {!!outcome?.lines.length && (
            <ul className="space-y-1.5 text-[13px] text-[var(--liquid-ink)]">
              {outcome.lines.map((line) => (
                <li key={line} className="flex gap-2 break-words">
                  <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[var(--liquid-accent)]" aria-hidden />
                  {line}
                </li>
              ))}
            </ul>
          )}
          <FailedSubscriptions items={outcome?.failed ?? []} />
          <DialogFooter>
            <DialogClose asChild>
              <Button>Entendi</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
