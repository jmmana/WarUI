/** Watches one player and writes the text of each overlay row. */
import { featureModule } from '../../base/features.js';
import type { DebugLedger } from './debug-overlay-ledger.js';
import type { WarVideoPlayer } from './war-video-player.js';

export type WarVideoDebugMetric =
  'fps' | 'resources' | 'modules' | 'profiles' | 'timings';

export const DEBUG_METRICS: readonly WarVideoDebugMetric[] = Object.freeze([
  'fps',
  'resources',
  'modules',
  'profiles',
  'timings',
]);

interface Sample {
  renders: number;
  sampled: number;
  /** When the rows were last read; null before the first time. */
  drawnAt: number | null;
  lastEvent: string;
  isWaiting: boolean;
  /** Less than half of the player is on screen. */
  isOffscreen: boolean;
  askedAt: number;
  startMs: number | null;
  waitedAt: number;
  waitMs: number | null;
}

const createSample = (): Sample => ({
  renders: 0,
  sampled: 0,
  drawnAt: null,
  lastEvent: 'none',
  isWaiting: false,
  isOffscreen: false,
  askedAt: 0,
  startMs: null,
  waitedAt: 0,
  waitMs: null,
});

function applyEvent(sample: Sample, type: string): void {
  sample.lastEvent = type.replace('war-', '');
  const now = performance.now();
  if (type === 'war-play') sample.askedAt = now;
  if (type === 'war-waiting') sample.waitedAt = now;
  if (type === 'war-playing') {
    if (sample.askedAt) sample.startMs = Math.round(now - sample.askedAt);
    if (sample.waitedAt) sample.waitMs = Math.round(now - sample.waitedAt);
    sample.askedAt = sample.waitedAt = 0;
  }
  sample.isWaiting = type === 'war-waiting';
}

const EVENTS = [
  'war-play',
  'war-playing',
  'war-pause',
  'war-ended',
  'war-waiting',
  'war-seeked',
  'war-timeupdate',
];

function applyRenderWatch(
  player: WarVideoPlayer,
  ledger: DebugLedger,
  sample: Sample,
): void {
  const controller = { hostUpdated: () => void (sample.renders += 1) };
  player.addController(controller);
  ledger.track('controllers', () => player.removeController(controller));
  for (const type of EVENTS) {
    const listen = () => applyEvent(sample, type);
    player.addEventListener(type, listen);
    ledger.track('listeners', () => player.removeEventListener(type, listen));
  }
}

function applyVisibilityWatch(
  player: WarVideoPlayer,
  ledger: DebugLedger,
  sample: Sample,
): void {
  if (typeof IntersectionObserver === 'undefined') return;
  const observer = new IntersectionObserver(
    (entries) => {
      sample.isOffscreen = entries.at(-1)!.intersectionRatio < 0.5;
    },
    { threshold: [0, 0.5] },
  );
  observer.observe(player);
  ledger.track('observers', () => observer.disconnect());
}

function getState(player: WarVideoPlayer, sample: Sample): string {
  const media = player.media;
  if (media && !media.paused) return sample.isWaiting ? 'waiting' : 'playing';
  return sample.isOffscreen ? 'suspended' : 'paused';
}

function getModules(player: WarVideoPlayer): string {
  const features = (player.constructor as typeof WarVideoPlayer).features;
  const loaded = Object.keys(features ?? {}).filter((name) =>
    featureModule(player, name),
  );
  return loaded.join(', ') || 'none';
}

function getProfiles(player: WarVideoPlayer, isSimulated: boolean): string {
  const { connection } = navigator as { connection?: { saveData?: boolean } };
  const saver = isSimulated ? 'simulated' : connection?.saveData ? 'on' : 'off';
  const isReduced = globalThis.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  return `data saver ${saver}, reduced motion ${isReduced ? 'on' : 'off'}, preload ${player.preload}`;
}

function getResources(player: WarVideoPlayer): string {
  const { disposables } = player as unknown as { disposables: Set<unknown> };
  const media = player.media;
  const sources = media?.querySelectorAll('source, track').length ?? 0;
  return `cleanups ${disposables.size}, media children ${sources}`;
}

const formatMs = (value: number | null) =>
  value === null ? 'n/a' : `${value} ms`;

/** Renders per second over the real time since the last read; 0 at first. */
function getRenderRate(sample: Sample): number {
  const now = performance.now();
  const count = sample.renders - sample.sampled;
  const elapsed = sample.drawnAt === null ? 0 : now - sample.drawnAt;
  sample.sampled = sample.renders;
  sample.drawnAt = now;
  return elapsed > 0 ? Math.round((count * 1000) / elapsed) : 0;
}

/** Starts watching; `readRows` returns one line per metric, state first. */
export function createProbe(player: WarVideoPlayer, ledger: DebugLedger) {
  const sample = createSample();
  applyRenderWatch(player, ledger, sample);
  applyVisibilityWatch(player, ledger, sample);
  return {
    readRows(
      metrics: readonly WarVideoDebugMetric[],
      isSimulated: boolean,
    ): [string, string][] {
      const rate = getRenderRate(sample);
      const rows: Record<WarVideoDebugMetric, () => string> = {
        fps: () =>
          `${rate} renders/s, ${sample.renders} total, last event ${sample.lastEvent}`,
        resources: () => getResources(player),
        modules: () => getModules(player),
        profiles: () => getProfiles(player, isSimulated),
        timings: () =>
          `start ${formatMs(sample.startMs)}, last wait ${formatMs(sample.waitMs)}`,
      };
      return [
        ['state', getState(player, sample)],
        ...metrics.map((name): [string, string] => [name, rows[name]()]),
      ];
    },
  };
}
