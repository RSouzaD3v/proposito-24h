"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface RestartQuizButtonProps {
  quizId: string;
  label?: string;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm";
  className?: string;
  /** Sem `onRestarted`, a página é recarregada do servidor. */
  onRestarted?: () => void;
}

/** Recomeça o quiz do zero (apaga respostas e pontos do leitor) depois de confirmar. */
export function RestartQuizButton({
  quizId,
  label = "Jogar de novo",
  variant = "default",
  size = "default",
  className,
  onRestarted,
}: RestartQuizButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function restart() {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/v1/reader/quizzes/${quizId}/reset`, { method: "POST" });
      if (!response.ok) throw new Error();
      setOpen(false);
      if (onRestarted) onRestarted();
      else router.refresh();
    } catch {
      setError("Não foi possível recomeçar. Confira sua conexão e tente de novo.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      <DialogTrigger asChild>
        <Button variant={variant} size={size} className={className}>
          <RotateCcw className="size-4" />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Recomeçar o quiz?</DialogTitle>
          <DialogDescription>
            Suas respostas e pontos deste quiz serão apagados e você começa da primeira pergunta.
          </DialogDescription>
        </DialogHeader>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={pending}>
              Cancelar
            </Button>
          </DialogClose>
          <Button variant="destructive" onClick={restart} disabled={pending}>
            {pending && <Loader2 className="size-4 animate-spin" />}
            Recomeçar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
