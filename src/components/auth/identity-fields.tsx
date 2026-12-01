"use client";

import { useId, useState, type ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { documentError, documentKind, formatDocument, formatWhatsapp, whatsappError } from "@/lib/br-identity";
import { AuthField, authInputClass } from "./auth-fields";

type FieldProps = {
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
  className?: string;
  autoFocus?: boolean;
  disabled?: boolean;
};

/**
 * CPF ou CNPJ com máscara automática e conferência dos dígitos verificadores.
 * O erro só aparece depois que a pessoa sai do campo ou completa os dígitos.
 */
export function DocumentField({ id, label = "CPF ou CNPJ", value, onChange, hint, className, autoFocus, disabled }: FieldProps) {
  const fallbackId = useId();
  const fieldId = id ?? fallbackId;
  const [touched, setTouched] = useState(false);
  const digits = value.replace(/\D/g, "").length;
  const error = documentError(value);
  const showError = !!error && (touched || digits >= 14);
  const kind = documentKind(value);
  const errorId = `${fieldId}-error`;

  return (
    <AuthField
      id={fieldId}
      label={label}
      hint={
        showError ? (
          <span id={errorId} role="alert" className="font-medium text-red-700 dark:text-red-300">
            {error}
          </span>
        ) : kind ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800 dark:text-emerald-300">
            <CircleCheck className="size-3.5" aria-hidden /> {kind} válido
          </span>
        ) : (
          hint
        )
      }
    >
      <Input
        id={fieldId}
        name="cpfCnpj"
        inputMode="numeric"
        autoComplete="off"
        placeholder="000.000.000-00"
        value={value}
        onChange={(event) => onChange(formatDocument(event.target.value))}
        onBlur={() => setTouched(true)}
        aria-invalid={showError || undefined}
        aria-describedby={showError ? errorId : undefined}
        maxLength={18}
        autoFocus={autoFocus}
        disabled={disabled}
        className={cn(authInputClass, "tabular-nums", className)}
        required
      />
    </AuthField>
  );
}

/** WhatsApp opcional, com máscara brasileira; números com DDI também são aceitos. */
export function WhatsappField({
  id,
  label = "WhatsApp (opcional)",
  value,
  onChange,
  hint,
  className,
  autoFocus,
  disabled,
}: FieldProps) {
  const fallbackId = useId();
  const fieldId = id ?? fallbackId;
  const [touched, setTouched] = useState(false);
  const error = whatsappError(value);
  const showError = !!error && touched;
  const errorId = `${fieldId}-error`;

  return (
    <AuthField
      id={fieldId}
      label={label}
      hint={
        showError ? (
          <span id={errorId} role="alert" className="font-medium text-red-700 dark:text-red-300">
            {error}
          </span>
        ) : (
          hint
        )
      }
    >
      <Input
        id={fieldId}
        name="whatsapp"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="(11) 91234-5678"
        value={value}
        onChange={(event) => onChange(formatWhatsapp(event.target.value))}
        onBlur={() => setTouched(true)}
        aria-invalid={showError || undefined}
        aria-describedby={showError ? errorId : undefined}
        maxLength={20}
        autoFocus={autoFocus}
        disabled={disabled}
        className={cn(authInputClass, "tabular-nums", className)}
      />
    </AuthField>
  );
}
