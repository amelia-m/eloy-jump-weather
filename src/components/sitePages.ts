import { REPO_IS_GITHUB, REPO_URL, RESEARCH_PAGES, SITE_URL } from '../config/site';

/** The ceiling-error charts' page, served from public/ceiling-errors/. By
 *  its file, not its folder: Pages serves the folder's index.html, but the
 *  dev server answers the folder with the dashboard itself. The page fetches
 *  its data file relative to this. */
export const CEILING_ERRORS_URL = `${import.meta.env.BASE_URL}ceiling-errors/index.html`;

/** The talk on how this dashboard was built, served from public/talk/: a
 *  reveal.js deck rendered by scripts/renderTalk.sh from
 *  docs/talks/lincoln-ai-meetup/talk.qmd (the maintainer, 2026-11-11: a
 *  page linked at the bottom of the main dashboard). By its file, as the
 *  ceiling page is. */
export const TALK_URL = `${import.meta.env.BASE_URL}talk/index.html`;

/**
 * The pages behind the dashboard, each with the line that says what it is.
 * The footer lists the names; `#about` lists them with their lines (the
 * maintainer, 2026-11-25: the footer "is getting huge. list the links, but
 * move much of the prose to the other pages"; she chose names in the footer
 * and a small About page). One list, so a page added here is on both.
 */
export interface SitePage {
  label: string;
  href: string;
  /** What the page is, in a line: printed on `#about`, not in the footer. */
  about: string;
  /** Off the site, so it opens in a new tab. */
  external?: boolean;
  /** A research page, listed only where the config names it
   *  (`extras.researchPages`): its data were gathered at LSPC's station, so
   *  another drop zone's build leaves it out (the maintainer, 2026-12-04). */
  research?: string;
}

/** The Share page (`#share`): the site's address as a QR code, to hold up
 *  at the drop zone. Named apart from the list so the pages that render in
 *  place of the dashboard can link it from their own footers (`PageFoot`);
 *  the dashboard's footer and `#about` reach it through the list. */
export const SHARE_PAGE: SitePage = {
  label: 'Share this site',
  href: '#share',
  about: 'the site’s address as a QR code, to scan from another phone.',
};

export const SITE_PAGES: readonly SitePage[] = ([
  { label: 'Citations to verify', href: '#citations', about: 'what this dashboard claims, and what nobody has checked yet.' },
  {
    label: 'How different from other sources',
    href: '#parity',
    research: 'parity',
    about: 'the winds table against Mark Schulze’s and the observation against usairnet’s, from the comparison logs.',
  },
  {
    label: 'How far the wind forecasts were from KPMV',
    href: '#wind-errors',
    research: 'wind-errors',
    about: 'forecast minus reported surface wind, NWS and Open-Meteo, as histograms.',
  },
  {
    label: 'How the winds aloft table is built',
    href: '#winds-method',
    about: 'its levels, its Surface row, and how it compares with Mark Schulze’s tool.',
  },
  // A static page beside the app (public/ceiling-errors/), not a route: it
  // reads its own data file and draws its own charts.
  {
    label: 'Ceiling forecast errors',
    href: CEILING_ERRORS_URL,
    research: 'ceiling-errors',
    about: 'the NWS forecast ceiling, and the rain and thunder chances, against KPMV’s reports, hour by hour.',
  },
  {
    label: 'How this was built',
    href: TALK_URL,
    research: 'talk',
    about: 'a short talk on the project’s development with AI agents, with every claim traced to the repository.',
  },
  // Each only where the config gives its address: a Share page with no
  // address has nothing to share, and a source link needs a repository.
  ...(SITE_URL !== undefined ? [SHARE_PAGE] : []),
  ...(REPO_URL !== undefined
    ? [{ label: REPO_IS_GITHUB ? 'Source on GitHub' : 'Source code', href: REPO_URL, about: 'the code, the citations’ readings, and the open questions.', external: true }]
    : []),
] as SitePage[]).filter((page) => page.research === undefined || RESEARCH_PAGES.includes(page.research));
