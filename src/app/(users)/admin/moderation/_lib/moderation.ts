// Tipos e rótulos da moderação (espelham /v1/admin/moderation/*).

export type WriterStatus = "ACTIVE" | "SUSPENDED" | "BANNED" | "DELETED";
export type ReviewStatus = "PUBLISHED" | "HIDDEN";
export type ComplaintStatus = "OPEN" | "RESOLVED" | "DISMISSED";
export type ComplaintCategory = "CONTENT" | "BEHAVIOR" | "BILLING" | "SPAM" | "OTHER";
export type AttentionFlag = "NO_CONTENT" | "INACTIVE" | "LOW_RATING" | "COMPLAINTS" | "NO_DOCUMENT";
export type BanKind = "EMAIL" | "CPF" | "CNPJ";

export type PersonRef = { id: string; name: string | null; email: string };

export type ModerationWriter = {
  id: string;
  name: string;
  slug: string;
  status: WriterStatus;
  createdAt: string;
  hasDocument: boolean;
  lastPostAt: string | null;
  lastLoginAt: string | null;
  readers: number;
  ratingAvg: number | null;
  reviewCount: number;
  openComplaints: number;
  complaints: number;
  flags: AttentionFlag[];
};

export type ModerationWritersResponse = {
  items: ModerationWriter[];
  summary: { total: number; needsAttention: number; inactive: number; lowReputation: number; withoutDocument: number };
};

export type WriterReviewItem = {
  id: string;
  rating: number;
  comment: string | null;
  status: ReviewStatus;
  createdAt: string;
  user: PersonRef;
};

export type ComplaintItem = {
  id: string;
  category: ComplaintCategory;
  message: string;
  status: ComplaintStatus;
  adminNote: string | null;
  createdAt: string;
  resolvedAt: string | null;
  user: PersonRef;
  writer?: { id: string; name: string; slug: string };
};

export type ModerationWriterDetail = {
  id: string;
  name: string;
  slug: string;
  status: WriterStatus;
  statusReason: string | null;
  statusChangedAt: string | null;
  cpfCnpj: string | null;
  whatsapp: string | null;
  createdAt: string;
  admins: { id: string; name: string | null; email: string; whatsapp: string | null; lastAccess: string | null }[];
  readers: number;
  reputation: {
    ratingAvg: number | null;
    reviewCount: number;
    distribution: { stars: number; count: number }[];
    complaints: Partial<Record<ComplaintStatus, number>>;
  };
  reviews: WriterReviewItem[];
  complaints: ComplaintItem[];
};

export type AdminReview = WriterReviewItem & {
  writer?: { id: string; name: string };
  publication?: { id: string; title: string; writer: { id: string; name: string } };
};

export type AdminReviewsResponse = { writerReviews: AdminReview[]; bookReviews: AdminReview[] };

export type BanEntry = {
  id: string;
  kind: BanKind;
  value: string;
  reason: string | null;
  writerId: string | null;
  userId: string | null;
  writerName?: string | null;
  userName?: string | null;
  createdAt: string;
};

/** Pílulas no mesmo tom das demais tabelas do admin. */
export const WRITER_STATUS: Record<WriterStatus, { label: string; className: string }> = {
  ACTIVE: { label: "Ativo", className: "bg-[#e6efe8] text-[#2f6b45]" },
  SUSPENDED: { label: "Suspenso", className: "bg-[#f5ead6] text-[#8a5a0b]" },
  BANNED: { label: "Banido", className: "bg-[#f6e2dd] text-[#9c3524]" },
  DELETED: { label: "Excluído", className: "bg-[#ece9e3] text-[#6e685e]" },
};

export const FLAG: Record<AttentionFlag, { label: string; hint: string; className: string }> = {
  COMPLAINTS: {
    label: "Muitas reclamações",
    hint: "3 ou mais reclamações em aberto",
    className: "border-[#efc9c0] bg-[#fbefec] text-[#9c3524]",
  },
  LOW_RATING: {
    label: "Nota baixa",
    hint: "Média abaixo de 3 com pelo menos 3 avaliações",
    className: "border-[#efc9c0] bg-[#fbefec] text-[#9c3524]",
  },
  NO_CONTENT: {
    label: "Nunca publicou",
    hint: "Cadastrado há mais de 30 dias e nada publicado",
    className: "border-[#ecd9b4] bg-[#fbf4e6] text-[#8a5a0b]",
  },
  INACTIVE: {
    label: "Inativo",
    hint: "Sem publicar há 30 dias ou mais",
    className: "border-[#ecd9b4] bg-[#fbf4e6] text-[#8a5a0b]",
  },
  NO_DOCUMENT: {
    label: "Sem documento",
    hint: "Ainda não informou CPF ou CNPJ",
    className: "border-[var(--admin-line)] bg-[var(--admin-sunken)] text-[#4a463f]",
  },
};

export const COMPLAINT_CATEGORY: Record<ComplaintCategory, string> = {
  CONTENT: "Conteúdo inadequado",
  BEHAVIOR: "Comportamento",
  BILLING: "Cobrança",
  SPAM: "Spam",
  OTHER: "Outro",
};

export const COMPLAINT_STATUS: Record<ComplaintStatus, { label: string; className: string }> = {
  OPEN: { label: "Aberta", className: "bg-[#f5ead6] text-[#8a5a0b]" },
  RESOLVED: { label: "Resolvida", className: "bg-[#e6efe8] text-[#2f6b45]" },
  DISMISSED: { label: "Descartada", className: "bg-[#ece9e3] text-[#6e685e]" },
};

export const REVIEW_STATUS: Record<ReviewStatus, { label: string; className: string }> = {
  PUBLISHED: { label: "Publicada", className: "bg-[#e6efe8] text-[#2f6b45]" },
  HIDDEN: { label: "Oculta", className: "bg-[#ece9e3] text-[#6e685e]" },
};

export const BAN_KIND: Record<BanKind, string> = { EMAIL: "E-mail", CPF: "CPF", CNPJ: "CNPJ" };

const digits = (value: string) => value.replace(/\D/g, "");

/** CPF/CNPJ completo com a máscara usual (o admin vê o número inteiro). */
export function formatDocument(value: string | null | undefined) {
  if (!value) return null;
  const d = digits(value);
  if (d.length === 11) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  if (d.length === 14) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
  return value;
}

export const documentKind = (value: string | null | undefined) => {
  const length = value ? digits(value).length : 0;
  return length === 11 ? "CPF" : length === 14 ? "CNPJ" : null;
};

/** WhatsApp guardado só com dígitos e DDI; mostra +55 (11) 98765-4321. */
export function formatWhatsapp(value: string | null | undefined) {
  if (!value) return null;
  const d = digits(value);
  if (d.startsWith("55") && (d.length === 12 || d.length === 13)) {
    const local = d.slice(4);
    const split = local.length - 4;
    return `+55 (${d.slice(2, 4)}) ${local.slice(0, split)}-${local.slice(split)}`;
  }
  return `+${d}`;
}

export const whatsappLink = (value: string) => `https://wa.me/${digits(value)}`;

/** Peso usado para pôr no topo quem mais precisa de atenção. */
export function attentionScore(writer: Pick<ModerationWriter, "flags" | "openComplaints">) {
  const weights: Record<AttentionFlag, number> = { COMPLAINTS: 40, LOW_RATING: 30, NO_CONTENT: 20, INACTIVE: 15, NO_DOCUMENT: 5 };
  return writer.flags.reduce((sum, flag) => sum + weights[flag], 0) + Math.min(writer.openComplaints, 10);
}
