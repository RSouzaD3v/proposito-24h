import { VERSIONS } from "./bible-books";

/** Créditos exigidos pelas licenças Creative Commons das traduções liberadas. */
export function BibleCredits({ className }: { className?: string }) {
  return (
    <section aria-labelledby="bible-credits-title" className={className}>
      <h2 id="bible-credits-title" className="text-xs font-bold tracking-wide text-[var(--liquid-muted)] uppercase">
        Sobre as traduções
      </h2>
      <ul className="mt-2 grid gap-2 text-xs leading-relaxed text-[var(--liquid-muted)]">
        {VERSIONS.map((version) => (
          <li key={version.code}>
            <span className="font-semibold text-[var(--liquid-ink)]">
              {version.name} ({version.code}).
            </span>{" "}
            {version.credit}{" "}
            {version.license && (
              <>
                Licença{" "}
                <a href={version.license.url} target="_blank" rel="noopener noreferrer license" className="underline underline-offset-2">
                  {version.license.label}
                </a>
                .
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
