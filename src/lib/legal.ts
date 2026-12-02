/**
 * Dados do controlador usados na Política de Privacidade e nos Termos de Uso.
 * CNPJ, endereço e foro são opcionais: sem eles, o texto omite a informação (nada de marcador na página).
 */
const optional = (value: string | undefined) => value?.trim() || null;

export const LEGAL = {
  appName: "DevotionalApp",
  /** Responsável (controlador) pelo app. */
  company: process.env.NEXT_PUBLIC_LEGAL_COMPANY ?? "Bruno Cesar Pena Braga",
  /** CNPJ, quando houver empresa aberta. */
  document: optional(process.env.NEXT_PUBLIC_LEGAL_DOCUMENT),
  /** Endereço (cidade/UF bastam). */
  address: optional(process.env.NEXT_PUBLIC_LEGAL_ADDRESS),
  /** Contato de privacidade e do encarregado de dados (LGPD art. 41). */
  email: process.env.NEXT_PUBLIC_LEGAL_EMAIL ?? "brunobraga2@gmail.com",
  /** Suporte geral do app (dúvidas, problemas, pagamentos). */
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "suporte@devotionalapp.com.br",
  /** Encarregado pelo tratamento de dados. */
  dpo: process.env.NEXT_PUBLIC_LEGAL_DPO ?? "Bruno Cesar Pena Braga",
  /** Comarca do foro; sem ela, vale o domicílio do consumidor. */
  forum: optional(process.env.NEXT_PUBLIC_LEGAL_FORUM),
  /** Data da versão vigente dos documentos (mudar quando o texto mudar). */
  updatedAt: "2 de dezembro de 2026",
} as const;

/** "Fulano, CNPJ x, com endereço em y" só com o que estiver preenchido. */
export function controllerLine() {
  return [LEGAL.company, LEGAL.document && `inscrito no CNPJ ${LEGAL.document}`, LEGAL.address && `com endereço em ${LEGAL.address}`]
    .filter(Boolean)
    .join(", ");
}
