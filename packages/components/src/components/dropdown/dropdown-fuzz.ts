import type { WarDropdown } from './war-dropdown.js';

/** Named states for screenshot and accessibility checks. */
export const referenceStates: readonly {
  name: string;
  props: Partial<Record<string, unknown>>;
}[] = [
  { name: 'closed', props: {} },
  { name: 'open', props: { open: true } },
  { name: 'disabled', props: { disabled: true } },
  { name: 'busy', props: { busy: true } },
  { name: 'searchable', props: { open: true, searchable: true } },
  { name: 'multiple', props: { open: true, multiple: true } },
  { name: 'columns', props: { open: true, columns: 2 } },
];

export interface FuzzResult {
  ok: boolean;
  seed: number;
  steps: number;
  failure?: { step: number; action: string; reason: string };
  trace: string[];
}

const mulberry32 = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End', 'Escape', 'Enter', 'a'];

/** Drives keys and open/close paths from a seed; the same seed replays the same run. Local only. */
export async function fuzz(
  drop: WarDropdown,
  seed: number,
  steps = 50,
): Promise<FuzzResult> {
  const next = mulberry32(seed);
  const trace: string[] = [];
  for (let step = 0; step < steps; step++) {
    const roll = next();
    let action: string;
    if (roll < 0.2) {
      action = 'show';
      await drop.show('api');
    } else if (roll < 0.3) {
      action = 'hide';
      await drop.hide('api');
    } else {
      const key = KEYS[Math.floor(next() * KEYS.length)]!;
      action = `key ${key}`;
      const target =
        drop.shadowRoot?.querySelector('[part="body"] div') ?? drop;
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
      );
    }
    await drop.updateComplete;
    trace.push(action);
    const trigger = drop.triggerElement();
    const expanded = trigger?.getAttribute('aria-expanded');
    let reason = '';
    if (
      expanded !== undefined &&
      expanded !== null &&
      expanded !== String(drop.open)
    )
      reason = `aria-expanded ${expanded} differs from open ${drop.open}`;
    else if (drop.shadowRoot!.querySelectorAll('[data-active]').length > 1)
      reason = 'more than one active item';
    if (reason)
      return {
        ok: false,
        seed,
        steps,
        failure: { step, action, reason },
        trace,
      };
  }
  return { ok: true, seed, steps, trace };
}
