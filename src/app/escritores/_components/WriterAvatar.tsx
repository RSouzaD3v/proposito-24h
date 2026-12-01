import { OptimizedImage } from "@/components/ui/optimized-image";
import { readableOn } from "@/lib/readable-on";
import { cn } from "@/lib/utils";

/** Logo do escritor; sem logo, a inicial sobre a cor da marca. */
export function WriterAvatar({
  name,
  logoUrl,
  color,
  size,
  className,
}: {
  name: string;
  logoUrl: string | null;
  color: string | null;
  size: number;
  className?: string;
}) {
  if (logoUrl) {
    return (
      <OptimizedImage
        src={logoUrl}
        alt=""
        width={size}
        height={size}
        className={cn("shrink-0 rounded-2xl bg-white object-contain p-1 ring-1 ring-black/5", className)}
      />
    );
  }
  const background = color || "#8a6a35";
  return (
    <span
      aria-hidden
      className={cn("reader-serif grid shrink-0 place-items-center rounded-2xl font-semibold", className)}
      style={{ width: size, height: size, backgroundColor: background, color: readableOn(background), fontSize: size * 0.42 }}
    >
      {name.trim().charAt(0).toUpperCase() || "E"}
    </span>
  );
}
