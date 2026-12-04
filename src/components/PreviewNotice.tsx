import { DZ, DZ_PREVIEW } from '../config/dz';
import { previewLine } from '../config/dz/preview';

/**
 * The line at the head of every page of a preview build: a build for any
 * config but LSPC's, while the wind limits, the dated facts, the wording
 * and what only LSPC has are still LSPC's in the code. Such a page prints
 * LSPC's waiver tiers and LSPC's facts beside another drop zone's name,
 * and until 2026-12-02 nothing on it said so (three reviews of that day).
 *
 * Nothing at all on LSPC's own build, whose pages this must not change.
 *
 * Above everything on the page, the banner included, and never in a fold:
 * it is what a reader needs before any line below it. The banner's own
 * box and type (`.disclaimer`), with the box's amber edge taken back to
 * the plain border colour: the line is a sentence of fact about the build
 * and not a flag, so no warning colour marks it. Styled inline because
 * the stylesheet is shared with LSPC's build, which must stay as it is.
 *
 * `pageClass` is the class of the page it heads (`app`, or with the
 * section bar `app has-section-bar`), so the line keeps that page's width
 * and stands clear of the bar's rail on a wide screen as the page does.
 * `previewFor` is the drop zone's name, or null where the build is not a
 * preview; a parameter so a test can draw either under any build.
 */
export function PreviewNotice({
  pageClass = 'app',
  previewFor = DZ_PREVIEW ? DZ.site.name : null,
  beta = DZ.page?.beta ?? null,
}: {
  pageClass?: string;
  previewFor?: string | null;
  /** The config's temporary notice (`page.beta`; Eloy's copy, the
   *  maintainer 2026-12-04: "add a \"in beta\" temporary banner"), above
   *  the preview line on every page; null for none. */
  beta?: string | null;
}): JSX.Element | null {
  if (previewFor === null && !beta) return null;
  return (
    // The page's own padding at the foot is left off: the page proper
    // follows at once, with its own.
    <div className={pageClass} style={{ paddingBottom: 0 }} data-dz-preview="">
      {beta && <p className="beta-notice">{beta}</p>}
      {previewFor !== null && (
        <p className="disclaimer" style={{ borderLeftColor: 'var(--border)', marginBottom: 0 }}>
          {previewLine(previewFor)}
        </p>
      )}
    </div>
  );
}

/**
 * The same two notices inside the dashboard's banner (`DashboardDisclaimer`,
 * in full and as its line), in the banner's own type, under the statement
 * (the maintainer, 2026-12-04, choosing the mock-up that folds them in:
 * "both I think"). Two boxes of their own above the heading pushed the flags
 * 180 px down a phone. On the pages behind the dashboard, which have no
 * banner, `PreviewNotice` still heads the page.
 */
export function BuildNotices({
  previewFor = DZ_PREVIEW ? DZ.site.name : null,
  beta = DZ.page?.beta ?? null,
}: {
  previewFor?: string | null;
  beta?: string | null;
}): JSX.Element | null {
  if (previewFor === null && !beta) return null;
  return (
    <div className="build-notices" data-dz-preview="">
      {beta && <p className="build-notice-beta">{beta}</p>}
      {previewFor !== null && <p>{previewLine(previewFor)}</p>}
    </div>
  );
}
