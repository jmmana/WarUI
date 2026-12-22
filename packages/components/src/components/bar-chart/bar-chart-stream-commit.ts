import type {
  WarBarChartRace,
  WarBarChartRecord,
} from './bar-chart-stream-types.js';
import { between, standings } from './bar-chart-stream-rules.js';
import type { StreamController } from './bar-chart-stream.js';

/** Computes the race. */
export function computeRace(
  c: StreamController,
  from: WarBarChartRecord[],
  to: WarBarChartRecord[],
  race: WarBarChartRace,
): void {
  cancelAnimationFrame(c.tween);
  const duration = race.frameDurationMs ?? 500;
  const start = performance.now();
  const step = () => {
    const share = Math.min(1, (performance.now() - start) / duration);
    c.show(between(from, to, share, c.key, c.host.numericFields));
    if (share < 1) c.tween = requestAnimationFrame(step);
  };
  step();
}

/** Measures the render. */
export function measureRender(
  c: StreamController,
  renderMs: number,
  coalesced: number,
): void {
  const render = c.host.liveRender ?? {};
  c.host.emit('render-committed', { coalesced });
  const adaptive = render.adaptive;
  if (adaptive?.enabled) {
    const target = adaptive.targetFrameMs ?? 16;
    const base = render.throttleMs ?? 100;
    c.throttle =
      renderMs > target
        ? Math.min(
            adaptive.maxThrottleMs ?? 1000,
            Math.max(base, c.throttle) * 2,
          )
        : Math.max(base, c.throttle / 2);
  }
  if (render.stats)
    c.host.emit('render-stats', {
      renderMs,
      coalesced,
      throttleMs: c.throttle || render.throttleMs || 0,
      droppedFrames: Math.floor(renderMs / 16.7),
    });
}

/** Computes the rows. */
export function computeRows(
  c: StreamController,
  rows: WarBarChartRecord[],
  race: WarBarChartRace,
): WarBarChartRecord[] {
  const next = standings(rows, race, c.key, c.host.numericFields);
  const names = next.map((r) => String(r[c.key]));
  const before = c.order;
  c.order = names;
  if (!before.length || before.join() === names.join()) return next;
  c.host.emit('rank-changed', { order: names, previous: before });
  const entered = names.filter((n) => !before.includes(n));
  const exited = before.filter((n) => !names.includes(n));
  if (entered.length) c.host.emit('entered', { keys: entered });
  if (exited.length) c.host.emit('exited', { keys: exited });
  if (before[0] !== names[0]) c.say('leaderChange');
  else if (entered.length) c.say('topNChange');
  return next;
}

/** Emits the live. */
export function emitLive(
  c: StreamController,
  type: 'leaderChange' | 'topNChange' | 'append',
): void {
  const options = c.host.liveOptions?.announce;
  if (!options?.enabled || type !== (options.on ?? 'leaderChange')) return;
  const now = Date.now();
  if (now - c.announcedAt < (options.minIntervalMs ?? 3000)) return;
  c.announcedAt = now;
  const leader = c.order[0] ?? '';
  c.host.announce(
    options.formatter?.({ type, leader }) ??
      (type === 'append' ? 'New data received' : `${leader} now leads`),
  );
}

/** Renders the rows. */
export function renderRows(
  c: StreamController,
  rows: WarBarChartRecord[],
): void {
  if (c.host.race?.periodField)
    c.period = (c.latest ?? rows)[0]?.[c.host.race.periodField];
  c.host.data = rows;
  // `latest` keeps rows that the race cut off.
  c.shown = rows;
}

/** Renders the latest state now. */
export function renderLatestState(c: StreamController): void {
  clearTimeout(c.timer);
  c.timer = undefined;
  c.waitStart = 0;
  const rows = c.rows();
  const race = c.host.race;
  const next = race ? c.rank(rows, race) : rows;
  c.lastCommit = Date.now();
  const started = performance.now();
  const coalesced = c.updates;
  c.updates = 0;
  if (race?.interpolate && !c.reduced && Array.isArray(c.host.data))
    c.interpolate(c.host.data as WarBarChartRecord[], next, race);
  else c.show(next);
  void c.host.updateComplete.then(() =>
    c.measure(performance.now() - started, coalesced),
  );
}
