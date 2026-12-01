/**
 * Devocional por horário: faixa opcional do dia (horário de Brasília), início inclusivo e fim exclusivo.
 * Espelha as regras do back-end (src/reader/devotional-window.rules.ts) para validar antes de enviar.
 */

export const DAY_MINUTES = 1440;
export const MIN_WINDOW_MINUTES = 15;

export const WINDOW_PRESETS = [
  { label: "Manhã", start: "06:00", end: "12:00" },
  { label: "Tarde", start: "12:00", end: "18:00" },
  { label: "Noite", start: "18:00", end: "24:00" },
] as const;

/** Minutos desde 00:00 → "HH:mm" (1440 → "24:00"). */
export function minuteToTime(minute: number): string {
  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** "HH:mm" → minutos desde 00:00; "24:00" vale 1440. Devolve null se o texto não for um horário. */
export function timeToMinute(time: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (minutes > 59 || hours > 24 || (hours === 24 && minutes !== 0)) return null;
  return hours * 60 + minutes;
}

/**
 * Valida a faixa como o servidor: só início → até 24:00; só fim → desde 00:00;
 * fim depois do início e pelo menos 15 minutos. Devolve a mensagem de erro ou null.
 */
export function windowError(startTime: string, endTime: string): string | null {
  if (!startTime && !endTime) return "Informe o horário de início ou de término.";
  const start = startTime ? timeToMinute(startTime) : 0;
  // O campo nativo não aceita 24:00; o fim "00:00" significa meia-noite (fim do dia).
  const end = !endTime || endTime === "00:00" ? DAY_MINUTES : timeToMinute(endTime);
  if (start === null || start >= DAY_MINUTES) return "Horário de início inválido.";
  if (end === null) return "Horário de término inválido.";
  if (end <= start) return "O horário de término precisa ser depois do início.";
  if (end - start < MIN_WINDOW_MINUTES) return `A faixa precisa ter pelo menos ${MIN_WINDOW_MINUTES} minutos.`;
  return null;
}

/** Valor a enviar à API para o fim: "00:00" do campo nativo vira "24:00" (fim do dia). */
export function endTimePayload(endTime: string): string {
  return endTime === "00:00" ? "24:00" : endTime;
}

/** Converte o fim vindo da API para o campo nativo (que não aceita "24:00"). */
export function endTimeInput(endTime: string): string {
  return endTime === "24:00" ? "00:00" : endTime;
}

export interface MinuteWindow {
  startMinute?: number | null;
  endMinute?: number | null;
}

/** Faixa do registro do escritor em "HH:mm", ou null quando vale o dia inteiro. */
export function windowOf(item: MinuteWindow): { startTime: string; endTime: string } | null {
  const start = item.startMinute ?? null;
  const end = item.endMinute ?? null;
  if (start === null && end === null) return null;
  const from = start ?? 0;
  const to = end ?? DAY_MINUTES;
  if (from === 0 && to === DAY_MINUTES) return null;
  return { startTime: minuteToTime(from), endTime: minuteToTime(to) };
}

/** "06:00 – 12:00". */
export const formatWindow = (startTime: string, endTime: string) => `${startTime} – ${endTime}`;

/** Ordena pelo início da faixa (dia inteiro conta como 00:00 e vem antes das faixas que também começam às 00:00). */
export function startMinuteOf(item: MinuteWindow): number {
  return item.startMinute ?? 0;
}

/** Dia (yyyy-MM-dd) de uma data no horário de Brasília. */
export const dayInBrazil = (date: Date | string | number = new Date()) =>
  new Date(date).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

/** Ordena os devocionais por dia (mais recente primeiro) e, dentro do dia, pelo início da faixa. */
export function byDayThenStart<T extends MinuteWindow & { createdAt?: string | Date; date?: string | Date }>(a: T, b: T) {
  const dayA = dayInBrazil(a.date ?? a.createdAt ?? 0);
  const dayB = dayInBrazil(b.date ?? b.createdAt ?? 0);
  if (dayA !== dayB) return dayA < dayB ? 1 : -1;
  return startMinuteOf(a) - startMinuteOf(b);
}
