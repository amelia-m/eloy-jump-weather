import { useEffect, useRef, useState, type Ref } from 'react';
import { stationSentence, TYPED_FACTS_ARE_OURS } from '../config/site';
import { DZ } from '../config/dz';

/** Whom, beside USPA, the banner says has not endorsed the page: the
 *  config's words (`page.disclaimerNames`), else its short name. LSPC's
 *  config names LSPC, so its banner reads as before. */
const NAMES = DZ.page?.disclaimerNames ?? DZ.site.shortName ?? DZ.site.name;
/** The drop zone beside USPA in "not endorsed by", only where no statement
 *  above already says the page is not the drop zone's (the maintainer,
 *  2026-12-05: "reduce redundancy"). LSPC's build has no statement. */
const ALSO_NAMED = DZ.page?.statement ? '' : `, ${NAMES}`;

/** The config's statement (`page.statement`): for another drop zone, that
 *  the page is not its own (Eloy's copy, the maintainer 2026-12-03 and
 *  12-04: bold, in its own box, at the top of every page, in a colour no
 *  flag uses, and kept in the banner's one-line form too). */
export function PageStatement(): JSX.Element | null {
  const s = DZ.page?.statement;
  return s ? (
    <p className="page-statement">
      <strong>{s}</strong>
    </p>
  ) : null;
}
import { SIM_LAST_READ } from '../config/readingLog';
import { safeLocalGet, safeLocalSet } from '../api/safeStorage';
import { DISCLAIMER_ACK_LABEL, disclaimerAck, disclaimerIsShort } from '../domain/disclaimerSeen';
import { SimTerm } from './common/SimTerm';
import { BuildNotices } from './PreviewNotice';

const SEEN_KEY = 'lspc:disclaimerSeen';


/**
 * The banner in full.
 *
 * What stays in view is what every reader needs before acting on anything
 * below it: nobody has endorsed this, it decides nothing, its cited limits
 * are readings rather than an instructor's or S&TA's sign-off, and who does
 * decide. "Instructor or S&TA" since 2026-11-30, at the maintainer's word:
 * the note said "licensed professional", and a licensed skydiver is not who
 * it meant.
 * The provenance behind that (when the citations were read, that the club
 * tiers come from a photo) is in a section closed by default. It is detail
 * for a reader checking a value, and printed in full it pushed the
 * advisories down a phone screen.
 *
 * Since 2026-12-05 (the maintainer: shorter, "popup", the button "got it,
 * hide notice for 90 days") it says once that nobody has endorsed it and
 * no instructor has signed off its rules, that it decides nothing, and who
 * does decide.
 *
 * `onGotIt` draws the button that shortens it; without one (a browser that
 * cannot be asked, a test) the note is simply in full.
 */
export function DisclaimerFull({
  onGotIt,
  buttonRef,
}: {
  onGotIt?: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
}): JSX.Element {
  return (
    <div className="disclaimer">
      <PageStatement />
      <BuildNotices />
      <p>
        <strong>Not endorsed by USPA{ALSO_NAMED}, or by any instructor or S&amp;TA</strong>, and no instructor has
        signed off its cited rules (the <a href="#citations">citations page</a> lists them). It flags
        conditions; it does not decide whether it is safe to jump. Confirm with the drop zone&rsquo;s
        staff, the <SimTerm term="sta">S&amp;TA</SimTerm> and the pilot in command.
      </p>
      {/* Out of the fold below (the maintainer, 2026-11-24): where the
          observations are taken is a limit on every reading on the page,
          not background on the sources. */}
      <p>{stationSentence()}; forecasts and winds are gridded to the drop zone.</p>
      <details className="disclaimer-more">
        <summary>About the sources</summary>
        <p>
          The citations to the USPA SIM, the CFRs and the FAA began as AI recollections and were
          read at their sources on 2026-09-22 and 2026-09-23 (every cited SIM part again on {SIM_LAST_READ})
          {TYPED_FACTS_ARE_OURS ? '; the club wind tiers are transcribed from an undated photo of the posted sign' : ''}. The citations page records what each source
          says, what a reading could not settle, and when each source was last read.
        </p>
      </details>
      {onGotIt && (
        <p className="disclaimer-act">
          <button type="button" className="disclaimer-button" ref={buttonRef} onClick={onGotIt}>
            {DISCLAIMER_ACK_LABEL}
          </button>
        </p>
      )}
    </div>
  );
}

/**
 * The banner after the button's tap: one sentence-length line (four lines of a
 * phone against the full note's dozen), in the full note's own type and
 * colours. It keeps the three things the page cannot be read without: the
 * club and USPA have not endorsed it, it does not decide, and the
 * observations are not taken at the drop zone. The rest (no instructor's or S&TA's
 * approval either, that the limits are readings to verify, who to confirm
 * with, the sources) is a tap away, and comes back unasked when the words
 * change or the period runs out (src/domain/disclaimerSeen.ts).
 */
export function DisclaimerLine({
  onReadFull,
  buttonRef,
}: {
  onReadFull: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
}): JSX.Element {
  return (
    <div className="disclaimer disclaimer-short">
      <PageStatement />
      <BuildNotices />
      <p>
        <strong>Not endorsed by USPA{ALSO_NAMED}, or by any instructor or S&amp;TA.</strong> It does not decide
        whether it is safe to jump. {stationSentence()}.{' '}
        <button type="button" className="disclaimer-link" ref={buttonRef} onClick={onReadFull}>
          Read in full
        </button>
      </p>
    </div>
  );
}

/**
 * The banner above the advisories on every tab, in both layouts: in full
 * until the reader taps its button, then one line (the maintainer,
 * 2026-11-30; the button read "Got it" until 2026-12-02). The tap is kept in this browser; when it stops holding is
 * src/domain/disclaimerSeen.ts. Storage that cannot be read is no tap, so a
 * private window sees the note in full on every load.
 */
export function DashboardDisclaimer(): JSX.Element {
  const [short, setShort] = useState(() => disclaimerIsShort(safeLocalGet(SEEN_KEY), Date.now()));
  // After a tap the tapped button is gone; put the keyboard on the one that
  // took its place, or a keyboard reader is dropped at the top of the page.
  // Not on first render: the page should not open with focus in the banner.
  const tapped = useRef(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // Open, the pop-up holds the keyboard and the page behind it does not
    // scroll; closed, focus goes to the line's "Read in full" after a tap.
    if (!short) {
      // preventScroll: the button sits where the banner would, and focusing
      // it scrolled the page behind the pop-up down to it.
      button.current?.focus({ preventScroll: true });
      const before = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = before;
      };
    }
    if (tapped.current) button.current?.focus();
    return undefined;
  }, [short]);

  if (short) {
    return (
      <DisclaimerLine
        buttonRef={button}
        onReadFull={() => {
          tapped.current = true;
          setShort(false);
        }}
      />
    );
  }
  // In full it is a pop-up over the page (the maintainer, 2026-12-05:
  // "popup", so a reader meets it before the header's controls), drawn
  // where the banner sits so the page's order is unchanged without CSS.
  // Only the button closes it: the tap is what lets it shorten.
  return (
    <div className="disclaimer-modal" role="dialog" aria-modal="true" aria-label="About this page">
      <DisclaimerFull
        buttonRef={button}
        onGotIt={() => {
          tapped.current = true;
          safeLocalSet(SEEN_KEY, disclaimerAck(Date.now()));
          setShort(true);
        }}
      />
    </div>
  );
}
