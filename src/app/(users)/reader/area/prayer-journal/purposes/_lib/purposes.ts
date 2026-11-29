/** Tipos e chamadas do propósito de oração (mesmo formato da API usada pelo app). */

export type PurposeStatus = "ACTIVE" | "COMPLETED" | "ABANDONED";
export type PurposeDayState = "done" | "available" | "waiting" | "locked";

export interface PurposeCard {
  id: string;
  title: string;
  summary: string | null;
  coverUrl: string | null;
  totalDays: number;
}

export interface PurposeEnrollment {
  id: string;
  status: PurposeStatus;
  reminderTime: string | null;
  startedOn: string;
  completedOn: string | null;
  purpose: PurposeCard;
  journalEntry: { id: string; title: string; answered: boolean } | null;
  completedDays: number[];
  completedCount: number;
  nextDay: number | null;
  lastCompletedOn: string | null;
  canCompleteToday: boolean;
}

export interface PurposeDay {
  day: number;
  title: string;
  verseReference: string | null;
  verseText: string | null;
  content: string;
  prayer: string | null;
  state: PurposeDayState;
  completedOn: string | null;
}

export interface PurposeEnrollmentDetail extends PurposeEnrollment {
  today: string;
  days: PurposeDay[];
}

export interface PurposeOverview {
  today: string;
  purposes: (PurposeCard & { description: string | null })[];
  mine: PurposeEnrollment[];
}

export interface PurposeDetail extends PurposeCard {
  description: string | null;
  days: { day: number; title: string; verseReference: string | null }[];
  activeEnrollmentId: string | null;
}

export const PURPOSES_HREF = "/reader/area/prayer-journal/purposes";
export const journeyHref = (id: string) => `${PURPOSES_HREF}/journey/${id}`;

export const daysLabel = (count: number) => `${count} ${count === 1 ? "dia" : "dias"}`;

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const formatDay = (day: string) => {
  const [year, month, date] = day.split("-");
  return `${Number(date)} ${MONTHS[Number(month) - 1]} ${year}`;
};

/** Dia local do navegador (yyyy-MM-dd): a conclusão conta no dia em que a pessoa orou. */
export const localDay = () => {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

export async function purposeRequest<T>(path: string, method: "GET" | "POST" | "PUT", body?: unknown): Promise<T> {
  const response = await fetch(`/api/v1/reader/prayer-purposes${path}`, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(data?.message) ? data.message[0] : data?.message;
    throw new Error(message || "Não foi possível concluir. Tente novamente.");
  }
  return data as T;
}
