/** Fills that grow on the first render and morph on updates. */
import type { LineChartHost } from '../line-chart-host.js';
import { createBlend } from './area-shapes.js';

const EASINGS: Record<string, (t: number) => number> = {
  linear: (t) => t,
  'ease-in': (t) => t * t * t,
  'ease-out': (t) => 1 - (1 - t) ** 3,
  'ease-in-out': (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
};

interface Fill {
  target: string;
  shown: string;
  blend?: ((share: number) => string) | undefined;
  start: number;
}

interface Motion {
  fills: Map<string, Fill>;
  size: string;
  frame: number;
}

const motions = new WeakMap<LineChartHost, Motion>();

/** The fill paths of the drawing, under a name that outlives their elements. */
function getFillPaths(chart: LineChartHost): [string, Element][] {
  return [...chart.renderRoot.querySelectorAll('.fill-group path')].map(
    (el) => {
      const series = el.parentElement!.getAttribute('data-fill');
      const kind = `${el.classList.value}|${el.getAttribute('data-band')}|${el.getAttribute('data-side')}`;
      return [`${series}|${kind}`, el];
    },
  );
}

/** The same outline pressed onto its lowest line: where a new fill grows from. */
function getFlatShape(d: string): string {
  const floor = Math.max(
    ...[...d.matchAll(/[ML]\s*-?[\d.]+\s+(-?[\d.]+)/g)].map((m) =>
      Number(m[1]),
    ),
  );
  let index = 0;
  return d.replace(/-?\d*\.?\d+/g, (value) =>
    index++ % 2 ? String(floor) : value,
  );
}

/** Whether the reader and the options let the fills move. */
function isMoving(chart: LineChartHost): boolean {
  return (
    chart.animated &&
    chart.duration > 0 &&
    !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

/** Draws one frame of every fill that is on its way; asks for the next one. */
function renderFrame(chart: LineChartHost, motion: Motion): void {
  const name = chart.animation;
  const ease =
    EASINGS[(typeof name === 'object' && name.easing) || 'ease-out'] ??
    EASINGS['ease-out']!;
  let isBusy = false;
  for (const [key, el] of getFillPaths(chart)) {
    const fill = motion.fills.get(key);
    if (!fill?.blend) continue;
    const share = Math.min(
      1,
      (performance.now() - fill.start) / chart.duration,
    );
    fill.shown = share < 1 ? fill.blend(ease(share)) : fill.target;
    el.setAttribute('d', fill.shown);
    if (share < 1) isBusy = true;
    else fill.blend = undefined;
  }
  cancelAnimationFrame(motion.frame);
  if (isBusy && chart.isConnected)
    motion.frame = requestAnimationFrame(() => renderFrame(chart, motion));
}

/** Notes where each fill is going now; one that changes starts from where it is. */
function applyTarget(
  motion: Motion,
  key: string,
  el: Element,
  mode: 'grow' | 'morph' | 'jump',
): void {
  const d = el.getAttribute('d') ?? '';
  const fill = motion.fills.get(key);
  // What this module wrote, or what was already asked for, is nothing new.
  const isSame = fill && (d === fill.target || d === fill.shown);
  if (mode === 'jump' || !d) {
    const target = isSame ? fill.target : d;
    motion.fills.set(key, { target, shown: target, start: 0 });
    el.setAttribute('d', target);
    return;
  }
  if (isSame) {
    el.setAttribute('d', fill.shown);
    return;
  }
  const from = fill?.shown || (mode === 'grow' ? getFlatShape(d) : d);
  motion.fills.set(key, {
    target: d,
    shown: from,
    blend: createBlend(from, d),
    start: performance.now(),
  });
  el.setAttribute('d', from);
}

/** Called after each render: moves the fills that changed; a resize does not animate. */
export function renderFillMotion(chart: LineChartHost): void {
  const paths = getFillPaths(chart);
  if (!paths.length) return;
  const old = motions.get(chart);
  const size = `${chart.measured.width} ${chart.measured.height} ${chart.width} ${chart.height}`;
  const motion = old ?? { fills: new Map(), size, frame: 0 };
  motions.set(chart, motion);
  const isAllowed = isMoving(chart) && motion.size === size;
  motion.size = size;
  const isServerDrawn = chart.hasAttribute('data-server-drawn');
  const mode = !isAllowed ? 'jump' : old || isServerDrawn ? 'morph' : 'grow';
  for (const [key, el] of paths) applyTarget(motion, key, el, mode);
  renderFrame(chart, motion);
}
