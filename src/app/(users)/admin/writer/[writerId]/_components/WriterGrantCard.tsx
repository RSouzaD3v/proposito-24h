"use client";

import { useState } from "react";
import { Check, CircleAlert, Gift } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ButtonSpinner } from "@/components/ui/loading-state";
import { ConfirmDialog } from "../../../_components/ConfirmDialog";
import { formatDate } from "../../../_lib/format";

/** Mesmo teto da API (MAX_GRANT_DAYS). */
const MAX_DAYS = 3650;

export type WriterGrant = { lifetime: boolean; until: string | null; grantedAt: string; note: string | null };

type Mode = "days" | "lifetime";

/** Cortesia: libera a plataforma ao escritor sem cobrança, por X dias ou vitalícia até revogar. */
export function WriterGrantCard({ writerId, initialGrant }: { writerId: string; initialGrant: WriterGrant | null }) {
  const [grant, setGrant] = useState<WriterGrant | null>(initialGrant);
  const [mode, setMode] = useState<Mode>("days");
  const [days, setDays] = useState("30");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const call = async (method: "PUT" | "DELETE", body?: object) => {
    const res = await fetch(`/api/v1/admin/billing/writers/${encodeURIComponent(writerId)}/complimentary`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const text = Array.isArray(data?.message) ? data.message[0] : data?.message;
      throw new Error(text || "Não foi possível salvar a cortesia.");
    }
    return data as { grant: WriterGrant | null };
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = Number.parseInt(days, 10);
    if (mode === "days" && (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_DAYS)) {
      setMessage({ ok: false, text: `Informe entre 1 e ${MAX_DAYS} dias.` });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const { grant: saved } = await call("PUT", { days: mode === "lifetime" ? null : parsed, note: note.trim() || undefined });
      setGrant(saved);
      setNote("");
      setMessage({
        ok: true,
        text: saved?.lifetime
          ? "Assinatura vitalícia liberada."
          : `Assinatura liberada até ${saved?.until ? formatDate(saved.until) : "—"}.`,
      });
    } catch (e) {
      setMessage({ ok: false, text: e instanceof Error ? e.message : "Não foi possível salvar a cortesia." });
    } finally {
      setBusy(false);
    }
  };

  const revoke = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await call("DELETE");
      setGrant(null);
      setConfirmRevoke(false);
      setMessage({ ok: true, text: "Cortesia revogada. O acesso agora depende de assinatura paga." });
    } catch (e) {
      setConfirmRevoke(false);
      setMessage({ ok: false, text: e instanceof Error ? e.message : "Não foi possível revogar." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="size-4" aria-hidden />
          Assinatura cortesia
        </CardTitle>
        <CardDescription>
          Libera a plataforma para este escritor sem cobrança. Não entra no MRR.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {grant ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm">
            <div>
              <p className="font-semibold text-emerald-800">
                {grant.lifetime ? "Vitalícia · até revogar" : `Ativa até ${grant.until ? formatDate(grant.until) : "—"}`}
              </p>
              <p className="text-xs text-emerald-800/80">
                Liberada em {formatDate(grant.grantedAt)}
                {grant.note ? ` · ${grant.note}` : ""}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => setConfirmRevoke(true)}>
              Revogar
            </Button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Nenhuma cortesia ativa.</p>
        )}

        <form onSubmit={submit} className="grid gap-3">
          <div className="grid gap-1.5">
            <Label>{grant ? "Substituir por" : "Liberar"}</Label>
            <div className="inline-flex w-fit rounded-lg border p-0.5 text-sm" role="radiogroup">
              {(
                [
                  ["days", "Por dias"],
                  ["lifetime", "Vitalícia"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={mode === value}
                  onClick={() => setMode(value)}
                  className={
                    mode === value
                      ? "rounded-md bg-foreground px-3 py-1.5 font-medium text-background"
                      : "rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground"
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {mode === "days" && (
            <div className="grid gap-1.5">
              <Label htmlFor="grant-days">Dias a partir de hoje</Label>
              <Input
                id="grant-days"
                inputMode="numeric"
                className="max-w-32"
                value={days}
                onChange={(e) => setDays(e.target.value.replace(/\D/g, ""))}
              />
            </div>
          )}
          <div className="grid gap-1.5">
            <Label htmlFor="grant-note">Observação (opcional)</Label>
            <Input
              id="grant-note"
              maxLength={200}
              placeholder="Ex.: parceria, escritor convidado"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" disabled={busy}>
              {busy && <ButtonSpinner />}
              {mode === "lifetime" ? "Liberar vitalícia" : "Liberar por dias"}
            </Button>
            <p className="text-xs text-muted-foreground">
              {grant ? "Substitui a cortesia atual. " : ""}Assinatura paga, se houver, não é alterada.
            </p>
          </div>
          {message && (
            <p
              role={message.ok ? "status" : "alert"}
              className={
                message.ok
                  ? "flex items-center gap-2 text-sm font-medium text-emerald-700"
                  : "flex items-center gap-2 text-sm font-medium text-red-700"
              }
            >
              {message.ok ? <Check className="size-4" aria-hidden /> : <CircleAlert className="size-4" aria-hidden />}
              {message.text}
            </p>
          )}
        </form>
      </CardContent>

      <ConfirmDialog
        open={confirmRevoke}
        title="Revogar cortesia?"
        description="O acesso gratuito termina agora. Sem assinatura paga, o escritor só poderá consultar o painel."
        confirmLabel="Revogar"
        destructive
        pending={busy}
        onConfirm={revoke}
        onOpenChange={setConfirmRevoke}
      />
    </Card>
  );
}
