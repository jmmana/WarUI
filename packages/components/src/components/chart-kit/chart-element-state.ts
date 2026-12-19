import { themes } from '@warlockcode/warui-themes';
import type { PropertyValues } from 'lit';
import type { WarChartMark, WarChartState } from './chart-types.js';
import type { ChartElementHost } from './chart-element-host.js';
import type { WarChartElement } from './chart-element.js';

/** Executes say for WarChartElement. */
export function say(host: ChartElementHost, message: string): void {
  host.announcement = message;
}

/** Executes toggleItem for WarChartElement. */
export function toggleItem(host: ChartElementHost, key: string, show = host.hiddenKeys.includes(key)): void {
  if (
    !host.emit('legend-toggle', { key, visible: show }, { cancelable: true })
  )
    return;
  host.hiddenKeys = show
    ? host.hiddenKeys.filter((k) => k !== key)
    : [...host.hiddenKeys, key];
  host.say(
    (show ? host.text.shown : host.text.hidden).replace('{label}', key),
  );
}

/** Executes select for WarChartElement. */
export function select(host: ChartElementHost, key: string, extend = false): void {
  if (host.selectionMode === 'none') return;
  let next: string[];
  const multiple = host.selectionMode === 'multiple';
  if (multiple && extend && host.anchor) {
    const keys = host.visible().map((m) => m.key);
    const [a, b] = [keys.indexOf(host.anchor), keys.indexOf(key)].sort(
      (x, y) => x - y,
    );
    next = [...new Set([...host.selected, ...keys.slice(a, b! + 1)])];
  } else {
    host.anchor = key;
    next = host.selected.includes(key)
      ? host.selected.filter((k) => k !== key)
      : multiple
        ? [...host.selected, key]
        : [key];
  }
  host.setSelection(next);
}

/** Executes setSelection for WarChartElement. */
export function setSelection(host: ChartElementHost, keys: string[]): void {
  host.selected = keys;
  host.say(
    keys.length
      ? host.text.selected.replace('{label}', keys.join(', '))
      : host.text.cleared,
  );
  host.emit('selection-change', {
    selected: keys,
    items: host.marks
      .filter((m) => keys.includes(m.key))
      .map((m) => host.detail(m)),
  });
}

/** Executes clearSelection for WarChartElement. */
export function clearSelection(host: ChartElementHost): void {
  if (host.selected.length) host.setSelection([]);
}

/** Executes drillDown for WarChartElement. */
export function drillDown(host: ChartElementHost, key: string): boolean {
  const children = host.marks.find((m) => m.key === key)?.children;
  if (!children?.length) return false;
  const path = [...host.drillPath, key];
  host.opened.set(path.join('\n'), children);
  host.goTo(path);
  return true;
}

/** Executes drillUp for WarChartElement. */
export function drillUp(host: ChartElementHost): void {
  if (host.drillPath.length) host.goTo(host.drillPath.slice(0, -1));
}

/** Executes goTo for WarChartElement. */
export function goTo(host: ChartElementHost, path: string[]): void {
  host.drillPath = path;
  host.tip = null;
  host.focusKey = '';
  host.say(path.at(-1) ?? host.text.all);
  host.emit('drill', { path });
}

/** Executes focusItem for WarChartElement. */
export function focusItem(host: ChartElementHost, key: string): void {
  host.focusKey = key;
  void host.updateComplete.then(() =>
    host.markNode(key)?.focus({ preventScroll: false }),
  );
}

/** Executes getState for WarChartElement. */
export function getState(host: ChartElementHost): WarChartState {
  return {
    hidden: [...host.hiddenKeys],
    selected: [...host.selected],
    path: [...host.drillPath],
    frame: host.frame,
  };
}

/** Executes setState for WarChartElement. */
export function setState(host: ChartElementHost, state: Partial<WarChartState>): void {
  if (state.hidden) host.hiddenKeys = [...state.hidden];
  if (state.selected) host.selected = [...state.selected];
  if (state.path) host.drillPath = [...state.path];
  if (state.frame !== undefined) host.frame = state.frame;
}

/** Executes play for WarChartElement. */
export function play(host: ChartElementHost): void {
  if (host.timer || !host.frames?.length) return;
  host.playing = true;
  host.timer = setInterval(() => {
    host.showFrame((host.frame + 1) % host.frames!.length);
  }, host.frameDuration);
}

/** Executes pause for WarChartElement. */
export function pause(host: ChartElementHost): void {
  clearInterval(host.timer);
  host.timer = undefined;
  host.playing = false;
}

/** Executes showFrame for WarChartElement. */
export function showFrame(host: ChartElementHost, frame: number): void {
  host.frame = frame;
  host.emit('frame-change', { frame, label: host.frames?.[frame]?.label });
}

/** Executes whenIdle for WarChartElement. */
export async function whenIdle(host: ChartElementHost): Promise<void> {
  await host.updateComplete;
  if (host.progress < 1)
    await new Promise<void>((resolve) => host.idle.push(resolve));
  await host.updateComplete;
}

/** Executes settle for WarChartElement. */
export function settle(host: ChartElementHost): void {
  cancelAnimationFrame?.(host.frameId);
  host.progress = 1;
  for (const resolve of host.idle.splice(0)) resolve();
}

/** Computes moves for WarChartElement. */
export function moves(host: ChartElementHost): boolean {
  return (
    !host.noAnimation &&
    host.duration > 0 &&
    typeof requestAnimationFrame === 'function' &&
    !host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches
  );
}

/** Executes tween for WarChartElement. */
export function tween(host: ChartElementHost): void {
  const start = performance.now();
  cancelAnimationFrame(host.frameId);
  host.progress = 0;
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - start) / host.duration));
    if (t >= 1) return host.settle();
    host.progress = t;
    host.frameId = requestAnimationFrame(step);
  };
  host.frameId = requestAnimationFrame(step);
}

/** Executes shownValue for WarChartElement. */
export function shownValue(host: ChartElementHost, mark: WarChartMark): number {
  const from = host.previous.get(mark.key);
  if (from === undefined || host.progress >= 1) return mark.value;
  const eased = 1 - (1 - host.progress) ** 3;
  return from + (mark.value - from) * eased;
}

/** Executes willUpdate for WarChartElement. */
export function willUpdate(host: ChartElementHost, changed: PropertyValues): void {
  if (changed.has('source') && host.source) void host.reload();
  if (changed.has('source') && !host.source) host.sourceData = undefined;
  if (changed.has('data') && changed.get('data') !== undefined)
    host.drillPath = [];
  if (changed.has('theme')) host.applyTheme();
  if (changed.has('lineHeight')) {
    if (host.lineHeight)
      host.style.setProperty(
        '--war-chart-line-height',
        String(host.lineHeight),
      );
    else host.style.removeProperty('--war-chart-line-height');
  }
  if (changed.has('lazy') && !host.lazy && host.isConnected)
    void host.loadFeature().catch(() => undefined);
  try {
    host.marks = host.buildMarks(host.records());
    host.failure = '';
  } catch (error) {
    host.marks = [];
    host.failure = String(error);
    host.emit('data-error', { message: host.failure });
  }
  const values = new Map(host.marks.map((m) => [m.key, m.value]));
  const differs = [...values].some(
    ([key, value]) =>
      host.target.has(key) && !Object.is(host.target.get(key), value),
  );
  if (differs) {
    host.previous = host.target;
    if (host.moves) host.tween();
  }
  host.target = values;
}

/** Executes applyTheme for WarChartElement. */
export function applyTheme(host: ChartElementHost): void {
  for (const name of host.appliedTheme) host.style.removeProperty(name);
  host.appliedTheme = [];
  const dark = host.ownerDocument.defaultView?.matchMedia?.(
    '(prefers-color-scheme: dark)',
  ).matches;
  const name = host.theme === 'auto' ? (dark ? 'dark' : 'light') : host.theme;
  const palette = (themes as Record<string, Record<string, string>>)[name];
  for (const [key, value] of Object.entries(palette ?? {})) {
    host.style.setProperty(`--war-color-${key}`, value);
    host.appliedTheme.push(`--war-color-${key}`);
  }
  if (host.hasUpdated) host.emit('theme-change', { theme: name });
}
