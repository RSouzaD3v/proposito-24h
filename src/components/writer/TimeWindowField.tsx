"use client";

import { Clock } from "lucide-react";
import { useCallback, useState } from "react";
import { ApiClientError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { endTimeInput, endTimePayload, minuteToTime, WINDOW_PRESETS, windowError, type MinuteWindow } from "@/lib/devotional-window";

export interface TimeWindowValue {
  allDay: boolean;
  startTime: string;
  endTime: string;
}

export const ALL_DAY: TimeWindowValue = { allDay: true, startTime: "", endTime: "" };

/** Valor inicial do campo a partir do registro (startMinute/endMinute; ambos null = dia inteiro). */
export function timeWindowFrom(item: MinuteWindow): TimeWindowValue {
  const start = item.startMinute ?? null;
  const end = item.endMinute ?? null;
  if (start === null && end === null) return ALL_DAY;
  return {
    allDay: false,
    startTime: start === null ? "" : minuteToTime(start),
    endTime: end === null ? "" : endTimeInput(minuteToTime(end)),
  };
}

/** Campos startTime/endTime para a API: "" nos dois volta para o dia inteiro. */
export function timeWindowPayload(value: TimeWindowValue) {
  if (value.allDay) return { startTime: "", endTime: "" };
  return { startTime: value.startTime, endTime: value.endTime ? endTimePayload(value.endTime) : "" };
}

/** Erro de validação local (mesmas regras do servidor), ou null. */
export function timeWindowError(value: TimeWindowValue): string | null {
  return value.allDay ? null : windowError(value.startTime, value.endTime);
}

/** Erros da API que dizem respeito ao horário: aparecem junto do campo. */
export const WINDOW_ERROR_CODES = ["INVALID_TIME_WINDOW", "DEVOTIONAL_TIME_CONFLICT", "CONTENT_TIME_CONFLICT"];

/**
 * Estado do campo de horário para os formulários de versículo, frase e oração:
 * validação local, payload para a API e erro de horário vindo do servidor.
 */
export function useTimeWindow() {
  const [value, setValue] = useState<TimeWindowValue>(ALL_DAY);
  const [error, setError] = useState<string | null>(null);
  const change = useCallback((next: TimeWindowValue) => {
    setValue(next);
    setError(null);
  }, []);
  const load = useCallback((item: MinuteWindow) => setValue(timeWindowFrom(item)), []);
  return {
    value,
    error,
    change,
    load,
    reset: () => change(ALL_DAY),
    /** Valida antes de enviar; false = mostra o erro no campo. */
    validate: () => {
      const invalid = timeWindowError(value);
      setError(invalid);
      return !invalid;
    },
    payload: () => timeWindowPayload(value),
    /** true quando o erro da API era de horário (já exibido no campo). */
    catchError: (err: unknown) => {
      if (err instanceof ApiClientError && err.code && WINDOW_ERROR_CODES.includes(err.code)) {
        setError(err.message);
        return true;
      }
      return false;
    },
  };
}

const inputClass =
  "w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 tabular-nums";

export function TimeWindowField({
  value,
  onChange,
  error,
  subject = "este devocional",
}: {
  value: TimeWindowValue;
  onChange: (value: TimeWindowValue) => void;
  error?: string | null;
  /** Como o texto de ajuda se refere ao conteúdo ("este versículo", "esta oração"...). */
  subject?: string;
}) {
  const isPreset = (start: string, end: string) =>
    !value.allDay && value.startTime === start && endTimePayload(value.endTime) === end;

  return (
    <fieldset aria-describedby="time-window-help" aria-invalid={!!error}>
      <legend className="block text-sm font-medium mb-1">Horário</legend>

      <div role="radiogroup" className="inline-flex rounded-full border bg-gray-50 p-1 text-sm">
        {[
          { allDay: true, label: "O dia todo" },
          { allDay: false, label: "Definir horário" },
        ].map((option) => (
          <button
            key={option.label}
            type="button"
            role="radio"
            aria-checked={value.allDay === option.allDay}
            onClick={() =>
              onChange(
                option.allDay
                  ? { ...value, allDay: true }
                  : { allDay: false, startTime: value.startTime || "06:00", endTime: value.endTime || "12:00" },
              )
            }
            className={cn(
              "rounded-full px-4 py-1.5 font-medium transition",
              value.allDay === option.allDay ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:text-gray-900",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {!value.allDay && (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap gap-2">
            {WINDOW_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChange({ allDay: false, startTime: preset.start, endTime: endTimeInput(preset.end) })}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition",
                  isPreset(preset.start, preset.end)
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-300 text-gray-600 hover:border-gray-400",
                )}
              >
                {preset.label} {preset.start}–{preset.end}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1" htmlFor="startTime">
                Início
              </label>
              <input
                type="time"
                id="startTime"
                step={60}
                value={value.startTime}
                onChange={(e) => onChange({ ...value, startTime: e.target.value })}
                className={cn(inputClass, error && "border-red-400")}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1" htmlFor="endTime">
                Término
              </label>
              <input
                type="time"
                id="endTime"
                step={60}
                value={value.endTime}
                onChange={(e) => onChange({ ...value, endTime: e.target.value })}
                className={cn(inputClass, error && "border-red-400")}
              />
            </div>
          </div>
        </div>
      )}

      <p id="time-window-help" className="mt-2 flex items-start gap-1.5 text-xs text-gray-500">
        <Clock className="mt-px size-3.5 shrink-0" aria-hidden />
        <span>
          Horário de Brasília. Fora da faixa, o leitor não vê {subject}.
          {!value.allDay && " Término 00:00 = meia-noite (fim do dia)."}
        </span>
      </p>

      {error && (
        <p role="alert" className="mt-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}
