import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BarChart3, MessageSquareWarning, ShieldAlert, Star } from "lucide-react";
import { apiGetOrNull } from "@/lib/api/server";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/utils";
import { requireAdmin } from "../../../_lib/auth";
import { formatDate, formatDateTime, INT } from "../../../_lib/format";
import { PageHeader, SectionLink } from "../../../_components/StatTile";
import { timeAgo } from "../../../_components/ActivityFeed";
import { EmptyState, Pill, Stars } from "../../_components/bits";
import { ComplaintCard, ReviewCard } from "../../_components/Cards";
import { WriterActionsPanel } from "../../_components/WriterActionsPanel";
import {
  COMPLAINT_STATUS,
  documentKind,
  formatDocument,
  formatWhatsapp,
  whatsappLink,
  WRITER_STATUS,
  type ComplaintStatus,
  type ModerationWriterDetail,
} from "../../_lib/moderation";

export const metadata = { title: "Moderação do escritor · Admin" };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-[var(--liquid-muted)]">{label}</dt>
      <dd className="mt-0.5 break-words text-[13.5px] text-[var(--liquid-ink)]">{children}</dd>
    </div>
  );
}

function Whatsapp({ value }: { value: string | null }) {
  if (!value) return <span className="text-[var(--liquid-muted)]">não informado</span>;
  return (
    <a href={whatsappLink(value)} target="_blank" rel="noreferrer" className="tabular-nums underline-offset-4 hover:underline">
      {formatWhatsapp(value)}
    </a>
  );
}

export default async function ModerationWriterPage({ params }: { params: Promise<{ writerId: string }> }) {
  await requireAdmin();
  const { writerId } = await params;
  const writer = await apiGetOrNull<ModerationWriterDetail>(`/admin/moderation/writers/${encodeURIComponent(writerId)}`);
  if (!writer) notFound();

  const status = WRITER_STATUS[writer.status];
  const { reputation } = writer;
  const maxBar = Math.max(1, ...reputation.distribution.map((row) => row.count));
  const distribution = [...reputation.distribution].sort((a, b) => b.stars - a.stars);
  const kind = documentKind(writer.cpfCnpj);
  const complaintTotals = (["OPEN", "RESOLVED", "DISMISSED"] as ComplaintStatus[]).map((key) => ({
    key,
    count: reputation.complaints[key] ?? 0,
  }));
  const openComplaints = reputation.complaints.OPEN ?? 0;
  const hiddenReviews = writer.reviews.filter((review) => review.status === "HIDDEN").length;

  return (
    <section className="space-y-6">
      <Link
        href="/admin/moderation"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--liquid-muted)] hover:text-[var(--liquid-ink)]"
      >
        <ArrowLeft className="size-3.5" /> Saúde dos escritores
      </Link>

      <PageHeader
        eyebrow={
          <span className="flex flex-wrap items-center gap-2">
            Moderação <Pill className={status.className}>{status.label}</Pill>
          </span>
        }
        title={writer.name}
        description={`/${writer.slug} · cadastrado em ${formatDate(writer.createdAt)} · ${INT.format(writer.readers)} leitores`}
        actions={
          writer.status !== "DELETED" && (
            <Button asChild variant="outline" size="sm" className="bg-white">
              <Link href={`/admin/writer/${writer.id}`}>
                <BarChart3 className="size-4" /> Receita e vendas
              </Link>
            </Button>
          )
        }
      />

      {writer.status !== "ACTIVE" && (
        <div
          className={cn(
            "flex gap-3 rounded-xl border px-4 py-3 text-[13.5px]",
            writer.status === "SUSPENDED" ? "border-[#ecd9b4] bg-[#fbf4e6] text-[#6b4708]" : "border-[#efc9c0] bg-[#fbefec] text-[#7c2a1c]",
          )}
        >
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">
              {writer.status === "SUSPENDED" && "Escritor suspenso: sem acesso ao estúdio e página fora do ar. Os dados estão preservados."}
              {writer.status === "BANNED" && "Escritor banido: sem acesso, CPF/CNPJ e e-mails bloqueados para novos cadastros."}
              {writer.status === "DELETED" && "Escritor excluído definitivamente."}
            </p>
            <p className="mt-0.5">
              {writer.statusReason ? <>Motivo: {writer.statusReason}</> : "Sem motivo registrado."}
              {writer.statusChangedAt && <span className="opacity-80"> · desde {formatDateTime(writer.statusChangedAt)}</span>}
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          {/* Cadastro */}
          <GlassCard padding="none">
            <div className="px-4 pt-4 md:px-5">
              <h2 className="text-[15px] font-semibold tracking-tight text-[var(--liquid-ink)]">Cadastro</h2>
            </div>
            <dl className="grid grid-cols-1 gap-4 px-4 py-4 sm:grid-cols-3 md:px-5">
              <Field label={kind ?? "CPF/CNPJ"}>
                {writer.cpfCnpj ? (
                  <span className="select-all font-mono text-[13px]">{formatDocument(writer.cpfCnpj)}</span>
                ) : (
                  <span className="inline-flex rounded-md border border-[var(--admin-line)] bg-[var(--admin-sunken)] px-1.5 py-px text-[11px] font-medium text-[#4a463f]">
                    Sem documento
                  </span>
                )}
              </Field>
              <Field label="WhatsApp do escritor">
                <Whatsapp value={writer.whatsapp} />
              </Field>
              <Field label="Leitores vinculados">{INT.format(writer.readers)}</Field>
            </dl>
            <div className="border-t border-[var(--admin-line-soft)]">
              <p className="px-4 pb-1 pt-3 text-xs font-medium text-[var(--liquid-muted)] md:px-5">Administradores da conta</p>
              {writer.admins.length === 0 ? (
                <p className="px-4 pb-4 text-[13px] text-[var(--liquid-muted)] md:px-5">Nenhum administrador.</p>
              ) : (
                <ul className="divide-y divide-[var(--admin-line-soft)]">
                  {writer.admins.map((admin) => (
                    <li key={admin.id} className="flex flex-col gap-1 px-4 py-2.5 text-[13px] sm:flex-row sm:items-center sm:justify-between md:px-5">
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-[var(--liquid-ink)]">{admin.name || "Sem nome"}</span>
                        <span className="block select-all break-all text-xs text-[var(--liquid-muted)]">{admin.email}</span>
                      </span>
                      <span className="flex shrink-0 flex-wrap gap-x-4 gap-y-0.5 text-xs text-[var(--liquid-muted)]">
                        {admin.whatsapp && <Whatsapp value={admin.whatsapp} />}
                        <span title={admin.lastAccess ? formatDateTime(admin.lastAccess) : undefined}>
                          {admin.lastAccess ? `último acesso ${timeAgo(admin.lastAccess)}` : "nunca entrou"}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </GlassCard>

          {/* Reputação */}
          <GlassCard padding="none">
            <div className="px-4 pt-4 md:px-5">
              <h2 className="text-[15px] font-semibold tracking-tight text-[var(--liquid-ink)]">Reputação</h2>
              <p className="mt-0.5 text-xs text-[var(--liquid-muted)]">Média e distribuição contam só avaliações publicadas.</p>
            </div>
            <div className="grid gap-6 px-4 py-4 sm:grid-cols-[150px_minmax(0,1fr)_170px] md:px-5">
              <div>
                <p className="text-[2.25rem] font-semibold leading-none tabular-nums tracking-tight text-[var(--liquid-ink)]">
                  {reputation.ratingAvg !== null ? reputation.ratingAvg.toLocaleString("pt-BR", { minimumFractionDigits: 1 }) : "—"}
                </p>
                <p className="mt-2 text-xs text-[var(--liquid-muted)]">
                  {reputation.reviewCount ? `${INT.format(reputation.reviewCount)} avaliações` : "sem avaliações"}
                </p>
                {reputation.ratingAvg !== null && <Stars value={Math.round(reputation.ratingAvg)} className="mt-1.5" />}
              </div>
              <ul className="space-y-1.5" aria-label="Distribuição das notas">
                {distribution.map((row) => (
                  <li key={row.stars} className="flex items-center gap-2 text-xs">
                    <span className="flex w-7 shrink-0 items-center gap-0.5 tabular-nums text-[var(--liquid-muted)]">
                      {row.stars}
                      <Star className="size-3 fill-current" aria-hidden />
                    </span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--admin-sunken)]">
                      <span
                        className={cn("block h-full rounded-full", row.stars <= 2 ? "bg-[#c9806f]" : "bg-[#c9922e]")}
                        style={{ width: `${(row.count / maxBar) * 100}%` }}
                      />
                    </span>
                    <span className="w-8 shrink-0 text-right tabular-nums text-[var(--liquid-muted)]">{INT.format(row.count)}</span>
                  </li>
                ))}
              </ul>
              <div>
                <p className="text-xs font-medium text-[var(--liquid-muted)]">Reclamações</p>
                <ul className="mt-1.5 space-y-1 text-[13px]">
                  {complaintTotals.map(({ key, count }) => (
                    <li key={key} className="flex items-center justify-between gap-2">
                      <span className="text-[var(--liquid-ink)]">{COMPLAINT_STATUS[key].label.replace(/a$/, "as")}</span>
                      <span className={cn("tabular-nums", key === "OPEN" && count > 0 ? "font-semibold text-[var(--admin-bad)]" : "text-[var(--liquid-muted)]")}>
                        {INT.format(count)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </GlassCard>

          {/* Reclamações */}
          <GlassCard padding="none">
            <div className="flex items-start justify-between gap-3 px-4 pt-4 md:px-5">
              <div>
                <h2 className="text-[15px] font-semibold tracking-tight text-[var(--liquid-ink)]">Reclamações dos leitores</h2>
                <p className="mt-0.5 text-xs text-[var(--liquid-muted)]">
                  As 20 mais recentes{openComplaints ? ` · ${INT.format(openComplaints)} em aberto` : ""}
                </p>
              </div>
              <SectionLink href="/admin/moderation/complaints">Fila completa</SectionLink>
            </div>
            {writer.complaints.length === 0 ? (
              <EmptyState icon={MessageSquareWarning} title="Nenhuma reclamação">
                Quando um leitor reclamar deste escritor, a reclamação aparece aqui.
              </EmptyState>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--admin-line-soft)] border-t border-[var(--admin-line-soft)]">
                {writer.complaints.map((complaint) => (
                  <ComplaintCard key={complaint.id} complaint={complaint} />
                ))}
              </ul>
            )}
          </GlassCard>

          {/* Avaliações */}
          <GlassCard padding="none">
            <div className="flex items-start justify-between gap-3 px-4 pt-4 md:px-5">
              <div>
                <h2 className="text-[15px] font-semibold tracking-tight text-[var(--liquid-ink)]">Avaliações do escritor</h2>
                <p className="mt-0.5 text-xs text-[var(--liquid-muted)]">
                  As 20 mais recentes{hiddenReviews ? ` · ${INT.format(hiddenReviews)} ocultas` : ""}. Ocultar tira da página pública e da
                  média.
                </p>
              </div>
              <SectionLink href={`/admin/moderation/reviews?writerId=${writer.id}`}>Todas, com livros</SectionLink>
            </div>
            {writer.reviews.length === 0 ? (
              <EmptyState icon={Star} title="Nenhuma avaliação ainda" />
            ) : (
              <ul className="mt-3 divide-y divide-[var(--admin-line-soft)] border-t border-[var(--admin-line-soft)]">
                {writer.reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} kind="writer" />
                ))}
              </ul>
            )}
          </GlassCard>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <WriterActionsPanel
            writer={{ id: writer.id, name: writer.name, slug: writer.slug, status: writer.status, readers: writer.readers }}
          />
        </aside>
      </div>
    </section>
  );
}
