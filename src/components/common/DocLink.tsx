import type { ReactNode } from 'react';

/**
 * Words that link to a write-up where there is an address for it, and are
 * plain words where there is none (`repoDoc`, src/config/site.ts: a build
 * whose config names no repository, or whose repository does not hold the
 * document). Until 2026-12-02 such words were drawn as an anchor with no
 * address: in the link colour, with nowhere to lead, and on a phone with
 * no cursor to show that they were dead (the review of that day).
 */
export function DocLink({ href, children }: { href: string | undefined; children: ReactNode }): JSX.Element {
  if (href === undefined || href === '') return <>{children}</>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
