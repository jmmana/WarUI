/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import { fromRatio } from '../gauge-core.js';

type Host = Record<string, any>;

function pointValue(host: Host, event: PointerEvent): number {
  const drawing = host.renderRoot.querySelector('svg')!;
  const box = drawing.getBoundingClientRect();
  const geometry = host.geometry();
  const view = geometry.view;
  const x = view.x + ((event.clientX - box.left) / box.width) * view.width;
  const y = view.y + ((event.clientY - box.top) / box.height) * view.height;
  return fromRatio(geometry.ratioAt(x, y), host.domain);
}

export function down(host: Host, event: PointerEvent): void {
  if (!host.editable || event.button > 0) return;
  event.preventDefault();
  const plot = event.currentTarget as HTMLElement;
  try {
    plot.setPointerCapture?.(event.pointerId);
  } catch {
    // The pointer is already gone.
  }
  host.renderRoot.querySelector('[part~="base"]')?.focus();
  host.dragStart = host.value;
  host.commit(pointValue(host, event), 'input');
}

export function move(host: Host, event: PointerEvent): void {
  if (host.dragStart !== undefined)
    host.commit(pointValue(host, event), 'input');
}

export function up(host: Host): void {
  if (host.dragStart === undefined) return;
  const moved = host.dragStart !== host.value;
  host.dragStart = undefined;
  if (moved) host.emit('change', { value: host.value });
}

/** Arrow, page, home and end keys on an editable gauge. */
export function key(host: Host, event: KeyboardEvent): void {
  if (!host.editable) return;
  const rtl = host.direction === 'rtl';
  const { min, max } = host.domain;
  const current = host.value ?? min;
  const steps: Record<string, number> = {
    ArrowUp: current + host.step,
    ArrowDown: current - host.step,
    ArrowRight: current + (rtl ? -host.step : host.step),
    ArrowLeft: current - (rtl ? -host.step : host.step),
    PageUp: current + host.largeStep,
    PageDown: current - host.largeStep,
    Home: min,
    End: max,
  };
  const next = steps[event.key];
  if (next === undefined) return;
  event.preventDefault();
  host.commit(next, 'change');
}
