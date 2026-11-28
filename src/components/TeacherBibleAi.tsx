"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MessageCircle, Send, X, Minus, Maximize2 } from "lucide-react";

export default function TeacherBibleAI({
  initialPrompt = "",
}: {
  initialPrompt?: string;
}) {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(true);
  const [prompt, setPrompt] = useState(initialPrompt);
  const [answer, setAnswer] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  function toFriendlyError(raw: unknown): string {
    const fallback =
      "Não foi possível gerar a explicação agora. Tente novamente em instantes.";

    if (raw == null) return fallback;

    let text = "";
    if (typeof raw === "string") {
      text = raw;
    } else if (typeof raw === "object") {
      const obj = raw as { message?: string; error?: { message?: string } | string };
      if (typeof obj.error === "string") text = obj.error;
      else if (typeof obj.error?.message === "string") text = obj.error.message;
      else if (typeof obj.message === "string") text = obj.message;
      else {
        try {
          text = JSON.stringify(raw);
        } catch {
          return fallback;
        }
      }
    } else {
      text = String(raw);
    }

    // Never show technical / JSON payloads to the end user
    if (
      text.trim().startsWith("{") ||
      /PERMISSION_DENIED|UNAUTHENTICATED|RESOURCE_EXHAUSTED|INVALID_ARGUMENT/i.test(
        text
      ) ||
      /api key|unregistered callers|quota|rate limit/i.test(text)
    ) {
      return "O chat bíblico está temporariamente indisponível. Tente novamente em alguns minutos.";
    }

    return text || fallback;
  }

  // A Bíblia pede explicações de versículos por um evento, sem acoplar as telas ao chat.
  useEffect(() => {
    const onAsk = (event: Event) => {
      const text = (event as CustomEvent<{ prompt?: string }>).detail?.prompt;
      if (!text) return;
      setPrompt(text);
      setMinimized(false);
      setOpen(true);
      void handleAsk(text);
    };
    window.addEventListener("bible-ai:ask", onAsk);
    return () => window.removeEventListener("bible-ai:ask", onAsk);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAsk(question = prompt) {
    if (!question?.trim()) return;
    setLoading(true);
    setErrorMsg("");
    setAnswer("");
    try {
      const res = await fetch("/api/v1/ai/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: question }),
      });

      let data: { text?: string; message?: unknown } = {};
      try {
        data = await res.json();
      } catch {
        throw new Error(
          "Não foi possível gerar a explicação agora. Tente novamente em instantes."
        );
      }

      if (!res.ok) {
        throw new Error(toFriendlyError(data?.message ?? data));
      }

      setAnswer(data.text || "");
    } catch (e: unknown) {
      const message =
        e instanceof TypeError
          ? "Não foi possível conectar ao serviço. Verifique sua conexão e tente novamente."
          : toFriendlyError(e instanceof Error ? e.message : e);
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  }

  // Minimizado: mostra só um botão no canto direito
  if (minimized) {
    return (
      <div className="fixed bottom-24 right-4 z-50 md:bottom-4">
        <Button
          className="h-11 rounded-full border border-[var(--glass-border)] bg-[var(--reader-nav)] px-3 text-[var(--liquid-ink)] shadow-lg backdrop-blur-xl hover:bg-[var(--reader-nav)] md:px-4"
          onClick={() => {
            setMinimized(false);
            setOpen(true);
          }}
          aria-label="Abrir Chat bíblico"
          data-tour="bible-chat"
        >
          <MessageCircle className="size-5" />
          <span className="hidden md:inline">Chat bíblico</span>
        </Button>
      </div>
    );
  }

  return (
    <>
      {/* Container flutuante centralizado no rodapé */}
      <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center pointer-events-none">
        <Card
          className={`pointer-events-auto w-[min(720px,calc(100vw-1.5rem))] shadow-2xl border-2 backdrop-blur bg-background/95 ${
            open ? "" : "overflow-hidden"
          }`}
        >
          <CardHeader className="py-3 px-4 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">
              Chat bíblico
            </CardTitle>

            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="ghost"
                aria-label={open ? "Minimizar" : "Expandir"}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <Minus className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Fechar"
                onClick={() => {
                  setOpen(false);
                  setMinimized(true);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>

          {open && (
            <CardContent className="px-4 pb-4 pt-0">
              <div className="grid gap-2">
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Digite sua dúvida (ex.: Explique Gênesis 1)…"
                  className="min-h-20"
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                      e.preventDefault();
                      handleAsk();
                    }
                  }}
                />

                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    Dica: <kbd>Ctrl</kbd>+<kbd>Enter</kbd> para enviar
                  </span>
                  <Button onClick={() => handleAsk()} disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Gerando…
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Explicar
                      </>
                    )}
                  </Button>
                </div>

                {errorMsg && (
                  <div className="text-sm text-destructive">{errorMsg}</div>
                )}

                {answer && (
                  <div className="mt-1 rounded-md border p-3 max-h-56 overflow-auto prose prose-sm dark:prose-invert">
                    {answer}
                  </div>
                )}
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </>
  );
}
