"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Flag, Star } from "lucide-react";
import { toast } from "sonner";
import { SettingsIcon } from "@/components/settings/SettingsList";
import { ComplaintDialog } from "@/components/reviews/ComplaintDialog";
import { ReviewDialog, type MyReview } from "@/components/reviews/ReviewDialog";
import { Stars } from "@/components/reviews/StarRating";
import { apiClient } from "@/lib/api/client";

const rowClass = "flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--muted)]/50";

/** Avaliar o escritor (estrelas + depoimento) e reclamar dele, nas configurações do leitor. */
export function WriterFeedback({
  writerId,
  writerName,
  initialReview,
  canReview,
  openComplaints,
}: {
  writerId: string;
  writerName: string;
  initialReview: MyReview | null;
  canReview: boolean;
  openComplaints: number;
}) {
  const router = useRouter();
  const [review, setReview] = useState(initialReview);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [complaintOpen, setComplaintOpen] = useState(false);
  const path = `/reader/writers/${encodeURIComponent(writerId)}/review`;

  const save = async (input: { rating: number; comment: string | null }) => {
    const saved = await apiClient<MyReview>("PUT", path, input);
    setReview(saved);
    toast.success(review ? "Avaliação atualizada." : "Obrigado pela avaliação!");
  };

  const remove = async () => {
    await apiClient("DELETE", path);
    setReview(null);
    toast.success("Avaliação removida.");
  };

  return (
    <>
      {canReview && (
        <button type="button" onClick={() => setReviewOpen(true)} className={rowClass} aria-haspopup="dialog">
          <SettingsIcon icon={Star} />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-medium text-[var(--liquid-ink)]">
              {review ? "Sua avaliação" : `Avaliar ${writerName}`}
            </span>
            {review ? (
              <span className="mt-0.5 flex items-center gap-2 text-[13px] text-[var(--liquid-muted)]">
                <Stars value={review.rating} size={13} />
                {review.status === "HIDDEN" ? "Oculta pela moderação" : review.comment ? "Com depoimento" : "Toque para editar"}
              </span>
            ) : (
              <span className="block truncate text-[13px] text-[var(--liquid-muted)]">
                Sua nota e seu depoimento ajudam outros leitores
              </span>
            )}
          </span>
          <ChevronRight className="size-4 shrink-0 text-[var(--liquid-muted)]" aria-hidden />
        </button>
      )}

      <button type="button" onClick={() => setComplaintOpen(true)} className={rowClass} aria-haspopup="dialog">
        <SettingsIcon icon={Flag} />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-medium text-[var(--liquid-ink)]">Fazer uma reclamação</span>
          <span className="block truncate text-[13px] text-[var(--liquid-muted)]">
            {openComplaints > 0
              ? `${openComplaints} ${openComplaints === 1 ? "reclamação" : "reclamações"} em análise`
              : "Enviada só para a equipe do DevotionalApp"}
          </span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-[var(--liquid-muted)]" aria-hidden />
      </button>

      <ReviewDialog
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        className="reader-premium"
        title={review ? "Sua avaliação" : `Avaliar ${writerName}`}
        description={`Como tem sido acompanhar ${writerName}? Seu depoimento aparece com seu primeiro nome na página pública do escritor.`}
        commentLabel="Depoimento (opcional)"
        commentPlaceholder="Conte o que esses devocionais têm feito na sua caminhada…"
        commentHint="Seja gentil e honesto."
        review={review}
        onSave={save}
        onDelete={remove}
      />

      <ComplaintDialog
        open={complaintOpen}
        onOpenChange={setComplaintOpen}
        className="reader-premium"
        writerId={writerId}
        writerName={writerName}
        onSent={() => router.refresh()}
      />
    </>
  );
}
