import type { WarAccordion } from './war-accordion.js';

export interface WarAccordionVisualVariant {
  id: string;
  theme: 'light' | 'dark' | 'high-contrast';
  density: 'compact' | 'comfortable' | 'spacious';
  state: 'collapsed' | 'expanded' | 'focus-visible' | 'disabled';
  dir: 'ltr' | 'rtl';
  forcedColors: boolean;
}

export type WarAccordionVisualFilter = Partial<
  Omit<WarAccordionVisualVariant, 'id'>
>;


/** Every documented combination; forced-colors is captured only for the high-contrast theme (Chromium). */
export function getAccordionVisualMatrix(
  filter: WarAccordionVisualFilter = {},
): WarAccordionVisualVariant[] {
  const out: WarAccordionVisualVariant[] = [];
  for (const theme of ['light', 'dark', 'high-contrast'] as const)
    for (const density of ['compact', 'comfortable', 'spacious'] as const)
      for (const state of ['collapsed', 'expanded', 'focus-visible', 'disabled'] as const)
        for (const dir of ['ltr', 'rtl'] as const)
          for (const forcedColors of theme === 'high-contrast' ? [false, true] : [false]) {
            const variant = { theme, density, state, dir, forcedColors };
            if (Object.entries(filter).every(([k, v]) => variant[k as keyof typeof variant] === v))
              out.push({ id: [theme, density, state, dir, forcedColors ? 'forced' : ''].filter(Boolean).join('-'), ...variant });
          }
  return out;
}


/** Applies a variant to a live accordion so it can be rendered next to its baseline. */
export function applyVisualVariant(accordion: WarAccordion, variant: WarAccordionVisualVariant): void {
  accordion.dir = variant.dir;
  accordion.density = variant.density;
  accordion.setAttribute('data-theme', variant.theme);
  accordion.toggleAttribute('data-forced-colors', variant.forcedColors);
  accordion.testMode = true;
  const first = accordion.getItems()[0];
  if (!first) return;
  first.disabled = variant.state === 'disabled';
  if (variant.state === 'expanded') accordion.open(first.value);
  if (variant.state === 'focus-visible')
    first.shadowRoot?.querySelector<HTMLElement>('[part=trigger]')?.focus();
}


export const WAR_ACCORDION_VISUAL_THRESHOLD = 0.01;

export interface WarAccordionPixelDiff {
  /** Fraction of differing pixels, 0..1. */
  ratio: number;
  differing: number;
  pass: boolean;
}


/** Compares two RGBA buffers; a pixel differs when any channel moves by more than `channelTolerance`. */
export function getDiffBaseline(
  baseline: ArrayLike<number>,
  live: ArrayLike<number>,
  { threshold = WAR_ACCORDION_VISUAL_THRESHOLD, channelTolerance = 2 } = {},
): WarAccordionPixelDiff {
  if (baseline.length !== live.length)
    return { ratio: 1, differing: Math.ceil(Math.max(baseline.length, live.length) / 4), pass: false };
  let differing = 0;
  for (let i = 0; i < baseline.length; i += 4)
    for (let c = 0; c < 4; c += 1)
      if (Math.abs(baseline[i + c]! - live[i + c]!) > channelTolerance) {
        differing += 1;
        break;
      }
  const total = baseline.length / 4 || 1;
  const ratio = differing / total;
  return { ratio, differing, pass: ratio <= threshold };
}
export { getAccordionVisualMatrix as accordionVisualMatrix };
export { getDiffBaseline as diffBaseline };
