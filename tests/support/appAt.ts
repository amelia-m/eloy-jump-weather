import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { vi } from 'vitest';

/**
 * The app's markup at an address, for the tests that build it for a config
 * other than LSPC's (tests/dzValuesBlank.test.ts, tests/dzValuesSdaz.test.ts).
 * Each of those files replaces src/config/dz with its own config before
 * anything is imported, so `App` is imported here only when asked for:
 * imported at the top of this file it would be built before the
 * replacement and would be LSPC's.
 *
 * A static render runs no effect, so nothing is fetched and every card is
 * in the state it has before its data arrives.
 */
export async function appAt(hash: string, pathname = '/'): Promise<string> {
  const { default: App } = await import('../../src/App');
  vi.stubGlobal('window', { location: { hash, pathname } });
  // React warns, once per run, that the card grid's layout effect does
  // nothing in a static render. True, and not these tests' business; any
  // other error still prints.
  const printed = console.error;
  const quiet = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    if (!String(args[0]).startsWith('Warning: useLayoutEffect does nothing on the server')) printed(...args);
  });
  try {
    return renderToStaticMarkup(createElement(App));
  } finally {
    quiet.mockRestore();
    vi.unstubAllGlobals();
  }
}

/** Every address the app answers: the three tabs, each page behind the
 *  dashboard, and the trial layout's seven pages. */
export const ADDRESSES: readonly { name: string; hash: string; pathname: string }[] = [
  { name: 'Jumpers', hash: '', pathname: '/' },
  { name: 'Pilots', hash: '#pilots', pathname: '/' },
  { name: 'Canopy', hash: '#canopy', pathname: '/' },
  { name: 'About', hash: '#about', pathname: '/' },
  { name: 'Citations', hash: '#citations', pathname: '/' },
  { name: 'Share', hash: '#share', pathname: '/' },
  { name: 'Parity', hash: '#parity', pathname: '/' },
  { name: 'Wind errors', hash: '#wind-errors', pathname: '/' },
  { name: 'Winds method', hash: '#winds-method', pathname: '/' },
  { name: 'Trial Now', hash: '', pathname: '/beta/' },
  { name: 'Trial Aloft', hash: '#aloft', pathname: '/beta/' },
  { name: 'Trial Sky', hash: '#sky', pathname: '/beta/' },
  { name: 'Trial Outlook', hash: '#outlook', pathname: '/beta/' },
  { name: 'Trial More', hash: '#more', pathname: '/beta/' },
  { name: 'Trial Pilots', hash: '#pilots', pathname: '/beta/' },
  { name: 'Trial Canopy', hash: '#canopy', pathname: '/beta/' },
];

/** A card's markup out of a page's: from its title to the end of its
 *  section, so an assertion about one card cannot be met by another. */
export function cardOf(html: string, title: string): string {
  const at = html.indexOf(`>${title}</h2>`);
  if (at === -1) return '';
  const start = html.lastIndexOf('<section', at);
  const end = html.indexOf('</section>', at);
  return html.slice(start, end === -1 ? undefined : end);
}

/** Markup as text: tags out, the entities these pages use put back. */
export function textOf(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}
