import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatWindow, windowOf, type MinuteWindow } from "@/lib/devotional-window";

/** Faixa de horário do conteúdo (devocional, versículo, frase ou oração) ("06:00 – 12:00") ou "Dia todo". */
export function DevotionalWindowBadge({ item, className }: { item: MinuteWindow; className?: string }) {
  const window = windowOf(item);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums",
        window ? "bg-blue-100 text-blue-800" : "bg-slate-200 text-slate-700",
        className,
      )}
    >
      <Clock className="size-3" aria-hidden />
      {window ? formatWindow(window.startTime, window.endTime) : "Dia todo"}
    </span>
  );
}
