'use client';
import { useState, createContext, useEffect, useContext, useCallback } from "react";

import { readableOn } from "@/lib/readable-on";
import {
    accentVars,
    COLOR_THEME_KEY,
    DEFAULT_COLOR_THEME,
    findColorTheme,
    isThemeMode,
    MODE_KEY,
    type ThemeMode,
} from "@/lib/reader-themes";

type WriterTheme = {
    logoUrl:        string;
    colorPrimary:   string;
    colorSecondary: string;
};

interface ThemeWriterContextProps {
    /** Marca do escritor (logo). As cores da área do leitor vêm do tema escolhido pelo leitor. */
    theme: WriterTheme;
    setTheme: React.Dispatch<React.SetStateAction<WriterTheme>>;
    /** Modo efetivo na tela agora. */
    mode: "light" | "dark";
    setMode: (mode: "light" | "dark") => void;
    /** Alterna claro/escuro (botão rápido do topo). */
    changeMode: () => void;
    /** Escolha do leitor: automático (segue o aparelho), claro ou escuro. */
    preference: ThemeMode;
    setPreference: (mode: ThemeMode) => void;
    /** Tema de cor escolhido pelo leitor (mesmos ids do app). */
    colorTheme: string;
    setColorTheme: (id: string) => void;
}

const EMPTY_THEME: WriterTheme = { logoUrl: "", colorPrimary: "", colorSecondary: "" };

export const ThemeWriterContext = createContext<ThemeWriterContextProps>({
    theme: EMPTY_THEME,
    setTheme: () => {},
    mode: "light",
    setMode: () => {},
    changeMode: () => null,
    preference: "system",
    setPreference: () => {},
    colorTheme: DEFAULT_COLOR_THEME,
    setColorTheme: () => {},
});

const systemDark = () => typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;

/** Grava na conta (o app lê a mesma preferência); falha de rede não desfaz a escolha local. */
function savePreference(body: { colorTheme?: string; mode?: ThemeMode }) {
    void fetch("/api/v1/reader/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    }).catch(() => undefined);
}

/** `preview` usa as cores informadas e o modo da URL, sem ler nem gravar as preferências do leitor. */
export const ThemeWriterProvider = ({ children, preview }: { children: React.ReactNode; preview?: WriterTheme }) => {
    const [theme, setTheme] = useState<WriterTheme>(EMPTY_THEME);
    const [preference, setPreferenceState] = useState<ThemeMode>("system");
    const [mode, setModeState] = useState<"light" | "dark">("light");
    const [colorTheme, setColorThemeState] = useState(DEFAULT_COLOR_THEME);

    useEffect(() => {
        if (preview) {
            setTheme(preview);
            setModeState(new URLSearchParams(window.location.search).get("mode") === "dark" ? "dark" : "light");
            return;
        }

        // 1) O que está salvo no aparelho, para a tela já abrir certa.
        const storedMode = localStorage.getItem(MODE_KEY);
        const initialPreference: ThemeMode = isThemeMode(storedMode) ? storedMode : "system";
        setPreferenceState(initialPreference);
        setModeState(initialPreference === "system" ? (systemDark() ? "dark" : "light") : initialPreference);
        setColorThemeState(findColorTheme(localStorage.getItem(COLOR_THEME_KEY)).id);

        // 2) A preferência da conta (escolhida no app ou em outro navegador) prevalece.
        fetch("/api/v1/reader/preferences")
            .then((response) => (response.ok ? response.json() : null))
            .then((saved: { colorTheme?: string; mode?: string } | null) => {
                if (saved?.colorTheme) {
                    const id = findColorTheme(saved.colorTheme).id;
                    localStorage.setItem(COLOR_THEME_KEY, id);
                    setColorThemeState(id);
                }
                if (isThemeMode(saved?.mode)) {
                    localStorage.setItem(MODE_KEY, saved.mode);
                    setPreferenceState(saved.mode);
                    setModeState(saved.mode === "system" ? (systemDark() ? "dark" : "light") : saved.mode);
                }
            })
            .catch(() => undefined);

        // Logo do escritor (as cores dele não são mais usadas na área do leitor).
        fetch("/api/v1/reader/theme")
            .then((response) => (response.ok ? response.json() : null))
            .then((data: { theme?: WriterTheme | null } | null) => data?.theme && setTheme(data.theme))
            .catch(() => undefined);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- as preferências valem desde a montagem.
    }, []);

    // No modo automático, acompanha a troca de claro/escuro do aparelho.
    useEffect(() => {
        if (preview || preference !== "system") return;
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const follow = () => setModeState(media.matches ? "dark" : "light");
        media.addEventListener("change", follow);
        return () => media.removeEventListener("change", follow);
    }, [preference, preview]);

    // Modais são renderizados no body, fora do wrapper do tema.
    useEffect(() => {
        document.body.classList.add("reader-app");
        return () => document.body.classList.remove("reader-app");
    }, []);

    useEffect(() => {
        document.documentElement.classList.toggle("dark", mode === "dark");
    }, [mode]);

    // O tema escuro vale só na área do leitor.
    useEffect(() => () => document.documentElement.classList.remove("dark"), []);

    // Cor de destaque: a do tema do leitor (na prévia do escritor, a cor informada).
    useEffect(() => {
        const root = document.documentElement.style;
        if (preview?.colorPrimary) {
            root.setProperty("--reader-writer-accent", preview.colorPrimary);
            root.setProperty("--reader-writer-on-accent", readableOn(preview.colorPrimary));
        } else {
            const vars = accentVars(colorTheme, mode === "dark");
            root.setProperty("--reader-writer-accent", vars.accent);
            root.setProperty("--reader-writer-on-accent", vars.onAccent);
        }
        return () => {
            root.removeProperty("--reader-writer-accent");
            root.removeProperty("--reader-writer-on-accent");
        };
    }, [colorTheme, mode, preview?.colorPrimary]);

    const applyMode = useCallback((next: "light" | "dark") => {
        const apply = () => {
            document.documentElement.classList.toggle("dark", next === "dark");
            setModeState(next);
        };
        // Navegadores sem View Transitions trocam o tema sem a animação.
        if (document.startViewTransition) document.startViewTransition(apply);
        else apply();
    }, []);

    const setPreference = useCallback((next: ThemeMode) => {
        localStorage.setItem(MODE_KEY, next);
        setPreferenceState(next);
        applyMode(next === "system" ? (systemDark() ? "dark" : "light") : next);
        savePreference({ mode: next });
    }, [applyMode]);

    const setMode = useCallback((next: "light" | "dark") => setPreference(next), [setPreference]);
    const changeMode = () => setPreference(mode === "dark" ? "light" : "dark");

    const setColorTheme = useCallback((id: string) => {
        const valid = findColorTheme(id).id;
        localStorage.setItem(COLOR_THEME_KEY, valid);
        setColorThemeState(valid);
        savePreference({ colorTheme: valid });
    }, []);

    return (
        <ThemeWriterContext.Provider
            value={{ theme, setTheme, mode, setMode, changeMode, preference, setPreference, colorTheme, setColorTheme }}
        >
            {children}
        </ThemeWriterContext.Provider>
    );
};

export const useThemeWriter = () => useContext(ThemeWriterContext);
