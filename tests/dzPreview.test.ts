import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PreviewNotice } from '../src/components/PreviewNotice';
import { previewLine, UNMOVED_DESCRIBES } from '../src/config/dz/preview';
import { PREVIEW_LINE_ATTR, withPreviewLine } from '../src/domain/previewPage';
import { DZ, DZ_PREVIEW } from '../src/config/dz';

/* The line a preview build carries at the head of every page
 * (src/config/dz/preview.ts): what it says, how the app draws it, and how
 * the build puts it on the pages that are files of their own. That every
 * page of the app carries it, above everything, is held on the rendered
 * pages of three other configs (tests/dzValuesFourth.test.ts and its two
 * neighbours); that LSPC's pages carry nothing is held here. */

describe('the preview line', () => {
  it('is one sentence that names the drop zone and says parts of the page still describe LSPC', () => {
    const line = previewLine('Skydive Arizona');
    expect(line).toBe(
      'This is a preview of the page for jumping at Skydive Arizona: its wind limits, dated facts and wording have not all been entered yet, so parts of this page still describe another drop zone, the Lincoln Sport Parachute Club (LSPC).',
    );
    expect(line.match(/\./g)).toHaveLength(1);
    expect(line).toContain(UNMOVED_DESCRIBES);
  });

  it('is a statement of fact: no word of advice, verdict or warning', () => {
    expect(previewLine('X')).not.toMatch(/\b(do not|don’t|should|must|safe|unsafe|warning|caution|danger|never)\b/i);
  });
});

describe('PreviewNotice', () => {
  it('draws nothing where the build is not a preview', () => {
    expect(renderToStaticMarkup(createElement(PreviewNotice, { previewFor: null, beta: null }))).toBe('');
  });

  it('draws nothing by default on LSPC’s build, and the line by default on any other', () => {
    const html = renderToStaticMarkup(createElement(PreviewNotice));
    if (DZ_PREVIEW) expect(html).toContain(previewLine(DZ.site.name));
    else expect(html).toBe('');
  });

  it('draws the line in the banner’s own box and type, with no warning colour, and outside any fold', () => {
    const html = renderToStaticMarkup(createElement(PreviewNotice, { previewFor: 'Elsewhere Skydiving', beta: null }));
    expect(html).toBe(
      `<div class="app" style="padding-bottom:0" data-dz-preview=""><p class="disclaimer" style="border-left-color:var(--border);margin-bottom:0">${previewLine('Elsewhere Skydiving')}</p></div>`,
    );
    expect(html).not.toMatch(/--(caution|watch|stale|error)/);
    expect(html).not.toContain('<details');
  });

  it('takes the class of the page it heads, to keep that page’s width and its clearance of the section bar', () => {
    const html = renderToStaticMarkup(createElement(PreviewNotice, { previewFor: 'Elsewhere Skydiving', pageClass: 'app has-section-bar' }));
    expect(html.startsWith('<div class="app has-section-bar" style="padding-bottom:0"')).toBe(true);
  });

  it('prints a name with markup in it as text', () => {
    const html = renderToStaticMarkup(createElement(PreviewNotice, { previewFor: 'Tom & Jerry’s <b>DZ</b>' }));
    expect(html).toContain('Tom &amp; Jerry’s &lt;b&gt;DZ&lt;/b&gt;');
    expect(html).not.toContain('<b>');
  });
});

describe('the line on a page that is a file of its own', () => {
  const page = '<!doctype html>\n<html lang="en">\n<head><title>t</title></head>\n<body class="x">\n<main>the page</main>\n</body>\n</html>';
  const line = previewLine('Elsewhere Skydiving');

  it('is the first thing in the body, held at the top of the window, in the dashboard’s plain panel colours and none that marks a flag', () => {
    const out = withPreviewLine(page, line);
    const at = out.indexOf('<body class="x">') + '<body class="x">'.length;
    expect(out.slice(at)).toMatch(new RegExp(`^<p ${PREVIEW_LINE_ATTR}="" style="[^"]*">`));
    expect(out).toContain(`>${line}</p>\n<main>the page</main>`);
    const style = /<p data-dz-preview="" style="([^"]*)"/.exec(out)?.[1] ?? '';
    // In the flow and held at the top as the page scrolls: a deck on a
    // phone scrolled a line that only sat above its first slide out of view.
    expect(style).toContain('position:sticky;top:0');
    // Its own colours, since a page's cannot be relied on (the talk's body
    // text is black on a dark deck): the dashboard's panel, text and
    // border, and none of its flag colours.
    expect(style).toContain('background:#1f2630;color:#e6edf3;border-bottom:1px solid #2a323d');
    expect(style).not.toMatch(/#ff5d5d|#ffb454|#c879ff|#3fb950|red|orange|yellow/i);
    // The rest of the page is as it was.
    expect(out.replace(/<p data-dz-preview=""[^>]*>[^<]*<\/p>/, '')).toBe(page);
  });

  it('is put in once: a second build into the same folder does not stack it', () => {
    const once = withPreviewLine(page, line);
    expect(withPreviewLine(once, line)).toBe(once);
  });

  it('is written as text, whatever the drop zone is called', () => {
    const out = withPreviewLine(page, previewLine('A <i>&</i> "B"'));
    expect(out).toContain('A &lt;i&gt;&amp;&lt;/i&gt; &quot;B&quot;');
    expect(out).not.toContain('<i>');
  });

  it('heads a page that has no body tag, since a page without the line is the failure to avoid', () => {
    expect(withPreviewLine('<h1>bare</h1>', line).startsWith('<p data-dz-preview=""')).toBe(true);
  });

  it('takes the first body tag, in either letter case, and not the word in the page’s text', () => {
    const out = withPreviewLine('<BODY><pre>&lt;body&gt; is a tag</pre></BODY>', line);
    expect(out.startsWith('<BODY><p data-dz-preview=""')).toBe(true);
    expect(out.match(/data-dz-preview/g)).toHaveLength(1);
  });
});
