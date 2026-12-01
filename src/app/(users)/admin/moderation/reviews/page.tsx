import Link from "next/link";
import { Star, X } from "lucide-react";
import { apiGet } from "@/lib/api/server";
import { GlassCard } from "@/components/ui/glass-card";
import { requireAdmin } from "../../_lib/auth";
import { INT } from "../../_lib/format";
import { PageHeader } from "../../_components/StatTile";
import { EmptyState, FilterTabs } from "../_components/bits";
import { ReviewCard } from "../_components/Cards";
import type { AdminReviewsResponse, ReviewStatus } from "../_lib/moderation";

export const metadata = { title: "Avaliações · Admin" };

type Kind = "writer" | "book";
type StatusFilter = "all" | ReviewStatus;

const STATUS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "Todas" },
  { key: "PUBLISHED", label: "Publicadas" },
  { key: "HIDDEN", label: "Ocultas" },
];

/** A API devolve até 200 de cada tipo. */
const LIMIT = 200;

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams?: Promise<{ kind?: string; status?: string; writerId?: string }>;
}) {
  await requireAdmin();
  const params = (await searchParams) ?? {};
  const kind: Kind = params.kind === "book" ? "book" : "writer";
  const status = (STATUS.find(({ key }) => key === params.status)?.key ?? "all") as StatusFilter;
  const writerId = params.writerId?.trim() || undefined;

  const search = new URLSearchParams();
  if (writerId) search.set("writerId", writerId);
  if (status !== "all") search.set("status", status);
  const data = await apiGet<AdminReviewsResponse>(`/admin/moderation/reviews${search.size ? `?${search}` : ""}`);
  const items = kind === "writer" ? data.writerReviews : data.bookReviews;

  const writerName =
    writerId &&
    (data.writerReviews.find((r) => r.writer?.id === writerId)?.writer?.name ??
      data.bookReviews.find((r) => r.publication?.writer.id === writerId)?.publication?.writer.name);

  const hrefWith = (changes: { kind?: Kind; status?: StatusFilter; writerId?: string | null }) => {
    const next = new URLSearchParams();
    const merged = { kind, status, writerId: writerId ?? null, ...changes };
    if (merged.kind !== "writer") next.set("kind", merged.kind);
    if (merged.status !== "all") next.set("status", merged.status);
    if (merged.writerId) next.set("writerId", merged.writerId);
    return next.size ? `/admin/moderation/reviews?${next}` : "/admin/moderation/reviews";
  };

  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Moderação"
        title="Avaliações"
        description="Notas de 1 a 5 que os leitores dão aos escritores e aos livros. Oculte as ofensivas ou falsas: elas saem da página pública e da média."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <FilterTabs
            label="Tipo de avaliação"
            items={[
              { key: "writer" as Kind, label: "Escritores", count: data.writerReviews.length },
              { key: "book" as Kind, label: "Livros", count: data.bookReviews.length },
            ]}
            current={kind}
            hrefFor={(key) => hrefWith({ kind: key })}
          />
          <span className="hidden h-5 w-px bg-[var(--admin-line)] sm:block" aria-hidden />
          <FilterTabs label="Status" items={STATUS} current={status} hrefFor={(key) => hrefWith({ status: key })} />
        </div>
        {writerId && (
          <Link
            href={hrefWith({ writerId: null })}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--admin-line)] bg-white px-3 py-1 text-[13px] font-medium text-[var(--liquid-ink)] hover:bg-[var(--admin-sunken)]"
          >
            Escritor: {writerName ?? "selecionado"}
            <X className="size-3.5 text-[var(--liquid-muted)]" aria-label="Limpar filtro" />
          </Link>
        )}
      </div>

      <GlassCard padding="none" className="overflow-hidden">
        {items.length === 0 ? (
          <EmptyState icon={Star} title={status === "HIDDEN" ? "Nenhuma avaliação oculta" : "Nenhuma avaliação aqui"}>
            {kind === "writer" ? "Avaliações de escritores aparecem aqui assim que os leitores avaliarem." : "Avaliações de livros aparecem aqui assim que os leitores avaliarem."}
          </EmptyState>
        ) : (
          <ul className="divide-y divide-[var(--admin-line-soft)]">
            {items.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                kind={kind}
                context={
                  kind === "writer" && review.writer ? (
                    <Link
                      href={`/admin/moderation/writer/${review.writer.id}`}
                      className="text-[13px] font-semibold text-[var(--liquid-ink)] underline-offset-4 hover:underline"
                    >
                      {review.writer.name}
                    </Link>
                  ) : review.publication ? (
                    <span className="text-[13px]">
                      <span className="font-semibold text-[var(--liquid-ink)]">“{review.publication.title}”</span>
                      <span className="text-[var(--liquid-muted)]"> de </span>
                      <Link
                        href={`/admin/moderation/writer/${review.publication.writer.id}`}
                        className="text-[var(--liquid-ink)] underline-offset-4 hover:underline"
                      >
                        {review.publication.writer.name}
                      </Link>
                    </span>
                  ) : null
                }
              />
            ))}
          </ul>
        )}
      </GlassCard>
      {items.length >= LIMIT && <p className="text-xs text-[var(--liquid-muted)]">Mostrando as {INT.format(LIMIT)} mais recentes.</p>}
    </section>
  );
}
