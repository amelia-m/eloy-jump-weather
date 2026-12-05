import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DashboardDisclaimer, DisclaimerFull, DisclaimerLine } from '../src/components/DashboardDisclaimer';
import { DISCLAIMER_ACK_LABEL, DISCLAIMER_WORDING } from '../src/domain/disclaimerSeen';
import { METAR_STATION_OFFSET, SITE } from '../src/config/site';
import { withoutGlossaryLinks } from './support/glossaryLinks';
import { itLspc } from './support/lspc';

/* The banner keeps in view what every reader needs before acting, and closes
 * the provenance behind it. renderToStaticMarkup runs no CSS, so "in view"
 * here means outside the <details>, and "closed" means no open attribute. */
describe('the dashboard banner', () => {
  const html = renderToStaticMarkup(createElement(DashboardDisclaimer));
  const [shown, more] = html.split('<details');

  itLspc('keeps who has not endorsed it, that no instructor signed off its rules, that it decides nothing, and who decides outside the closed section', () => {
    expect(shown).toContain('Not endorsed by USPA, LSPC, or by any instructor or S&amp;TA');
    // Not "licensed professional" (the maintainer, 2026-11-30): a licensed
    // skydiver is not who the note means.
    expect(html).not.toMatch(/licensed professional/i);
    expect(shown).toContain('it does not decide whether it is safe to jump');
    // A reading is not a sign-off, and CLAUDE.md says the difference is not a
    // detail to smooth over: it stays in view, in the shorter note of
    // 2026-12-05 as one clause.
    expect(shown).toContain('no instructor has signed off its cited rules');
    expect(shown).toContain('href="#citations"');
    expect(withoutGlossaryLinks(shown)).toContain('Confirm with the drop zone’s staff, the S&amp;TA and the pilot in command');
  });

  itLspc('moves the reading dates and the photo of the sign into a section closed by default', () => {
    expect(more).toBeDefined();
    expect(more).not.toMatch(/^[^>]*\bopen\b/);
    for (const detail of ['2026-09-22 and 2026-09-23', 'undated photo of the posted sign']) {
      expect(more).toContain(detail);
      expect(shown).not.toContain(detail);
    }
  });

  it('keeps where the observations are taken in view, not in the closed section (the maintainer, 2026-11-24)', () => {
    const station = `Observations are from ${SITE.metarStation.id}, about ${Math.round(METAR_STATION_OFFSET.distanceMi)} mi ${METAR_STATION_OFFSET.compass}, not at the drop zone`;
    expect(shown).toContain(station);
    expect(more).not.toContain('Observations are from');
  });
});

/* The maintainer, 2026-11-30: in full until the reader taps the button, then
 * one line. Which of the two shows is src/domain/disclaimerSeen.ts (its own
 * tests); these are the two forms. */
describe('the banner in full and as one line', () => {
  const station = `Observations are from ${SITE.metarStation.id}, about ${Math.round(METAR_STATION_OFFSET.distanceMi)} mi ${METAR_STATION_OFFSET.compass}, not at the drop zone`;
  const noop = (): void => {};
  const line = renderToStaticMarkup(createElement(DisclaimerLine, { onReadFull: noop }));

  it('shows a reader with nothing stored the note in full, with the button that shortens it', () => {
    // Node has no localStorage, which is the browser that refuses storage.
    const first = renderToStaticMarkup(createElement(DashboardDisclaimer));
    expect(first).toContain('no instructor has signed off its cited rules');
    expect(first).toContain('<details class="disclaimer-more">');
    expect(DISCLAIMER_ACK_LABEL).toBe('Got it, hide notice for 90 days');
    expect(first).toContain(`<button type="button" class="disclaimer-button">${DISCLAIMER_ACK_LABEL}</button>`);
    // As a pop-up over the page (the maintainer, 2026-12-05).
    expect(first).toMatch(/^<div class="disclaimer-modal" role="dialog" aria-modal="true"/);
    expect(first).not.toContain('Read in full');
  });

  itLspc('keeps on the one line who has not endorsed it, that it does not decide, and where the observations are taken', () => {
    expect(line).toContain('Not endorsed by USPA, LSPC, or by any instructor or S&amp;TA.');
    expect(line).toContain('It does not decide whether it is safe to jump.');
    expect(line).toContain(station);
  });

  it('puts nothing of the one line in a fold, and offers the full note from it', () => {
    expect(line).not.toContain('<details');
    expect(line).toMatch(/<button type="button" class="disclaimer-link">Read in full<\/button>/);
    expect(line).not.toContain('Acknowledge');
  });

  it('draws the full note with no button where there is nothing to tap for', () => {
    expect(renderToStaticMarkup(createElement(DisclaimerFull))).not.toContain('<button');
  });

  itLspc('holds the words in view to the date a tap is recorded against: reword them and the date has to move', async () => {
    // Node's own module, reached as tests/profileSelector.test.ts reaches
    // the file system: the app's TypeScript settings carry no Node types.
    const { createHash } = (await import(/* @vite-ignore */ 'node:' + 'crypto')) as {
      createHash: (algorithm: string) => { update: (text: string) => { digest: (encoding: string) => string } };
    };
    // A tap on the button is a tap on these words. When they change, move
    // DISCLAIMER_WORDING to the day of the change (every reader then sees
    // the note in full again) and put the new fingerprint here beside it.
    const [inView] = renderToStaticMarkup(createElement(DisclaimerFull)).split('<details');
    const words = inView!.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const sha = createHash('sha256').update(words).digest('hex');
    expect({ wording: DISCLAIMER_WORDING, sha }).toEqual({
      wording: '2026-12-05',
      sha: '3a4be0ef8fd6010f56a5b43c547b4f893741f4fed5df335f22bcbcf3988330e9',
    });
  });
});
