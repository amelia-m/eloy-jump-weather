/**
 * Makes the dev server notice an edit to the chosen config.
 *
 * vite.config.ts reads the config once, as it loads, and hands it to the
 * code as a constant. Vite watches the files it bundles, and a file read
 * with `readFileSync` is not one of them, so without this an edit to
 * `sdaz.json` while `npm run dev` is up changes nothing on the page until
 * the server is stopped and started: the page goes on showing the old
 * value with no sign that it is old.
 *
 * Restarting is the whole remedy, since the constant is made as the
 * config file loads. Not used under Vitest: its watch mode has its own
 * way of restarting, which this was not tried against, so after editing a
 * config a running `npm run test:watch` still has to be restarted by hand
 * (docs/dz-config-shape.md says so).
 *
 * Typed by the little of Vite's server it touches, so this module needs
 * no type of Vite's and stays within the app's own type-check.
 */

/** As much of Vite's dev server as the plugin uses. */
export interface WatchingServer {
  watcher: {
    add(path: string): unknown;
    on(event: 'change', listener: (path: string) => void): unknown;
  };
  restart(): Promise<void>;
}

/** A path as two spellings of it compare equal: one kind of slash, no
 *  trailing one. The watcher reports a path as the system spells it. */
const samePath = (a: string, b: string): boolean => a.replace(/\\/g, '/').replace(/\/$/, '') === b.replace(/\\/g, '/').replace(/\/$/, '');

/** A Vite plugin that restarts the dev server when `file` (a full path)
 *  changes, and does nothing for any other file. */
export function dzConfigWatchPlugin(file: string): { name: string; apply: 'serve'; configureServer(server: WatchingServer): void } {
  return {
    name: 'restart-on-dz-config-change',
    apply: 'serve',
    configureServer(server) {
      server.watcher.add(file);
      server.watcher.on('change', (changed) => {
        if (samePath(changed, file)) void server.restart();
      });
    },
  };
}
