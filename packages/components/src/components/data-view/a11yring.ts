import { registerDataViewFeatures } from './features.js';

type Key = string | number;

interface RingHost extends HTMLElement {
  a11y?: {
    stickyOffsetTop?: number;
    scrollPadding?: number;
    warnings?: boolean;
  };
  readonly shadowRoot: ShadowRoot | null;
}

const installed = new WeakSet<object>();
const warned = new WeakSet<object>();

/** Focus ring styling: tokens, dual-tone ring, no clipping. */
export const RING_CSS = `
[data-war-row]:focus,[data-war-container]:focus,[part='empty']:focus{outline:none}
[data-war-row]:focus-visible,[data-war-container]:focus-visible,[part='empty']:focus-visible,button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,[tabindex]:focus-visible{
  outline:var(--war-focus-ring-width,2px) solid var(--war-focus-ring-color,var(--war-color-focus-ring,var(--war-color-focus)));
  outline-offset:var(--war-focus-ring-offset,2px);
  box-shadow:0 0 0 calc(var(--war-focus-ring-offset,2px) + var(--war-focus-ring-width,2px)) var(--war-focus-ring-inner,var(--war-color-surface));
}
:host{overflow:visible}
[data-war-container]{padding:calc(var(--war-focus-ring-offset,2px) + var(--war-focus-ring-width,2px) * 2)}
`;

/** WCAG relative luminance of an sRGB hex/rgb string, or undefined. */
function luminance(color: string): number | undefined {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  let rgb: number[] | undefined;
  if (hex) {
    const h =
      hex[1]!.length === 3 ? [...hex[1]!].map((c) => c + c).join('') : hex[1]!;
    rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  } else {
    const m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(color.trim());
    if (m) rgb = [Number(m[1]), Number(m[2]), Number(m[3])];
  }
  if (!rgb) return undefined;
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two colours; undefined if either is unparseable. */
export function contrastRatio(a: string, b: string): number | undefined {
  const la = luminance(a);
  const lb = luminance(b);
  if (la === undefined || lb === undefined) return undefined;
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** Dev warning when a custom ring colour is below 3:1 against a background. */
export function checkRingContrast(
  host: object,
  ring: string,
  background: string,
): number | undefined {
  const ratio = contrastRatio(ring, background);
  if (ratio !== undefined && ratio < 3 && !warned.has(host)) {
    warned.add(host);
    console.warn(
      `WarDataView: focus ring contrast ${ratio.toFixed(2)}:1 is below the 3:1 minimum (WCAG 1.4.11).`,
    );
  }
  return ratio;
}

function install(host: RingHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  const root = host.shadowRoot;
  if (root && !root.querySelector('style[data-war-ring]')) {
    const style = document.createElement('style');
    style.setAttribute('data-war-ring', '');
    style.textContent = RING_CSS;
    root.append(style);
  }
  host.addEventListener('focusin', (event) => {
    const row = (event.composedPath() as HTMLElement[]).find(
      (el) => el instanceof HTMLElement && el.matches?.('[data-war-row]'),
    );
    if (!row) return;
    const options = host.a11y;
    const offset = Math.max(0, Number(options?.stickyOffsetTop) || 0);
    const padding = Math.max(0, Number(options?.scrollPadding) || 0);
    const total = offset + padding;
    row.style.setProperty('scroll-margin-block-start', `${total}px`);
    row.style.setProperty('scroll-margin-block-end', `${padding}px`);
    if (total > 0) {
      const top = row.getBoundingClientRect?.().top ?? 0;
      if (top < total) row.scrollIntoView?.({ block: 'nearest' });
    }
  });
}

export function syncRing(host: RingHost): void {
  install(host);
  const custom = host.style.getPropertyValue('--war-focus-ring-color');
  if (custom && host.a11y?.warnings !== false) {
    const surface = host.style.getPropertyValue('--war-color-surface');
    if (surface) checkRingContrast(host, custom, surface);
  }
}

export type { Key };
registerDataViewFeatures({ syncRing: syncRing });
