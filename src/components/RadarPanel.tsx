import { useState } from 'react';
import { compass } from '../domain/units';
import { haversineMiles, initialBearingDeg } from '../domain/geo';
import { DZ_ON_RADAR_IMAGE, RADAR_GEOREF_MEASURED_HERE, RADAR_GEOREF_MEASURED_ON, RADAR_IMAGE_PX, SITE } from '../config/site';
import { RADAR_SOURCE } from '../config/sources';
import { Panel } from './common/Panel';
import { NerdStats } from './common/NerdStats';

/** "A, B and C". */
const listOf = (ids: readonly string[]): string => (ids.length < 2 ? ids.join('') : `${ids.slice(0, -1).join(', ')} and ${ids[ids.length - 1]}`);

/** NWS radar loop (animated GIF) for the covering WSR-88D, shown as a
 *  cross-origin <img> (no fetch/CORS), with a link to the interactive radar. */
export function RadarPanel(): JSX.Element {
  const [failed, setFailed] = useState(false);
  const { dz, radarSite: r } = SITE;
  // No radar named in the config: the card stays and says so, as the TAF
  // card does, and asks radar.weather.gov for nothing.
  if (r === undefined || RADAR_SOURCE === undefined) {
    return (
      <Panel className="panel-secondary" title="Radar" subtitle="not set" sources={[]}>
        <p className="muted">No radar site is set for this drop zone.</p>
      </Panel>
    );
  }
  const miles = Math.round(haversineMiles(dz.lat, dz.lon, r.lat, r.lon));
  const bearing = compass(initialBearingDeg(dz.lat, dz.lon, r.lat, r.lon));
  const loop = `https://radar.weather.gov/ridge/standard/${r.id}_loop.gif`;

  return (
    <Panel className="panel-secondary" title="Radar" subtitle={`${r.id} · ~${miles} mi ${bearing}`} sources={[RADAR_SOURCE]}>
      <p className="muted small">
        {r.name} ({r.id}) WSR-88D.
      </p>
      {failed ? (
        <p className="muted">
          Radar image unavailable.{' '}
          <a href={RADAR_SOURCE.url} target="_blank" rel="noopener noreferrer">
            Open the interactive radar →
          </a>
        </p>
      ) : (
        <a
          className="radar-frame"
          href={RADAR_SOURCE.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            className="radar-img"
            src={loop}
            alt={`NWS ${r.id} radar loop`}
            width={RADAR_IMAGE_PX.width}
            height={RADAR_IMAGE_PX.height}
            loading="lazy"
            onError={() => setFailed(true)}
          />
          {/* Positioned in percentages so it tracks the image at any card
              width. Rendered as DOM rather than composited into the image: the
              source is an animated GIF and a canvas would freeze it to one
              frame, and an overlay stays sharp when the 600x550 image is
              scaled. (An earlier version of this comment blamed the CSP, and
              the one after it blamed canvas cross-origin taint. Neither is the
              reason — taint blocks reading pixels back out, not drawing over
              them.) */}
          {DZ_ON_RADAR_IMAGE && (
            <span
              className="radar-dz"
              style={{
                left: `${DZ_ON_RADAR_IMAGE.x * 100}%`,
                top: `${DZ_ON_RADAR_IMAGE.y * 100}%`,
              }}
              aria-hidden="true"
            />
          )}
        </a>
      )}
      {/* Both of these describe the image, so both go when it does. They used
          to sit outside the branch above: on a failed load the card said a ring
          marked the drop zone with no ring on screen, and invited the reader to
          tap an image that was not there. */}
      {!failed && (
        <>
          {DZ_ON_RADAR_IMAGE && (
            <p className="muted small">
              <span className="radar-dz-key" aria-hidden="true" /> marks the drop zone, approximately.
            </p>
          )}
          {/* In view, not in the fold: each changes how the image is read.
              A ring whose place was never checked on this radar's image
              may be off, and a marker in the wrong place on a weather
              display is worse than none (src/domain/radarGeo.ts). An
              image that does not hold the drop zone shows no echo where
              the reader looks for the field, which with no word about it
              reads as nothing there. */}
          {DZ_ON_RADAR_IMAGE && !RADAR_GEOREF_MEASURED_HERE && (
            <p className="muted small">
              The ring&rsquo;s place has not been checked on this radar&rsquo;s image: where the image sits on the
              ground was measured on {listOf(RADAR_GEOREF_MEASURED_ON)}&rsquo;s, and is taken to be the same here.
            </p>
          )}
          {!DZ_ON_RADAR_IMAGE && (
            <p className="muted small">The drop zone is outside this radar&rsquo;s image, so no ring marks it.</p>
          )}
          <p className="muted small">
            Tap the image for the interactive radar; the loop updates every few minutes.
          </p>
          {DZ_ON_RADAR_IMAGE && (
            <NerdStats>
              <p className="muted small">
                The marker&rsquo;s position is derived from the DZ coordinates and the image&rsquo;s georeferencing,
                which NWS does not publish: it was measured against county boundaries
                {RADAR_GEOREF_MEASURED_HERE ? '' : `, on the images of ${listOf(RADAR_GEOREF_MEASURED_ON)}`}.
              </p>
            </NerdStats>
          )}
        </>
      )}
    </Panel>
  );
}
