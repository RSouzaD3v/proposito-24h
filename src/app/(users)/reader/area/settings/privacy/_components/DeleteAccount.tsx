"use client";

import { useState } from "react";
import { ChevronDown, Trash2 } from "lucide-react";
import { signOut } from "next-auth/react";
import { AuthAlert, PasswordField } from "@/components/auth/auth-fields";
import { apiClient, errorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";

type Result = { ok: true; subscriptionsNotCanceled: { writerName: string | null }[] };

/** Exclusão definitiva da conta, confirmada com a senha e com a palavra EXCLUIR. */
export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string[] | null>(null);
  const ready = password.length > 0 && confirm.trim().toUpperCase() === "EXCLUIR";

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!ready) return;
    setDeleting(true);
    setError(null);
    try {
      const result = await apiClient<Result>("POST", "/auth/delete-account", { password });
      if (result.subscriptionsNotCanceled.length) {
        // A conta já foi excluída; mostra o aviso antes de sair.
        setPending(result.subscriptionsNotCanceled.map((item) => item.writerName ?? "um escritor"));
        return;
      }
      await signOut({ callbackUrl: "/" });
    } catch (e) {
      setError(errorMessage(e, "Não foi possível excluir a conta."));
    } finally {
      setDeleting(false);
    }
  };

  if (pending) {
    return (
      <div className="grid gap-4 px-4 py-5">
        <AuthAlert tone="success">Sua conta foi excluída.</AuthAlert>
        <p className="text-[14px] leading-relaxed text-[var(--liquid-muted)]">
          Não conseguimos confirmar o cancelamento da assinatura de {pending.join(", ")} com o processador de pagamento. Nossa equipe
          foi avisada e vai cancelar manualmente; você não será cobrado de novo.
        </p>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="h-11 rounded-xl bg-[var(--liquid-ink)] text-[15px] font-semibold text-[var(--reader-bg)]"
        >
          Entendi
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="delete-account"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-red-600/5"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-red-600/10 text-red-700 dark:text-red-300">
          <Trash2 className="size-[18px]" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-medium text-red-700 dark:text-red-300">Excluir conta</span>
          <span className="block text-[13px] text-[var(--liquid-muted)]">Apaga seus dados e cancela assinaturas</span>
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-[var(--liquid-muted)] transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <form id="delete-account" onSubmit={submit} className="grid gap-4 px-4 pt-1 pb-5">
          <div className="grid gap-2 text-[14px] leading-relaxed text-[var(--liquid-muted)]">
            <p>Isto não pode ser desfeito. Ao excluir:</p>
            <ul className="grid list-disc gap-1 pl-5">
              <li>seu caderno de oração, notas, grifos e progresso são apagados;</li>
              <li>suas assinaturas são canceladas e não haverá novas cobranças;</li>
              <li>você sai do app e do site em todos os aparelhos.</li>
            </ul>
            <p>Se quiser guardar uma cópia, baixe seus dados antes.</p>
          </div>
          {error && <AuthAlert tone="error">{error}</AuthAlert>}
          <PasswordField
            id="delete-password"
            label="Sua senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
          <label htmlFor="delete-confirm" className="grid gap-1.5 text-sm font-semibold text-[var(--liquid-ink)]">
            Digite EXCLUIR para confirmar
            <input
              id="delete-confirm"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="off"
              autoCapitalize="characters"
              className="h-12 rounded-xl border border-[var(--border)] bg-[var(--reader-bg)] px-4 text-[15px] font-normal outline-none focus:border-red-600"
            />
          </label>
          <button
            type="submit"
            disabled={!ready || deleting}
            className="h-12 rounded-xl bg-red-700 text-[15px] font-semibold text-white transition-opacity disabled:opacity-40"
          >
            {deleting ? "Excluindo…" : "Excluir minha conta"}
          </button>
        </form>
      )}
    </div>
  );
}
