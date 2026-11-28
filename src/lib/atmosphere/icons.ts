import {
  Bell,
  Bird,
  CloudLightning,
  CloudRain,
  Cross,
  Droplets,
  Flame,
  Guitar,
  Heart,
  Leaf,
  Moon,
  Music,
  Music2,
  Music4,
  Piano,
  Sun,
  Trees,
  Waves,
  Wind,
  type LucideIcon,
} from "lucide-react";

/**
 * Ícones dos sons enviados pelo admin. As chaves são as mesmas da API (ATMOSPHERE_ICONS)
 * e do app (features/atmosphere/catalog.ts).
 */
export const ATMOSPHERE_ICONS: { key: string; label: string; icon: LucideIcon }[] = [
  { key: "music", label: "Nota musical", icon: Music },
  { key: "piano", label: "Piano", icon: Piano },
  { key: "guitar", label: "Violão", icon: Guitar },
  { key: "harp", label: "Harpa", icon: Music4 },
  { key: "violin", label: "Cordas", icon: Music2 },
  { key: "cross", label: "Cruz", icon: Cross },
  { key: "bell", label: "Sino", icon: Bell },
  { key: "heart", label: "Coração", icon: Heart },
  { key: "rain", label: "Chuva", icon: CloudRain },
  { key: "thunder", label: "Trovoada", icon: CloudLightning },
  { key: "water", label: "Água", icon: Droplets },
  { key: "waves", label: "Ondas", icon: Waves },
  { key: "bird", label: "Pássaro", icon: Bird },
  { key: "wind", label: "Vento", icon: Wind },
  { key: "fire", label: "Fogueira", icon: Flame },
  { key: "leaf", label: "Folha", icon: Leaf },
  { key: "forest", label: "Floresta", icon: Trees },
  { key: "night", label: "Noite", icon: Moon },
  { key: "sun", label: "Sol", icon: Sun },
];

const BY_KEY = new Map(ATMOSPHERE_ICONS.map((item) => [item.key, item.icon]));

export function atmosphereIcon(key: string | null | undefined): LucideIcon {
  return (key && BY_KEY.get(key)) || Music;
}
