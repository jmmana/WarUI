import type { WarGauge } from '@warlockcode/warui';
import { defineViz, type VizContext, type VizDemo } from './viz-example.js';

export { check, choice } from './viz-example.js';

export const entry = '@warlockcode/warui/components/gauge/war-gauge';

export const gauge = defineViz<WarGauge>({
  tag: 'war-gauge',
  name: 'WarGauge',
  blazorJson: [
    'rings',
    'ranges',
    'markers',
    'gradientStops',
    'thresholds',
    'formatOptions',
    'deltaFormat',
    'messages',
    'size',
  ],
  events: [
    'war-change',
    'war-range-change',
    'war-threshold-crossed',
    'war-activate',
    'war-out-of-range',
  ],
  load: () => import('@warlockcode/warui/components/gauge/war-gauge'),
  defaults: { value: 68, label: 'Load' },
});

export type Context = VizContext<WarGauge>;
export type Demo = VizDemo<WarGauge>;

export const zones = [
  { start: 0, end: 50, color: 'var(--war-color-success)', label: 'Normal' },
  { start: 50, end: 80, color: 'var(--war-color-warning)', label: 'High' },
  { start: 80, end: 100, color: 'var(--war-color-danger)', label: 'Critical' },
];

export const levels = (name = 'value', initial = '68') => ({
  name,
  label: 'Value',
  kind: 'select' as const,
  default: initial,
  options: ['0', '25', '45', '68', '90', '100'],
});

export const part = (element: WarGauge, name: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);

export const base = (element: WarGauge) => part(element, 'base')!;

export const key = (element: WarGauge, name: string) =>
  base(element).dispatchEvent(
    new KeyboardEvent('keydown', { key: name, cancelable: true }),
  );

/** A panel that shows `read()` now, after each render step and on events. */
export function watch(
  { element, panel }: Context,
  label: string,
  read: () => unknown,
  events: readonly string[] = [],
): () => void {
  const out = panel(label);
  const update = () => {
    out.textContent = String(read());
  };
  for (const name of ['war-input', 'war-change', ...events])
    element.addEventListener(
      name,
      () => void element.updateComplete.then(update),
    );
  void element.updateComplete.then(update);
  return update;
}

/** Buttons that set the value of the element. */
export function setters(
  { element, button }: Context,
  ...values: number[]
): void {
  for (const value of values)
    button(`Set ${value}`, () => (element.value = value));
}

/** The text inside the live region. */
export const spoken = (element: WarGauge) =>
  element.shadowRoot!.querySelector('[role="status"]')!.textContent!.trim();
