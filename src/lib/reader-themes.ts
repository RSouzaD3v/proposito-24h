/**
 * Temas de cor da área do leitor — os mesmos do app (devotionalapp-mobile/src/theme/theme.tsx),
 * com os mesmos ids: a escolha fica salva na conta (`/reader/preferences`) e vale no app e no site.
 *
 * No site uma só variável faz o papel de destaque (fundo de botão e texto de link), então usamos
 * o tom `accentText` de cada modo, que tem contraste ≥ 4,5 sobre o fundo creme e o escuro.
 */
export type ThemeMode = "system" | "light" | "dark";

type Tint = { accent: string; accentText: string; accentSoft: string; onAccent: string };

export interface ReaderColorTheme {
  id: string;
  name: string;
  description: string;
  light: Tint;
  dark: Tint;
}

export const READER_COLOR_THEMES: ReaderColorTheme[] = [
  {
    id: "turquesa",
    name: "Turquesa",
    description: "A cor do DevotionalApp",
    light: { accent: "#29c2c2", accentText: "#0d7678", accentSoft: "#dcf4f3", onAccent: "#ffffff" },
    dark: { accent: "#29c2c2", accentText: "#4fd4d4", accentSoft: "#0f3536", onAccent: "#062424" },
  },
  {
    id: "oceano",
    name: "Oceano",
    description: "Azul sereno e profundo",
    light: { accent: "#3a78e0", accentText: "#2459b8", accentSoft: "#e2ebfb", onAccent: "#ffffff" },
    dark: { accent: "#5b93f0", accentText: "#8db4f7", accentSoft: "#16233b", onAccent: "#0a1222" },
  },
  {
    id: "salvia",
    name: "Sálvia",
    description: "Verde calmo como um jardim",
    light: { accent: "#6f9a63", accentText: "#4b6f41", accentSoft: "#e5eedf", onAccent: "#ffffff" },
    dark: { accent: "#8fbf82", accentText: "#a9d39d", accentSoft: "#1c2a18", onAccent: "#0d160b" },
  },
  {
    id: "terracota",
    name: "Terracota",
    description: "Quente como o pôr do sol",
    light: { accent: "#d9693a", accentText: "#a94a22", accentSoft: "#fbe5da", onAccent: "#ffffff" },
    dark: { accent: "#ec8a5e", accentText: "#f3a985", accentSoft: "#3a2117", onAccent: "#1c0e07" },
  },
  {
    id: "lavanda",
    name: "Lavanda",
    description: "Lilás suave e acolhedor",
    light: { accent: "#8a6fd8", accentText: "#6447b5", accentSoft: "#ece6fa", onAccent: "#ffffff" },
    dark: { accent: "#a68ff0", accentText: "#c1b1f6", accentSoft: "#241d3d", onAccent: "#120c24" },
  },
  {
    id: "rose",
    name: "Rosé",
    description: "Rosa antigo e delicado",
    light: { accent: "#cf5f88", accentText: "#a3416a", accentSoft: "#f9e2ea", onAccent: "#ffffff" },
    dark: { accent: "#e9849f", accentText: "#f2a8bc", accentSoft: "#3a1b26", onAccent: "#1f0a11" },
  },
  {
    id: "dourado",
    name: "Dourado",
    description: "Pergaminho clássico",
    light: { accent: "#c4923a", accentText: "#8a6420", accentSoft: "#f6ecd8", onAccent: "#ffffff" },
    dark: { accent: "#dcb36a", accentText: "#e8c98f", accentSoft: "#33281a", onAccent: "#1a1206" },
  },
];

export const DEFAULT_COLOR_THEME = "turquesa";
export const COLOR_THEME_KEY = "readerColorTheme";
export const MODE_KEY = "themeMode";

export const findColorTheme = (id: string | null | undefined) =>
  READER_COLOR_THEMES.find((theme) => theme.id === id) ?? READER_COLOR_THEMES[0];

export const isThemeMode = (value: unknown): value is ThemeMode => value === "system" || value === "light" || value === "dark";

/** Cores que o CSS da área do leitor lê (`--reader-writer-accent` e `--reader-writer-on-accent`). */
export function accentVars(themeId: string | null | undefined, dark: boolean) {
  const tint = dark ? findColorTheme(themeId).dark : findColorTheme(themeId).light;
  return { accent: tint.accentText, onAccent: dark ? tint.onAccent : "#ffffff", soft: tint.accentSoft };
}

/**
 * Script que roda antes da primeira pintura: aplica modo e cor salvos no aparelho, sem piscar.
 * Mantido sem dependências; recebe a tabela de cores já serializada.
 */
export function themeBootScript() {
  const table = Object.fromEntries(
    READER_COLOR_THEMES.map((theme) => [theme.id, [theme.light.accentText, theme.dark.accentText, theme.dark.onAccent]]),
  );
  return `try{var m=localStorage.getItem("${MODE_KEY}")||"system";var d=m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark");var t=${JSON.stringify(table)};var c=t[localStorage.getItem("${COLOR_THEME_KEY}")]||t["${DEFAULT_COLOR_THEME}"];var s=document.documentElement.style;s.setProperty("--reader-writer-accent",d?c[1]:c[0]);s.setProperty("--reader-writer-on-accent",d?c[2]:"#ffffff")}catch(e){}`;
}
