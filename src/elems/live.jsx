import { useEffect, useRef, useState } from 'react';
import { useHydrated, useReducedMotion } from '../motion/hooks.js';
import { reducedMotion } from '../motion/smooth.js';

/*
 * Small "live" details — the precision layer.
 */

/**
 * London local time, ticking. The prerender cannot know the time, so the
 * server and the hydration pass render the city alone and the clock appears
 * straight after hydration (no mismatch, no layout shift: the slot is fixed
 * width in tabular figures).
 */
export function LondonTime({ className = '' }) {
  const hydrated = useHydrated();
  const [now, setNow] = useState(null);
  useEffect(() => {
    if (!hydrated) return;
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/London',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [hydrated]);
  return (
    <span className={`tabular ${className}`}>
      London <span className="inline-block min-w-[8ch]">{now ?? ' '}</span>
    </span>
  );
}

/**
 * The build stamp: date and commit, injected by vite.config.js at build
 * time. A quiet signal that the site is software someone ships.
 */
export function BuildStamp({ className = '' }) {
  // eslint-disable-next-line no-undef
  const b = typeof __BUILD__ !== 'undefined' ? __BUILD__ : { date: 'dev', sha: 'local' };
  return (
    <span className={className}>
      Build {b.sha} · {b.date}
    </span>
  );
}

/**
 * Wipe: the logo's double red rule sweeps left to right across a short
 * label the first time it scrolls into view, uncovering the text behind
 * it. For eyebrows, card numbers and prices. The text is real,
 * prerendered HTML the whole time; the motion is a CSS clip plus one
 * decorative span (index.css), skipped under reduced motion or when the
 * label is already on screen at load.
 */
export function Wipe({ text, className = '', delay = 0 }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || reducedMotion() || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      // Already on screen at load: leave it be.
      if (performance.now() < 600) return;
      el.style.setProperty('--wipe-d', `${delay}ms`);
      el.classList.add('wipe-go');
    }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [delay, reduced]);
  return (
    <span ref={ref} className={`wipe ${className}`}>
      <span className="wipe-tx">{text}</span>
      <span className="wipe-rr" aria-hidden="true" />
    </span>
  );
}
