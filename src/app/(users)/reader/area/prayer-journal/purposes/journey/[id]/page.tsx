import { notFound } from "next/navigation";
import { apiGetOrNull } from "@/lib/api/server";
import { PurposeJourney } from "../../_components/PurposeJourney";
import type { PurposeEnrollmentDetail } from "../../_lib/purposes";

export const dynamic = "force-dynamic";

export default async function PurposeJourneyPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams?: Promise<{ dia?: string }> }) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const enrollment = await apiGetOrNull<PurposeEnrollmentDetail>(`/reader/prayer-purposes/enrollments/${id}`);
  if (!enrollment) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-20 md:pt-10">
      <PurposeJourney initial={enrollment} openDay={query?.dia ? Number(query.dia) : undefined} />
    </div>
  );
}
