import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatDate, formatDateTime } from "../../_lib/format";
import { Pill, Stars } from "./bits";
import { ComplaintActions, ReviewToggle } from "./ModerationControls";
import {
  COMPLAINT_CATEGORY,
  COMPLAINT_STATUS,
  REVIEW_STATUS,
  type AdminReview,
  type ComplaintItem,
  type PersonRef,
} from "../_lib/moderation";

function Person({ user }: { user: PersonRef }) {
  return (
    <span className="min-w-0">
      <span className="font-medium text-[var(--liquid-ink)]">{user.name || "Sem nome"}</span>
      <span className="break-all text-[var(--liquid-muted)]"> · {user.email}</span>
    </span>
  );
}

/** Reclamação com categoria, texto do leitor, nota interna e ações. */
export function ComplaintCard({ complaint, showWriter = false }: { complaint: ComplaintItem; showWriter?: boolean }) {
  const status = COMPLAINT_STATUS[complaint.status];
  return (
    <li className={cn("px-4 py-4 md:px-5", complaint.status !== "OPEN" && "bg-[#fcfbf9]")}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
        <Pill className={status.className}>{status.label}</Pill>
        <span className="rounded-md bg-[var(--admin-sunken)] px-1.5 py-px text-[11px] font-medium text-[#4a463f]">
          {COMPLAINT_CATEGORY[complaint.category] ?? complaint.category}
        </span>
        {showWriter && complaint.writer && (
          <Link
            href={`/admin/moderation/writer/${complaint.writer.id}`}
            className="text-[13px] font-semibold text-[var(--liquid-ink)] underline-offset-4 hover:underline"
          >
            {complaint.writer.name}
          </Link>
        )}
        <span className="ml-auto text-xs text-[var(--liquid-muted)]" title={formatDateTime(complaint.createdAt)}>
          {formatDate(complaint.createdAt)}
        </span>
      </div>
      <p className="mt-2 whitespace-pre-line break-words text-[13.5px] leading-relaxed text-[var(--liquid-ink)]">{complaint.message}</p>
      <p className="mt-1.5 text-xs">
        <span className="text-[var(--liquid-muted)]">Leitor: </span>
        <Person user={complaint.user} />
      </p>
      {(complaint.adminNote || complaint.resolvedAt) && (
        <div className="mt-2.5 rounded-lg border-l-2 border-[var(--liquid-accent)] bg-[var(--admin-sunken)] px-3 py-2 text-[13px]">
          <p className="text-[11px] font-medium text-[var(--liquid-muted)]">
            Nota da equipe{complaint.resolvedAt ? ` · ${status.label.toLowerCase()} em ${formatDate(complaint.resolvedAt)}` : ""}
          </p>
          <p className="mt-0.5 whitespace-pre-line break-words text-[var(--liquid-ink)]">{complaint.adminNote || "Sem nota."}</p>
        </div>
      )}
      <div className="mt-3">
        <ComplaintActions id={complaint.id} status={complaint.status} adminNote={complaint.adminNote} />
      </div>
    </li>
  );
}

/** Avaliação com nota, comentário, autor e botão publicar/ocultar. */
export function ReviewCard({ review, kind, context }: { review: AdminReview; kind: "writer" | "book"; context?: React.ReactNode }) {
  const status = REVIEW_STATUS[review.status];
  return (
    <li className={cn("flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-start sm:justify-between md:px-5", review.status === "HIDDEN" && "bg-[#fcfbf9]")}>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Stars value={review.rating} />
          <Pill className={status.className}>{status.label}</Pill>
          {context}
          <span className="text-xs text-[var(--liquid-muted)]">{formatDate(review.createdAt)}</span>
        </div>
        {review.comment ? (
          <p className={cn("mt-1.5 whitespace-pre-line break-words text-[13.5px] leading-relaxed", review.status === "HIDDEN" ? "text-[var(--liquid-muted)]" : "text-[var(--liquid-ink)]")}>
            {review.comment}
          </p>
        ) : (
          <p className="mt-1.5 text-[13px] italic text-[var(--liquid-muted)]">Só a nota, sem comentário.</p>
        )}
        <p className="mt-1 text-xs">
          <Person user={review.user} />
        </p>
      </div>
      <div className="shrink-0">
        <ReviewToggle kind={kind} id={review.id} status={review.status} />
      </div>
    </li>
  );
}
