"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useAuth } from "../../_contexts/AuthContext";
import { READER_TOUR_STEPS, readerTourKey, type TourStep } from "./steps";

const HOME = "/reader/area";
const PAD = 8;
const GAP = 14;
const MARGIN = 12;

type Rect = { top: number; left: number; width: number; height: number };

function findTarget(step: TourStep): HTMLElement | null {
  if (!step.target) return null;
  const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
  return el && el.getClientRects().length > 0 ? el : null;
}

/** Um passo só aparece se não tiver alvo ou se o alvo estiver na tela. */
function isShowable(step: TourStep) {
  return !step.target || findTarget(step) !== null;
}

function nextShowable(from: number, dir: 1 | -1) {
  for (let i = from; i >= 0 && i < READER_TOUR_STEPS.length; i += dir) {
    if (isShowable(READER_TOUR_STEPS[i])) return i;
  }
  return -1;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Tour guiado do primeiro acesso: destaca cada recurso da área do leitor com um balão.
 * Roda uma vez por usuário (localStorage); "Rever tour" em Configurações apaga a marca e volta à home.
 */
export function ReaderTour() {
  const { user } = useAuth();
  const pathname = usePathname();


  const [index, setIndex] = useState<number | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [cardPos, setCardPos] = useState<{ top: number; left: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);

  const step = index === null ? null : READER_TOUR_STEPS[index];

  // Decide se o tour começa: só na tela "Hoje" e enquanto não houver marca de visto.
  useEffect(() => {
    if (pathname !== HOME || !user?.id || index !== null) return;
    let seen = false;
    try {
      seen = localStorage.getItem(readerTourKey(user.id)) !== null;
    } catch {
      /* sem storage: mostra o tour, mas não consegue lembrar */
    }
    if (seen) return;
    // Espera a home terminar as animações de entrada antes de medir os alvos.
    const timer = window.setTimeout(() => setIndex(nextShowable(0, 1)), 700);
    return () => window.clearTimeout(timer);
  }, [pathname, user?.id, index]);

  const finish = useCallback(() => {
    try {
      if (user?.id) localStorage.setItem(readerTourKey(user.id), new Date().toISOString());
    } catch {
      /* ignora */
    }
    setIndex(null);
    setRect(null);
    setCardPos(null);
  }, [user?.id]);

  // Fecha se a pessoa sair da home no meio do tour (ex.: link externo ao tour).
  useEffect(() => {
    if (index !== null && pathname !== HOME) finish();
  }, [pathname, index, finish]);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (index === null) return;
      const target = nextShowable(index + dir, dir);
      if (target === -1) {
        if (dir === 1) finish();
        return;
      }
      setIndex(target);
    },
    [index, finish],
  );

  // Mede o alvo do passo atual e o acompanha em rolagem e redimensionamento.
  useLayoutEffect(() => {
    if (!step) return;
    const el = findTarget(step);
    if (!el) {
      setRect(null);
      return;
    }

    const r = el.getBoundingClientRect();
    const outOfView = r.top < MARGIN || r.bottom > window.innerHeight - MARGIN;
    if (outOfView) el.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });

    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const b = el.getBoundingClientRect();
        setRect({ top: b.top - PAD, left: b.left - PAD, width: b.width + PAD * 2, height: b.height + PAD * 2 });
      });
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [step]);

  // Posiciona o balão abaixo do alvo, acima se não couber, ou no centro sem alvo.
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!step || !card) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const { width: cw, height: ch } = card.getBoundingClientRect();

    if (!rect) {
      setCardPos({ top: Math.max(MARGIN, (vh - ch) / 2), left: (vw - cw) / 2 });
      return;
    }
    const below = rect.top + rect.height + GAP;
    const above = rect.top - GAP - ch;
    let top: number;
    if (below + ch <= vh - MARGIN) top = below;
    else if (above >= MARGIN) top = above;
    else top = Math.max(MARGIN, vh - ch - MARGIN);
    const center = rect.left + rect.width / 2 - cw / 2;
    const left = Math.min(Math.max(MARGIN, center), vw - cw - MARGIN);
    setCardPos({ top, left });
  }, [rect, step]);

  useEffect(() => {
    if (step) primaryRef.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish();
      else if (event.key === "ArrowRight") go(1);
      else if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go, finish]);

  if (index === null || !step) return null;

  const visible = READER_TOUR_STEPS.filter(isShowable);
  const position = visible.indexOf(step) + 1;
  const isLast = nextShowable(index + 1, 1) === -1;
  const isFirst = nextShowable(index - 1, -1) === -1;
  const motion = "motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out";

  return (
    <div className="fixed inset-0 z-[100]" data-reader-chrome>
      {/* Bloqueia cliques na página enquanto o tour estiver aberto. */}
      <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} aria-hidden />

      {rect ? (
        <div
          aria-hidden
          className={`pointer-events-none absolute rounded-3xl ring-2 ring-[var(--reader-gold)] ${motion}`}
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: "0 0 0 9999px rgb(20 14 8 / 0.62)",
          }}
        />
      ) : (
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[rgb(20_14_8_/_0.62)]" />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reader-tour-title"
        aria-describedby="reader-tour-body"
        className={`absolute w-[min(22rem,calc(100vw-1.5rem))] rounded-3xl border border-[var(--border)] bg-[var(--reader-surface)] p-5 text-[var(--liquid-ink)] shadow-[0_24px_60px_-20px_rgb(0_0_0_/_0.55)] ${motion}`}
        style={cardPos ? { top: cardPos.top, left: cardPos.left } : { top: -9999, left: -9999 }}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="reader-eyebrow tabular-nums">
            {position} de {visible.length}
          </p>
          <button
            type="button"
            onClick={finish}
            aria-label="Fechar tour"
            className="-m-1.5 grid size-8 place-items-center rounded-full text-[var(--liquid-muted)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--liquid-ink)]"
          >
            <X className="size-4" />
          </button>
        </div>

        <h2 id="reader-tour-title" className="reader-serif mt-1 text-xl leading-tight">
          {step.title}
        </h2>
        <p id="reader-tour-body" className="mt-2 text-[15px] leading-relaxed text-[var(--liquid-muted)]">
          {step.body}
        </p>

        <div className="mt-4 flex items-center gap-1" aria-hidden>
          {visible.map((s) => (
            <span
              key={s.title}
              className={`h-1 rounded-full transition-all ${s === step ? "w-5 bg-[var(--reader-gold)]" : "w-1.5 bg-[var(--muted)]"}`}
            />
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          {isFirst ? (
            <button
              type="button"
              onClick={finish}
              className="h-10 rounded-full px-3 text-sm font-semibold text-[var(--liquid-muted)] transition-colors hover:text-[var(--liquid-ink)]"
            >
              Pular tour
            </button>
          ) : (
            <button
              type="button"
              onClick={() => go(-1)}
              className="h-10 rounded-full px-3 text-sm font-semibold text-[var(--liquid-muted)] transition-colors hover:text-[var(--liquid-ink)]"
            >
              Voltar
            </button>
          )}
          <button
            ref={primaryRef}
            type="button"
            onClick={() => go(1)}
            className="h-10 rounded-full bg-[var(--liquid-accent)] px-5 text-sm font-bold text-[var(--liquid-on-accent)] transition-transform motion-safe:hover:scale-[1.02]"
          >
            {isFirst ? "Mostrar" : isLast ? "Começar" : "Próximo"}
          </button>
        </div>
      </div>
    </div>
  );
}
