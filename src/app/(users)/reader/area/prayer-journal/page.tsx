import { apiFetch, apiGet } from "@/lib/api/server";
import { PrayerJournal, type PrayerJournalData } from "./_components/PrayerJournal";
import type { PurposeOverview } from "./purposes/_lib/purposes";

export default async function PrayerJournalPage() {
  const [data, purposes] = await Promise.all([
    apiGet<PrayerJournalData>("/reader/prayer-journal"),
    // Os propósitos são um atalho: se a API falhar, o caderno abre do mesmo jeito.
    apiFetch<PurposeOverview>("/reader/prayer-purposes").catch(() => null),
  ]);
  const running = purposes?.ok ? purposes.data.mine.filter((item) => item.status === "ACTIVE") : [];

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-20 md:pt-10">
      <PrayerJournal initial={data} runningPurposes={running} />
    </div>
  );
}
