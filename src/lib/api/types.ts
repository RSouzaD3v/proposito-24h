export interface ReaderProfile {
  id: string;
  name: string | null;
  email: string;
  role: "ADMIN" | "WRITER_ADMIN" | "CLIENT";
  createdAt: string;
  freePlan: boolean;
  writerId: string | null;
  writer: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
    titleApp: string | null;
    titleHeader: string | null;
  } | null;
}

export interface HomeCard {
  id: string;
  title?: string;
  nameAuthor?: string;
  reference?: string;
  audioUrl?: string | null;
  imageUrl?: string | null;
  locked: boolean;
  completed: boolean;
}

/** Faixa do devocional em "HH:mm" (horário de Brasília); ambos null = vale o dia inteiro. */
export interface DevotionalWindowLabels {
  startTime: string | null;
  endTime: string | null;
}

export type HomeDevotionalCard = HomeCard & DevotionalWindowLabels;

export interface NextDevotional {
  id: string;
  title: string;
  startTime: string | null;
  endTime: string | null;
}

export interface DevotionalSlot {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  status: "past" | "current" | "upcoming";
  /** O leitor já concluiu este devocional. */
  completed?: boolean;
}

export interface ReaderHome {
  day: string;
  writer: ReaderProfile["writer"];
  colors: {
    primary: string;
    secondary: string;
    background: string;
    buttonBg: string;
    buttonText: string;
    text: string;
    independenteColor1: string;
    independenteColor2: string;
  };
  /** Devocional da faixa de agora (hoje) ou o último do dia (dias passados). */
  devotional: HomeDevotionalCard | null;
  /** Agenda do dia; vazia quando o escritor não usa horários nesse dia. */
  devotionalSchedule: DevotionalSlot[];
  /** Próxima faixa de hoje (para "Próximo às 18:00"), ou null. */
  nextDevotional: NextDevotional | null;
  /** Versículo, frase e oração também podem ter faixa de horário (mesmas regras do devocional). */
  prayer: HomeDevotionalCard | null;
  quote: HomeDevotionalCard | null;
  verse: HomeDevotionalCard | null;
  /** Agenda e próxima faixa de cada tipo (APIs antigas não mandam). */
  schedules?: Partial<Record<HomeContentKind, DevotionalSlot[]>>;
  nextItems?: Partial<Record<HomeContentKind, NextDevotional | null>>;
}

export type HomeContentKind = "devotional" | "prayer" | "quote" | "verse";

export interface LibraryBook {
  id: string;
  title: string;
  coverUrl: string | null;
  visibility: string;
  category: string | null;
  slug: string;
}

export interface LastRead {
  publicationId: string;
  currentChapter: number;
  lastReadAt: string;
}

export interface SectionProgress {
  pct: number;
  finished: boolean;
  finishedByMarkers: boolean;
}

export interface BibleProgress {
  overall: number;
  oldTestament: number;
  newTestament: number;
  sections: Record<string, SectionProgress>;
}
