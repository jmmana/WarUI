import { registerDataViewFeatures } from './features.js';
import type { WarDataViewA11y } from './a11ynames.js';

interface MotionHost extends HTMLElement {
  a11y?: WarDataViewA11y;
  readonly shadowRoot: ShadowRoot | null;
}

const listeners = new WeakMap<object, () => void>();
const warned = new WeakSet<object>();

export const MOTION_CSS = `
:host([data-reduced-motion]) *,:host([data-reduced-motion]) *::before,:host([data-reduced-motion]) *::after{
  animation-duration:0.01ms !important;animation-iteration-count:1 !important;
  transition-duration:0.01ms !important;scroll-behavior:auto !important;
}
:host([data-reduced-motion]) [data-skeleton],:host([data-reduced-motion]) [part~='skeleton']{animation:none !important}
`;

const query = (): MediaQueryList | undefined =>
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

/** True when motion must be suppressed for this view. */
export function isReducedMotion(host: MotionHost): boolean {
  const mode = host.a11y?.reducedMotion ?? 'system';
  if (mode === 'always') return true;
  if (mode === 'never') return false;
  return query()?.matches ?? false;
}

/** scrollIntoView/scrollTo behavior honouring the preference. */
export const scrollBehaviorFor = (host: MotionHost): ScrollBehavior =>
  isReducedMotion(host) ? 'auto' : 'smooth';

function apply(host: MotionHost): void {
  host.toggleAttribute('data-reduced-motion', isReducedMotion(host));
  host.style.setProperty(
    '--war-motion-duration',
    isReducedMotion(host) ? '0ms' : '',
  );
  if (host.a11y?.reducedMotion === 'never' && !warned.has(host)) {
    warned.add(host);
    console.info(
      'WarDataView: reducedMotion "never" ignores the OS preference; vestibular users may be affected.',
    );
  }
}

export function syncMotion(host: MotionHost): void {
  const root = host.shadowRoot;
  if (root && !root.querySelector('style[data-war-motion]')) {
    const style = document.createElement('style');
    style.setAttribute('data-war-motion', '');
    style.textContent = MOTION_CSS;
    root.append(style);
  }
  if (!listeners.has(host)) {
    const media = query();
    const on = (): void => apply(host);
    media?.addEventListener?.('change', on);
    listeners.set(host, on);
  }
  apply(host);
}

registerDataViewFeatures({ syncMotion: syncMotion });
