import { Component, type ErrorInfo, type ReactNode } from 'react';
import { SITE } from '../config/site';
import { PreviewNotice } from './PreviewNotice';

/** Where the crash screen sends a reader for aviation weather: the TAF of
 *  the first station in this build's chain, or aviationweather.gov's front
 *  page where the config lists none. Until 2026-12-02 it was Offutt's on
 *  every build. */
const AVIATION_WEATHER = SITE.tafStations[0] ? `https://aviationweather.gov/data/taf/?id=${SITE.tafStations[0].id}` : 'https://aviationweather.gov/';

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

/**
 * Catches render/lifecycle errors anywhere below it so a single failing panel
 * degrades to a readable message instead of a blank white screen. Keeps the
 * advisory-only framing: it tells the jumper the tool is down and to fall back
 * to official sources, rather than implying anything about conditions.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Surface it in the console for anyone debugging from the deployed site.
    console.error('Dashboard crashed:', error, info.componentStack);
  }

  render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <>
      {/* The crash screen is a page too: a preview build says so here as
          on every other (`PreviewNotice`; nothing on LSPC's build). */}
      <PreviewNotice />
      <div className="app">
        <div className="crash" role="alert">
          <h1>Something went wrong</h1>
          <p>
            The dashboard hit an unexpected error and can&rsquo;t display right now. This is a bug
            in the tool, not a weather reading &mdash; do not infer anything about conditions from
            it. Check official sources directly:{' '}
            <a href="https://forecast.weather.gov/" target="_blank" rel="noreferrer">
              NWS
            </a>{' '}
            and{' '}
            <a
              href={AVIATION_WEATHER}
              target="_blank"
              rel="noreferrer"
            >
              aviation weather
            </a>
            , and confirm with the S&amp;TA and pilot in command.
          </p>
          <button type="button" className="crash-btn" onClick={() => window.location.reload()}>
            Reload
          </button>
          <details className="crash-details">
            <summary>Error detail</summary>
            <pre>{error.message}</pre>
          </details>
        </div>
      </div>
      </>
    );
  }
}
