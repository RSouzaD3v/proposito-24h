/**
 * CPF/CNPJ e WhatsApp brasileiros: máscara enquanto digita e validação no navegador.
 * A validação espelha a do back-end (moderation.rules.ts) para o erro aparecer antes do envio.
 */

export const onlyDigits = (value: string) => value.replace(/\D/g, "");

function cpfIsValid(cpf: string) {
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  const check = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += Number(cpf[i]) * (length + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return check(9) === Number(cpf[9]) && check(10) === Number(cpf[10]);
}

function cnpjIsValid(cnpj: string) {
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false;
  const check = (length: number) => {
    const weights = length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const sum = weights.reduce((total, weight, i) => total + Number(cnpj[i]) * weight, 0);
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  return check(12) === Number(cnpj[12]) && check(13) === Number(cnpj[13]);
}

export type DocumentKind = "CPF" | "CNPJ";

/** Tipo do documento pelos dígitos válidos; null se não for CPF nem CNPJ válido. */
export function documentKind(raw: string): DocumentKind | null {
  const digits = onlyDigits(raw);
  if (cpfIsValid(digits)) return "CPF";
  if (cnpjIsValid(digits)) return "CNPJ";
  return null;
}

/** Máscara que troca sozinha: até 11 dígitos é CPF (000.000.000-00), depois CNPJ (00.000.000/0000-00). */
export function formatDocument(raw: string) {
  const d = onlyDigits(raw).slice(0, 14);
  if (d.length <= 11) {
    return d
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
  }
  return d
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

/** Mensagem de erro do documento, ou null quando está tudo certo. Vazio só é erro se for obrigatório. */
export function documentError(raw: string, required = true): string | null {
  const digits = onlyDigits(raw);
  if (!digits) return required ? "Informe seu CPF ou CNPJ." : null;
  if (digits.length !== 11 && digits.length !== 14) return "CPF tem 11 dígitos e CNPJ tem 14.";
  return documentKind(digits) ? null : `${digits.length === 11 ? "CPF" : "CNPJ"} inválido. Confira os números.`;
}

/** (11) 91234-5678 para números nacionais; com DDI, +55 (11) 91234-5678. */
export function formatWhatsapp(raw: string) {
  let d = onlyDigits(raw).slice(0, 15);
  let prefix = "";
  if (d.length > 11 && d.startsWith("55")) {
    prefix = "+55 ";
    d = d.slice(2, 13);
  } else if (d.length > 11) {
    return `+${d}`;
  }
  if (!d) return prefix.trim();
  if (d.length <= 2) return `${prefix}(${d}`;
  const ddd = d.slice(0, 2);
  const rest = d.slice(2);
  const split = rest.length > 8 ? 5 : 4;
  const local = rest.length > split ? `${rest.slice(0, split)}-${rest.slice(split)}` : rest;
  return `${prefix}(${ddd}) ${local}`;
}

/** Mesma regra do back-end: DDD + número (10–11 dígitos) ou formato internacional (12–15). */
export function whatsappError(raw: string): string | null {
  const digits = onlyDigits(raw);
  if (!digits) return null;
  const full = digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;
  return full.length < 12 || full.length > 15 ? "WhatsApp inválido. Informe DDD e número." : null;
}

/** Valor que a API espera: null apaga, string vazia vira null. */
export const whatsappPayload = (raw: string) => (onlyDigits(raw) ? raw.trim() : null);
