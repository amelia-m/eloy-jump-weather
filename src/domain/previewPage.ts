/**
 * The preview line on a page that is a file of its own (the pages under
 * public/, which the app does not draw): put in at the head of the body
 * of the copied file by the build (vite.config.ts), for a preview build
 * only. Pure: markup in, markup out.
 */

const escapeHtml = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** How the line is told from the page's own text, by a script or a test. */
export const PREVIEW_LINE_ATTR = 'data-dz-preview';

/** The line's look on such a page: the dashboard's own plain panel (its
 *  `--panel-2`, `--text` and `--border`, written out, since these pages
 *  do not load its stylesheet), which is the banner's box without its
 *  amber edge. No colour that marks a flag. The colours are given because
 *  a page's own cannot be relied on: the talk's body text is black on a
 *  dark deck, and the line was there and could not be read. */
const LINE_STYLE = [
  // In the flow of the page, so at the top it covers nothing, and held
  // at the top of the window as the page scrolls: a slide deck on a
  // phone scrolls its first slide to the top, and a line that only sat
  // above it was out of view.
  'position:sticky',
  'top:0',
  'z-index:2147483647',
  'box-sizing:border-box',
  'margin:0',
  'padding:8px 12px',
  'font:inherit',
  'font-size:0.8rem',
  'line-height:1.35',
  'text-align:left',
  'background:#1f2630',
  'color:#e6edf3',
  'border-bottom:1px solid #2a323d',
].join(';');

/**
 * `html` with `line` as the first thing in its body: a sentence of fact,
 * not a flag, so no warning colour marks it (`LINE_STYLE`). A page with
 * no body tag gets it at its very head, since a line that is missing is
 * the failure to avoid. Put in once: a page that already has the line is
 * returned as it is, so building twice into one folder does not stack it.
 */
export function withPreviewLine(html: string, line: string): string {
  if (html.includes(`${PREVIEW_LINE_ATTR}=`)) return html;
  const p = `<p ${PREVIEW_LINE_ATTR}="" style="${LINE_STYLE}">${escapeHtml(line)}</p>`;
  const body = /<body\b[^>]*>/i.exec(html);
  if (body === null) return p + html;
  const at = body.index + body[0].length;
  return html.slice(0, at) + p + html.slice(at);
}
