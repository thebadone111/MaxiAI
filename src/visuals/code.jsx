import { useEffect, useRef, useState } from 'react';
import { useHydrated, useScrollProgress } from '../motion/hooks.js';
import { useIntroDone } from '../intro/state.js';
import './code.css';

/*
 * The code variant's media: procedural visuals, drawn rather than
 * photographed. SVG and DOM only — no canvas, no library — so they are
 * crisp at any size, cost a few KB, and render complete in the prerendered
 * HTML (the drawn-on-scroll state defaults to finished: --p is 1 until
 * JavaScript takes over).
 *
 * Every diagram is drawn straight onto the page it sits on, in ink on
 * paper or paper on ink, with a plain caption beneath: no window, title
 * strip or status dot. Signal red is used for one thing per diagram, the
 * live element, to keep it rationed.
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* Drives --p (0..1) on the element from its scroll progress: drawing starts
   as it enters and is complete by the time it is mid-screen. */
function useDraw(from = 0.08, len = 0.42) {
  return useScrollProgress((p, el) => {
    el.style.setProperty('--p', clamp01((p - from) / len).toFixed(3));
  }, { rest: 1 });
}

export function Panel({ label, children, className = '', dark = false }) {
  return (
    <figure className={`code-panel ${dark ? 'on-dark' : ''} ${className}`}>
      <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
      {label && <figcaption className="code-figcap">{label}</figcaption>}
    </figure>
  );
}

/* A small labelled node for the SVG diagrams. */
function Node({ x, y, label, sub, hot = false, s = 0 }) {
  return (
    <g className="code-node" style={{ '--s': s }} transform={`translate(${x} ${y})`}>
      <rect x="-46" y="-17" width="92" height="34" rx="2" className={hot ? 'hot' : ''} />
      <text y={sub ? -2 : 4} textAnchor="middle" className="code-node-label">{label}</text>
      {sub && <text y="10" textAnchor="middle" className="code-node-sub">{sub}</text>}
    </g>
  );
}

function Wire({ d, s = 0, pulse = false, dur = 2.4, delay = 0 }) {
  return (
    <g>
      <path d={d} pathLength="1" className="code-wire" style={{ '--s': s }} />
      {pulse && (
        <circle r="2.6" className="code-packet" style={{ offsetPath: `path('${d}')`, animationDuration: `${dur}s`, animationDelay: `${delay}s` }} />
      )}
    </g>
  );
}

/* ─── Home hero: an example client system ─────────────────────────────────
   Labelled as an example, with no ticking figures: the panel shows the
   shape of a system we run and the terms we run it on (the same terms the
   care-plan editor states), never invented live metrics. */

export function LiveSystem() {
  const arrived = useIntroDone();
  const W = 400;
  const wires = [
    ['M200 92 L200 150', 0],
    ['M200 184 C200 210 110 210 110 236', 0.15],
    ['M200 184 L200 236', 0.2],
    ['M200 184 C200 210 290 210 290 236', 0.25],
    ['M110 270 C110 300 200 300 200 326', 0.4],
    ['M290 270 C290 300 200 300 200 326', 0.45],
  ];
  return (
    <Panel label="Example client system" className={`code-hero ${arrived ? 'is-in' : ''}`}>
      <svg viewBox={`0 0 ${W} 360`} className="code-svg" aria-hidden="true">
        <defs>
          <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.8" className="code-dot" />
          </pattern>
        </defs>
        <rect width={W} height="360" fill="url(#dots)" />
        {wires.map(([d, s], i) => <Wire key={i} d={d} s={s} pulse dur={2 + i * 0.35} delay={i * 0.4} />)}
        <Node x={200} y={75} label="visitors" sub="global" s={0} />
        <Node x={200} y={167} label="edge" sub="tls · cache" s={0.1} hot />
        <Node x={110} y={253} label="site" sub="london-1" s={0.3} />
        <Node x={200} y={253} label="api" sub="workers" s={0.32} />
        <Node x={290} y={253} label="m365" sub="identity" s={0.34} />
        <Node x={200} y={343} label="backups" sub="daily · 30d" s={0.5} />
      </svg>
      <dl className="code-metrics">
        <div><dt>backups</dt><dd>daily · kept 30 days</dd></div>
        <div><dt>uptime checks</dt><dd>every minute</dd></div>
        <div><dt>change turnaround</dt><dd>2 working days</dd></div>
        <div><dt>contact</dt><dd>one engineer</dd></div>
      </dl>
    </Panel>
  );
}

/* ─── Services: infrastructure topology, drawn on scroll ──────────────── */

export function Topology({ dark }) {
  const ref = useDraw();
  return (
    <div ref={ref} className="absolute inset-0">
      <Panel label="How a client's infrastructure fits together" dark={dark} className="h-full">
        <svg viewBox="0 0 400 440" className="code-svg" aria-hidden="true">
          <Wire d="M200 60 L200 130" s={0} />
          <Wire d="M200 164 C200 200 90 190 90 230" s={0.12} pulse dur={2.6} />
          <Wire d="M200 164 C200 200 310 190 310 230" s={0.16} pulse dur={2.9} delay={0.6} />
          <Wire d="M200 164 L200 230" s={0.14} />
          <Wire d="M90 264 C90 310 200 300 200 340" s={0.32} />
          <Wire d="M200 264 L200 340" s={0.3} pulse dur={2.2} delay={1} />
          <Wire d="M310 264 C310 310 200 300 200 340" s={0.34} />
          <Wire d="M200 374 L200 412" s={0.5} />
          <Node x={200} y={44} label="your team" sub="12 seats" s={0} />
          <Node x={200} y={147} label="firewall" sub="cyber essentials" s={0.08} hot />
          <Node x={90} y={247} label="website" sub="hosting" s={0.24} />
          <Node x={200} y={247} label="identity" sub="mfa · sso" s={0.26} />
          <Node x={310} y={247} label="email" sub="m365" s={0.28} />
          <Node x={200} y={357} label="backup" sub="encrypted" s={0.44} />
          <text x="200" y="432" textAnchor="middle" className="code-caption" style={{ '--s': 0.6 }}>one engineer · one point of contact</text>
        </svg>
      </Panel>
    </div>
  );
}

/* ─── About: the four markets, with local times ───────────────────────── */

const CITIES = [
  { code: 'LDN', name: 'London', tz: 'Europe/London', lon: -0.13, lat: 51.5, hq: true },
  { code: 'STO', name: 'Stockholm', tz: 'Europe/Stockholm', lon: 18.07, lat: 59.33 },
  { code: 'MLA', name: 'Valletta', tz: 'Europe/Malta', lon: 14.51, lat: 35.9 },
  { code: 'HKG', name: 'Hong Kong', tz: 'Asia/Hong_Kong', lon: 114.17, lat: 22.3 },
];

// A stylised projection into the 4:5 panel: not a map, a route card.
const px = (lon) => 60 + ((lon + 10) / 135) * 280;
const py = (lat) => 360 - ((lat - 15) / 50) * 300;

function useClock(tz) {
  const hydrated = useHydrated();
  const [t, setT] = useState(null);
  useEffect(() => {
    if (!hydrated) return;
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, [hydrated, tz]);
  return t ?? '--:--';
}

function City({ c, s }) {
  const time = useClock(c.tz);
  const x = px(c.lon);
  const y = py(c.lat);
  const right = x > 260;
  return (
    <g className="code-node" style={{ '--s': s }}>
      <circle cx={x} cy={y} r={c.hq ? 5 : 3.5} className={c.hq ? 'code-city hq' : 'code-city'} />
      {c.hq && <circle cx={x} cy={y} r="12" className="code-ping" />}
      <text x={right ? x - 10 : x + 10} y={y - 4} textAnchor={right ? 'end' : 'start'} className="code-node-label">{c.code}</text>
      <text x={right ? x - 10 : x + 10} y={y + 9} textAnchor={right ? 'end' : 'start'} className="code-node-sub tabular">{time}</text>
    </g>
  );
}

export function MarketMap({ dark }) {
  const ref = useDraw();
  const [ldn, ...rest] = CITIES;
  const arc = (b) => {
    const x1 = px(ldn.lon), y1 = py(ldn.lat), x2 = px(b.lon), y2 = py(b.lat);
    const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.28 - 20;
    return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
  };
  return (
    <div ref={ref} className="absolute inset-0">
      <Panel label="Our four markets, in local time" dark={dark} className="h-full">
        <svg viewBox="0 0 400 440" className="code-svg" aria-hidden="true">
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20 0 L0 0 0 20" className="code-grid" />
            </pattern>
          </defs>
          <rect width="400" height="440" fill="url(#grid)" />
          {rest.map((c, i) => <Wire key={c.code} d={arc(c)} s={0.1 + i * 0.12} pulse dur={2.4 + i * 0.5} delay={i * 0.5} />)}
          {CITIES.map((c, i) => <City key={c.code} c={c} s={i === 0 ? 0 : 0.25 + i * 0.12} />)}
          <text x="200" y="420" textAnchor="middle" className="code-caption" style={{ '--s': 0.7 }}>london hq · uk · se · mt · hk</text>
        </svg>
      </Panel>
    </div>
  );
}

/* ─── AI Brain: knowledge flows in, actions flow out ─────────────────── */

const SOURCES = [
  { label: 'email', sub: 'inbox · sent' },
  { label: 'docs', sub: 'drive · wiki' },
  { label: 'crm', sub: 'clients' },
  { label: 'finance', sub: 'invoices' },
];
const ACTIONS = [
  { label: 'draft reply', sub: 'awaits ok' },
  { label: 'update crm', sub: 'logged' },
  { label: 'book meeting', sub: 'calendar' },
  { label: 'weekly report', sub: 'fri 08:00' },
];
const col = (i) => 53 + i * 98;

export function BrainMap({ dark, hero = false }) {
  const ref = useDraw();
  const arrived = useIntroDone();
  return (
    <div ref={hero ? undefined : ref} className="absolute inset-0">
      <Panel
        label="Example company brain"
        dark={dark}
        className={`h-full ${hero ? `code-hero ${arrived ? 'is-in' : ''}` : ''}`}
      >
        <svg viewBox="0 0 400 440" className="code-svg" aria-hidden="true">
          {/* knowledge in */}
          {SOURCES.map((n, i) => (
            <Wire key={n.label} d={`M${col(i)} 78 C${col(i)} 140 200 120 200 176`} s={0.1 + i * 0.04} pulse dur={2.2 + i * 0.3} delay={i * 0.35} />
          ))}
          {/* actions out */}
          {ACTIONS.map((n, i) => (
            <Wire key={n.label} d={`M200 264 C200 320 ${col(i)} 300 ${col(i)} 362`} s={0.32 + i * 0.04} pulse dur={2.4 + i * 0.25} delay={0.8 + i * 0.35} />
          ))}
          {SOURCES.map((n, i) => <Node key={n.label} x={col(i)} y={61} label={n.label} sub={n.sub} s={i * 0.04} />)}

          <g className="code-node" style={{ '--s': 0.2 }} transform="translate(200 220)">
            <rect x="-112" y="-44" width="224" height="88" rx="2" className="hot" />
            <text y="-18" textAnchor="middle" className="code-node-label">company brain</text>
            <text y="0" textAnchor="middle" className="code-node-sub">memory · reasoning · permissions</text>
            <text y="22" textAnchor="middle" className="code-node-sub">every answer cited</text>
          </g>

          {ACTIONS.map((n, i) => <Node key={n.label} x={col(i)} y={379} label={n.label} sub={n.sub} s={0.4 + i * 0.05} />)}
          <text x="200" y="428" textAnchor="middle" className="code-caption" style={{ '--s': 0.7 }}>knows · acts with approval · learns</text>
        </svg>
      </Panel>
    </div>
  );
}

/* ─── AI Brain reveal: the brain answering a question ─────────────────── */

const QUESTION = 'What did we quote Northgate for the website rebuild — and have they paid?';
const ANSWER = 'You quoted £4,800 + VAT on 14 March, in proposal v2 [1]. Invoice INV-1042 went out on 2 April [2] and is now 12 days overdue. Their accounts contact is Sam Patel [3].';
const CITED = [
  { n: 1, kind: 'email', title: 'Re: Northgate — revised quote', meta: '14 Mar · you → sam@northgate' },
  { n: 2, kind: 'finance', title: 'INV-1042 · £5,760.00', meta: 'sent 2 Apr · unpaid' },
  { n: 3, kind: 'crm', title: 'Northgate Dental', meta: 'accounts: Sam Patel' },
  { n: 4, kind: 'docs', title: 'proposal-northgate-v2.pdf', meta: 'drive · signed' },
];

// One beat of the scene as 0..1 within [a, b] of scroll progress.
const beat = (p, a, b) => clamp01((p - a) / (b - a));

function Typed({ text, typedRef, className = '' }) {
  // The invisible copy reserves the final size, so nothing below moves while
  // the visible copy types into the same box.
  return (
    <span className={`relative block ${className}`}>
      <span className="invisible" aria-hidden="true">{text}</span>
      <span ref={typedRef} className="absolute inset-0" aria-hidden="true">{text}</span>
    </span>
  );
}

/**
 * The company brain, answering a question. It fills the opening window on
 * the AI Brain page and plays as the window opens: the question types, four
 * sources light up as they are searched, the answer writes itself with
 * citations, then the brain proposes an action — which waits for a person
 * to approve it. Every state is a pure function of scroll progress, so it
 * reverses when you scroll back.
 */
export function AskBrain({ register }) {
  const q = useRef(null);
  const a = useRef(null);
  const root = useRef(null);
  const sources = useRef([]);
  const status = useRef(null);

  useEffect(() => {
    let last = '';
    return register((p) => {
      const qn = Math.round(beat(p, 0.1, 0.26) * QUESTION.length);
      const found = Math.floor(beat(p, 0.28, 0.44) * CITED.length + 0.0001);
      const an = Math.round(beat(p, 0.46, 0.7) * ANSWER.length);
      const stage = p < 0.28 ? 'ask' : p < 0.46 ? 'search' : p < 0.74 ? 'answer' : p < 0.86 ? 'propose' : 'approved';
      const key = `${qn}|${found}|${an}|${stage}`;
      if (key === last) return;
      last = key;
      if (q.current) q.current.textContent = QUESTION.slice(0, qn);
      if (a.current) a.current.textContent = ANSWER.slice(0, an);
      sources.current.forEach((el, i) => el?.classList.toggle('lit', i < found));
      if (status.current) {
        status.current.textContent =
          stage === 'ask' ? 'listening' : stage === 'search' ? `searching · ${found}/${CITED.length} sources` : `answered from ${CITED.length} sources · 1.4s`;
      }
      if (root.current) root.current.dataset.stage = stage;
    });
  }, [register]);

  return (
    <div ref={root} className="ask" data-stage="approved">
      <aside className="ask-rail" aria-hidden="true">
        <p className="ask-rail-head">sources</p>
        {CITED.map((c, i) => (
          <div key={c.n} ref={(el) => { sources.current[i] = el; }} className="ask-source lit">
            <span className="ask-kind">{c.kind}</span>
            <span className="ask-title">{c.title}</span>
            <span className="ask-meta">{c.meta}</span>
          </div>
        ))}
        <p className="ask-rail-foot">permissions: you · finance · sales</p>
      </aside>

      <div className="ask-main">
        <div className="ask-top">
          <span>company brain</span>
          <span className="inline-flex items-center gap-2"><span className="pulse-dot" /> <span ref={status}>answered from 4 sources · 1.4s</span></span>
        </div>

        <div className="ask-thread" aria-hidden="true">
          <div className="ask-msg ask-you">
            <span className="ask-who">you</span>
            <Typed text={QUESTION} typedRef={q} className="ask-bubble" />
          </div>

          <div className="ask-chips">
            {CITED.map((c) => <span key={c.n} className="ask-chip">[{c.n}] {c.kind}</span>)}
          </div>

          <div className="ask-msg ask-brain">
            <span className="ask-who">brain</span>
            <Typed text={ANSWER} typedRef={a} className="ask-bubble" />
          </div>

          <div className="ask-action">
            <p className="ask-action-head">suggested action</p>
            <p className="ask-action-body">Draft a polite reminder to Sam Patel with INV-1042 attached.</p>
            <div className="ask-buttons">
              <span className="ask-btn ask-approve"><span className="ask-wait">Approve</span><span className="ask-done">✓ Approved · sent 09:41 · logged</span></span>
              <span className="ask-btn">Edit draft</span>
            </div>
          </div>
        </div>

        <p className="sr-only">
          An example of the company brain at work: asked what a client was quoted and whether they have
          paid, it finds the quote email, the invoice, the CRM record and the signed proposal, answers
          with citations, and suggests a payment reminder that waits for a person to approve it.
        </p>
      </div>
    </div>
  );
}

/* ─── Home reveal: the editor that opens ──────────────────────────────── */

const K = (t) => ['k', t];
const S = (t) => ['s', t];
const C = (t) => ['c', t];
const P = (t) => ['p', t];
const F = (t) => ['f', t];

const CODE = [
  [C('// care-plan.ts — what £100 a month runs')],
  [K('import'), P(' { site, backup, monitor } '), K('from'), S(" '@maxi/ops'")],
  [],
  [K('export const'), P(' plan = '), F('site'), P('('), S("'your-business.co.uk'"), P(', {')],
  [P('  hosting:   '), S("'london-1'"), P(',')],
  [P('  tls:       '), S("'auto-renew'"), P(',')],
  [P('  backups:   backup.'), F('daily'), P('({ keep: '), ['n', '30'], P(' }),')],
  [P('  uptime:    monitor.'), F('every'), P('('), S("'60s'"), P('),')],
  [P('  changes:   { turnaround: '), S("'2 working days'"), P(' },')],
  [P('  owner:     '), S("'you'"), P(',  '), C('// the domain is yours')],
  [P('})')],
  [],
  [K('await'), P(' plan.'), F('deploy'), P('()')],
];

const TERM = [
  [['m', '$ '], P('maxi deploy')],
  [['m', '› '], P('build        '), ['ok', '✓'], ['m', ' 1.2s']],
  [['m', '› '], P('tests        '), ['ok', '✓'], ['m', ' 48 passed']],
  [['m', '› '], P('security     '), ['ok', '✓'], ['m', ' headers · tls · deps']],
  [['m', '› '], P('deploy       '), ['ok', '✓'], ['m', ' london-1']],
  [['live', '● live  '], P('your-business.co.uk')],
];

const lineLen = (line) => line.reduce((n, [, t]) => n + t.length, 0);

function Lines({ lines, refs }) {
  return lines.map((line, i) => (
    <div key={i} className="code-line">
      <span className="code-ln">{String(i + 1).padStart(2, ' ')}</span>
      <span ref={(el) => { refs.current[i] = el; }} className="code-text">
        {line.length ? line.map(([cls, t], j) => <span key={j} className={`tk-${cls}`}>{t}</span>) : ' '}
      </span>
    </div>
  ));
}

/**
 * The editor that opens. It fills the home reveal scene's window and types
 * itself as the window opens — every character is a pure function of scroll
 * progress, so scrolling back un-types it and a reload lands on the same
 * frame. `register` is supplied by RevealScene.
 */
export function EditorReveal({ register }) {
  const codeRefs = useRef([]);
  const termRefs = useRef([]);
  const caret = useRef(null);

  useEffect(() => {
    const total = CODE.reduce((n, l) => n + Math.max(1, lineLen(l)), 0);
    const termTotal = TERM.length;
    let last = -1;
    return register((p) => {
      const typed = Math.round(clamp01((p - 0.12) / 0.5) * total);
      const shownTerm = Math.floor(clamp01((p - 0.62) / 0.25) * termTotal + 0.0001);
      const key = typed * 100 + shownTerm;
      if (key === last) return;
      last = key;
      let left = typed;
      let caretLine = CODE.length - 1;
      let caretCol = lineLen(CODE[CODE.length - 1]);
      let placed = false;
      CODE.forEach((line, i) => {
        const len = Math.max(1, lineLen(line));
        const n = Math.max(0, Math.min(len, left));
        const el = codeRefs.current[i];
        if (el) el.style.width = n >= len && line.length ? '' : `${line.length ? n : 0}ch`;
        if (!placed && left < len) {
          placed = true;
          caretLine = i;
          caretCol = line.length ? n : 0;
        }
        left -= len;
      });
      TERM.forEach((_, i) => {
        const el = termRefs.current[i];
        if (el) el.style.width = i < shownTerm ? '' : '0ch';
      });
      // The caret is one absolutely positioned element moved by transform —
      // never re-parented, so React's tree is left alone.
      if (caret.current) {
        caret.current.style.transform =
          `translate(calc(var(--ln-w) + ${caretCol}ch), calc(${caretLine} * var(--lh)))`;
      }
    });
  }, [register]);

  return (
    <div className="code-editor">
      <aside className="code-tree" aria-hidden="true">
        <p className="code-tree-head">your-business</p>
        <p>▾ ops</p>
        <p className="on">· care-plan.ts</p>
        <p>· monitor.ts</p>
        <p>· backup.ts</p>
        <p>▸ site</p>
        <p>▸ mail</p>
        <p className="code-tree-foot">main · ✓ synced</p>
      </aside>
      <div className="code-main">
        <div className="code-tab">care-plan.ts</div>
        <div className="code-body" aria-hidden="true">
          <Lines lines={CODE} refs={codeRefs} />
          <span ref={caret} className="caret code-caret" />
        </div>
        <div className="code-term" aria-hidden="true">
          <Lines lines={TERM} refs={termRefs} />
        </div>
        <p className="sr-only">
          An example configuration: a care plan for a client website with London hosting, automatic TLS,
          daily backups kept for 30 days, uptime checks every minute and a two working day turnaround on changes.
        </p>
      </div>
    </div>
  );
}

/* ─── About: the map is the section ─────────────────────────
   Full width, drawn straight on the page; each market's note sits beside
   its city, so no separate cards repeat what the map shows. */
const W = 1000, H = 460;
const wx = (lon) => 330 + ((lon + 10) / 135) * 560;
const wy = (lat) => 410 - ((lat - 15) / 50) * 330;
// Where each note sits relative to its city, chosen so no note crosses a
// route: side, and a vertical nudge in px from the city's centre line.
const NOTE_POS = {
  LDN: { side: 'left', dy: 4 },
  STO: { side: 'left', dy: -58 },
  MLA: { side: 'right', dy: -14 },
  HKG: { side: 'left', dy: -14 },
};
function CityNote({ c, note, country }) {
  const time = useClock(c.tz);
  const x = (wx(c.lon) / W) * 100, y = (wy(c.lat) / H) * 100;
  const { side, dy } = NOTE_POS[c.code];
  const left = side === 'left';
  return (
    <div
      className="absolute hidden w-[min(30%,300px)] md:block"
      style={left ? { right: `${100 - x + 2}%`, top: `${y}%`, transform: `translateY(${dy}px)`, textAlign: 'right' } : { left: `${x + 2}%`, top: `${y}%`, transform: `translateY(${dy}px)` }}
    >
      <p className="m-0 font-display text-[22px] font-semibold leading-tight text-ink">
        {country} <span className="tabular ml-1 font-mono text-[13px] font-normal text-ink-mid">{c.name} {time}</span>
      </p>
      <p className="m-0 mt-1 font-prose text-[16px] leading-snug text-ink-soft">{note}</p>
    </div>
  );
}
export function MarketMapWide({ markets }) {
  const ref = useDraw();
  const [ldn, ...rest] = CITIES;
  const arc = (b) => {
    const x1 = wx(ldn.lon), y1 = wy(ldn.lat), x2 = wx(b.lon), y2 = wy(b.lat);
    const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.22 - 30;
    return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
  };
  return (
    <div>
    <div ref={ref} className="code-panel relative hidden w-full md:block" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        {rest.map((c, i) => <Wire key={c.code} d={arc(c)} s={0.1 + i * 0.12} pulse dur={2.4 + i * 0.5} delay={i * 0.5} />)}
        {CITIES.map((c, i) => (
          <g key={c.code} className="code-node" style={{ '--s': i === 0 ? 0 : 0.25 + i * 0.12 }}>
            <circle cx={wx(c.lon)} cy={wy(c.lat)} r={c.hq ? 6 : 4.5} className={c.hq ? 'code-city hq' : 'code-city'} />
          </g>
        ))}
      </svg>
      {CITIES.map((c, i) => <CityNote key={c.code} c={c} country={markets[i].country} note={markets[i].note} />)}
    </div>
      {/* Phones: too narrow for notes beside the cities, so they follow as a list. */}
      <dl className="m-0 border-t border-stone md:hidden">
        {markets.map((m) => (
          <div key={m.country} className="border-b border-stone py-4">
            <dt className="font-display text-[20px] font-semibold text-ink">{m.country}</dt>
            <dd className="m-0 mt-1 font-prose text-[16px] leading-snug text-ink-soft">{m.note}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
