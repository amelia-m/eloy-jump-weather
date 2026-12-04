/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
// First: it chooses the drop zone's config from the environment, reads
// and checks it, and hands it to the app's modules imported below, which
// hold the drop zone's values (the count address, the Share page's
// address). A config at fault, or one that is not LSPC's with no
// DZ_PREVIEW=1, stops the build here with the reason.
import { BUILD_FROM_ENVIRONMENT } from './src/config/dz/forNode';
import { connectSources, relayServes, TAF_RELAY_URL } from './src/config/tafRelay';
import { SITE } from './src/config/site';
import { contentSecurityPolicy } from './src/config/contentPolicy';
import { dzConfigPath, dzDefines } from './src/config/dz/load';
import { dzConfigWatchPlugin } from './src/config/dz/devWatch';
import { previewLine } from './src/config/dz/preview';
import { PAGE_COUNT_ENDPOINT } from './src/config/pageCount';
import { SHARE_QR_LEVEL, SHARE_QR_URL } from './src/config/share';
import { SHARE_QR_ROWS, SHARE_QR_ROWS_FOR } from './src/config/shareQrRows';
import { shareCodeFault } from './src/domain/shareCode';
import { withPreviewLine } from './src/domain/previewPage';
import { qrRows } from './scripts/qrRows';

// The drop zone the build is for (the DZ_CONFIG environment variable,
// LSPC's when unset) and whether the build is a preview: any config but
// LSPC's, allowed only with DZ_PREVIEW=1 (src/config/dz/load.ts, `dzBuild`).
// The one choice the import above made, which the app's modules imported
// here also read: made twice, the bundle's constants and the policy below
// could come from two configs. Always there in this file, which no
// bundler hands constants to.
const BUILD = BUILD_FROM_ENVIRONMENT!;

// The policy ships as a <meta> tag injected at build time (apply: 'build'
// keeps dev untouched: the dev server relies on inline preamble scripts
// that this policy would block). What it allows and why is beside the
// function; the count address is the config's own, or none.
// The relay's host is allowed only where this build asks it for something
// (`relayServes`): its TAF station heads no other drop zone's chain, and
// its bulletins are one station's.
const RELAY_ASKED = relayServes(SITE.metarStation.id, SITE.tafStations.map((s) => s.id));
const CSP = contentSecurityPolicy({ countEndpoint: PAGE_COUNT_ENDPOINT, connect: connectSources(RELAY_ASKED ? TAF_RELAY_URL : null) });

// The browser tab's title from the config (`page.title`), where it gives one;
// index.html holds LSPC's, so LSPC's build is unchanged.
function pageTitlePlugin(): Plugin {
  const title = BUILD_FROM_ENVIRONMENT?.config.page?.title;
  const escaped = title?.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return {
    name: 'page-title-from-config',
    transformIndexHtml(html) {
      return escaped ? html.replace(/<title>[^<]*<\/title>/, `<title>${escaped}</title>`) : html;
    },
  };
}

function cspMetaPlugin(): Plugin {
  return {
    name: 'inject-csp-meta',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
          injectTo: 'head-prepend',
        },
      ];
    },
  };
}

// The trial layout's address: the same page, served again from beta/ beside
// the site (option C since 2026-11-30, as option B was from 2026-11-25 to
// 11-27). The built page names its script, stylesheet and icon by full path
// under the base, so a copy one folder down loads the same files; the app
// reads its own address to know it is the trial (`isBetaPath`,
// src/domain/trialNav.ts). GitHub Pages serves files only, so the folder has
// to hold a real index.html.
function betaPagePlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'copy-page-to-beta',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      // This hook runs after a build that failed, too, when there is no
      // page to copy: throwing here then replaced the build's own error
      // with "no such file", and the reason it stopped was not printed.
      if (!existsSync(resolve(outDir, 'index.html'))) return;
      mkdirSync(resolve(outDir, 'beta'), { recursive: true });
      copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, 'beta', 'index.html'));
    },
  };
}

// The config's check stays out of the built site. The site is handed the
// checked config as a constant (`define`, below), so the code that reads a
// file is dead there and is dropped. The description it checks against
// (src/config/dz/shape.ts) is built by calls as that module loads, which a
// bundler has to keep unless told the module does nothing else: with the
// first card reading the config (2026-12-02) the script grew by 21 kB of
// field descriptions no reader's browser runs. Telling the bundler so here
// drops the module whole when nothing it exports is used.
// tests/dzConfigBundle.test.ts builds the site and fails if any of the
// check's words, or a config's note, is in the script.
function dzShapeUnusedPlugin(): Plugin {
  return {
    name: 'dz-shape-has-no-side-effects',
    apply: 'build',
    transform(code, id) {
      if (!/\/src\/config\/dz\/shape\.ts$/.test(id)) return null;
      return { code, map: null, moduleSideEffects: false };
    },
  };
}

// The Share page's code must be this build's own. The page draws the
// committed rows only when they were made for the build's address
// (src/config/share.ts, `SHARE_CODE_IS_OURS`) and says otherwise that no
// code has been made; a build that is not a preview has no excuse for
// shipping a Share page without its code, so it is stopped, with the
// command that makes the rows. The code is made again from the address to
// compare, as tests/shareCode.test.ts does: the label beside the rows is
// only what a script once wrote. What is wrong, or nothing: a preview, and
// a config with no address, have no code of their own to hold to.
function shareCodeFaultOfBuild(): string | undefined {
  if (BUILD.preview || SHARE_QR_URL === undefined) return undefined;
  return shareCodeFault({ url: SHARE_QR_URL, rowsFor: SHARE_QR_ROWS_FOR, rows: SHARE_QR_ROWS, made: qrRows(SHARE_QR_URL, SHARE_QR_LEVEL) });
}

// The pages under public/ are files of their own that no build step
// writes (the ceiling-error page, the talk), so the app's preview line
// cannot reach them. In a preview build each gets the same sentence put
// in at the head of its body once it has been copied, so no page of the
// build is without it. LSPC's build is not a preview and its files are
// copied as they are.
function previewStaticPagesPlugin(): Plugin {
  let outDir = 'dist';
  const pages = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? pages(path) : name.endsWith('.html') ? [path] : [];
    });
  return {
    name: 'preview-line-on-static-pages',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      if (!BUILD.preview) return;
      // The app's own page and its copy under beta/ carry the line from
      // the app (`PreviewNotice`).
      const own = new Set([resolve(outDir, 'index.html'), resolve(outDir, 'beta', 'index.html')]);
      for (const path of pages(outDir)) {
        if (own.has(path)) continue;
        writeFileSync(path, withPreviewLine(readFileSync(path, 'utf8'), previewLine(BUILD.config.site.name)));
      }
    },
  };
}

// The files under public/ that belong to LSPC's own pages: a research
// page's folder ships only where the config names that page
// (`extras.researchPages`), and the photo of LSPC's posted waiver sign
// only in a build that is not a preview: the one that offers the waiver,
// since `WAIVER_OFFERED` is `TYPED_FACTS_ARE_OURS`, which is `!DZ_PREVIEW`. Vite copies public/ whole, so another drop zone's
// build removes them after the copy (the maintainer, 2026-12-04: leave
// LSPC's own pages out of the Eloy build).
const RESEARCH_FOLDERS = ['parity', 'wind-errors', 'ceiling-errors', 'talk'] as const;
function dropOtherDzFilesPlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'drop-other-dz-files',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    // First and alone: Rollup runs closeBundle hooks side by side, and the
    // preview line's plugin would otherwise read a page this one removes.
    closeBundle: { order: 'pre', sequential: true, handler() {
      if (!existsSync(resolve(outDir, 'index.html'))) return;
      const listed: readonly string[] = BUILD.config.extras?.researchPages ?? [];
      for (const id of RESEARCH_FOLDERS) {
        if (!listed.includes(id)) rmSync(resolve(outDir, id), { recursive: true, force: true });
      }
      if (BUILD.preview) rmSync(resolve(outDir, 'lspc-waiver-sign.jpg'), { force: true });
    } },
  };
}

// base is set for GitHub Pages project-site hosting at /lspc-weather/.
// Override with BASE_PATH env when deploying elsewhere (e.g. '/').
export default defineConfig(({ command }) => {
  // Stopped as the config is read, before anything is built, so the
  // message is the one a person sees. A build only: the dev server and a
  // test run draw the page, which says for itself that it has no code,
  // and tests/shareCode.test.ts holds the rows by name.
  const fault = command === 'build' ? shareCodeFaultOfBuild() : undefined;
  if (fault !== undefined) throw new Error(fault);
  return {
  base: process.env.BASE_PATH ?? '/lspc-weather/',
  // The config and the preview mark, handed to the code as constants so
  // the site holds that one config, without its notes, and no module of
  // the app reads a file to get it (src/config/dz/index.ts).
  define: dzDefines(BUILD),
  // The watch plugin restarts the dev server on an edit to the chosen
  // config, which is read once as this file loads
  // (src/config/dz/devWatch.ts); left out under Vitest, whose watch mode
  // it was not tried against.
  plugins: [
    react(),
    cspMetaPlugin(),
    pageTitlePlugin(),
    betaPagePlugin(),
    dropOtherDzFilesPlugin(),
    dzShapeUnusedPlugin(),
    previewStaticPagesPlugin(),
    ...(process.env.VITEST ? [] : [dzConfigWatchPlugin(dzConfigPath(process.env.DZ_CONFIG))]),
  ],
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // Under any config but LSPC's, one block of the setup lookup's tests
    // is skipped by its name: it holds the lookup's saved answer for
    // LSPC's point against what the app is configured with, which is
    // LSPC's only when the run is for LSPC's config. Every other test
    // that holds LSPC's own values says so itself (tests/support/lspc.ts);
    // that file is the lookup's, which is not this pass's to change.
    ...(BUILD.preview ? { testNamePattern: /^(?!the setup lookup at LSPC's drop zone point )/ } : {}),
  },
  };
});
