import { extent } from './sparkline-core.js';
import type { WarSparklinePointDetail } from './sparkline-types.js';
import type { SparklineHost } from './sparkline-host.js';
import type { WarSparkline } from './war-sparkline.js';

/** Executes nearest for WarSparkline. */
export function nearest(host: SparklineHost, event: { clientX: number; clientY: number }): number {
  const plot = host.renderRoot.querySelector('[part="plot"]')!;
  const rect = plot.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / (rect.width || 1)) * host.boxWidth;
  const y =
    ((event.clientY - rect.top) / (rect.height || 1)) * host.boxHeight;
  let best = -1;
  let distance = Infinity;
  for (const map of host.scene.positions)
    for (const [i, at] of map) {
      const d =
        host.type === 'pie'
          ? Math.hypot(at.x - x, at.y - y)
          : Math.abs(at.x - x);
      if (d < distance) {
        distance = d;
        best = i;
      }
    }
  return best;
}

/** Executes engage for WarSparkline. */
export function engage(host: SparklineHost): void {
  host.interacting = true;
}

/** Executes leave for WarSparkline. */
export function leave(host: SparklineHost, source: 'pointer' | 'keyboard' | 'touch'): void {
  host.interacting = false;
  host.setActive(-1, source);
  host.resume();
}

/** Handles onMove callback for WarSparkline. */
export function onMove(host: SparklineHost, event: PointerEvent): void {
  const touch = event.pointerType === 'touch';
  if (!host.triggers(touch ? 'tap' : 'hover')) return;
  if (
    touch &&
    !(event.target as Element).hasPointerCapture?.(event.pointerId)
  )
    return;
  host.engage();
  host.setActive(host.nearest(event), touch ? 'touch' : 'pointer');
}

/** Handles onDown callback for WarSparkline. */
export function onDown(host: SparklineHost, event: PointerEvent): void {
  if (event.pointerType !== 'touch' || !host.triggers('tap')) return;
  const plot = event.currentTarget as HTMLElement;
  plot.setPointerCapture?.(event.pointerId);
  plot.classList.add('scrubbing');
  host.engage();
  host.setActive(host.nearest(event), 'touch');
}

/** Handles onUp callback for WarSparkline. */
export function onUp(host: SparklineHost, event: PointerEvent): void {
  if (event.pointerType !== 'touch') return;
  (event.currentTarget as HTMLElement).classList.remove('scrubbing');
  host.interacting = false;
  host.resume();
  clearTimeout(host.tipTimer);
  if (host.tooltipDismiss >= 0)
    host.tipTimer = setTimeout(
      () => host.setActive(-1, 'touch'),
      host.tooltipDismiss || 1500,
    );
}

/** Handles onClick callback for WarSparkline. */
export function onClick(host: SparklineHost, event: MouseEvent): void {
  if (!host.interactive) return;
  const index = host.nearest(event);
  const plot = host.renderRoot.querySelector('[part="plot"]')!;
  const rect = plot.getBoundingClientRect();
  const at = host.scene.positions.find((m) => m.has(index))?.get(index);
  const x = ((event.clientX - rect.left) / (rect.width || 1)) * host.boxWidth;
  const reach = Math.max(8, host.boxWidth / Math.max(1, host.count) / 2);
  const detail = host.detail(index);
  if (!at || !detail || Math.abs(at.x - x) > reach)
    host.emit('background-click', null);
  else host.emit<WarSparklinePointDetail>('point-click', detail);
}

/** Executes onKey for WarSparkline. */
export function onKey(host: SparklineHost, event: KeyboardEvent): void {
  if (!host.interactive || !host.focusable || event.defaultPrevented) return;
  const rtl =
    host.keyDirection === 'rtl' ||
    (host.keyDirection === 'auto' && host.mirrored);
  const count = host.count;
  const step = (delta: number) => {
    const from = host.activeIndex < 0 ? count - 1 : host.activeIndex;
    const next = from + delta;
    return host.wrap
      ? (next + count) % count
      : Math.max(0, Math.min(count - 1, next));
  };
  let next: number;
  if (event.key === 'ArrowRight') next = step(rtl ? -1 : 1);
  else if (event.key === 'ArrowLeft') next = step(rtl ? 1 : -1);
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = count - 1;
  else if (event.key === 'Escape') {
    host.tip = null;
    return;
  } else if (event.key === 'Enter' || event.key === ' ') {
    const detail = host.detail(host.activeIndex);
    if (detail) host.emit<WarSparklinePointDetail>('point-click', detail);
    event.preventDefault();
    return;
  } else return;
  event.preventDefault();
  host.engage();
  host.setActive(next, 'keyboard');
}

/** Executes showTable for WarSparkline. */
export function showTable(host: SparklineHost, show = true): void {
  host.tableView = show;
}

/** Executes play for WarSparkline. */
export async function play(host: SparklineHost): Promise<number> {
  host.stop();
  const values = (host.model[0]?.points ?? []).flatMap((p) =>
    p.y === null ? [] : [p.y],
  );
  const Context = host.ownerDocument.defaultView?.AudioContext;
  if (!values.length || !Context) return 0;
  const context = (host.audio = new Context());
  const [low, high] = extent(values);
  const [from, to] = host.sonifyRange;
  const step = 1 / Math.max(1, host.sonifySpeed);
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  gain.gain.value = 0.1;
  oscillator.connect(gain).connect(context.destination);
  values.forEach((value, i) =>
    oscillator.frequency.setValueAtTime(
      from + ((value - low) / (high - low || 1)) * (to - from),
      context.currentTime + i * step,
    ),
  );
  oscillator.start();
  oscillator.stop(context.currentTime + values.length * step);
  oscillator.onended = () => {
    if (host.audio === context) host.stop();
  };
  await context.resume();
  return values.length;
}

/** Executes stop for WarSparkline. */
export function stop(host: SparklineHost): void {
  const audio = host.audio;
  host.audio = undefined;
  void audio?.close().catch(() => {});
}
