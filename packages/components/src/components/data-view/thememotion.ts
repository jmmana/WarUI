import { layerCss } from './themelayers.js';
import { registerDataViewFeatures } from './features.js';
import type { WarDataViewTheme } from './themetokens.js';

interface MotionHost extends HTMLElement {
  theme?: WarDataViewTheme;
  readonly shadowRoot: ShadowRoot | null;
}

export const EASING_PRESETS: Record<string, string> = {
  standard: 'cubic-bezier(0.2, 0, 0, 1)',
  emphasized: 'cubic-bezier(0.3, 0, 0, 1.2)',
  linear: 'linear',
};

/** All motion reads duration and easing tokens; off and reduced modes override them. */
export const MOTION_CSS = `
:host{--war-dv-duration-fast:var(--war-dv-duration-fast-base,100ms);--war-dv-duration-medium:var(--war-dv-duration-medium-base,200ms);--war-dv-easing-standard:var(--war-dv-easing-base,cubic-bezier(0.2,0,0,1))}
[data-war-row],[part~='content'],[part~='skeleton']{transition:opacity var(--war-dv-duration-fast) var(--war-dv-easing-standard),transform var(--war-dv-duration-medium) var(--war-dv-easing-standard)}
:host([data-war-motion='off']) *,:host([data-war-motion='off']) *::before,:host([data-war-motion='off']) *::after{transition-duration:0s !important;animation-duration:0s !important;animation-iteration-count:1 !important}
:host([data-war-motion='reduced']) *{transition-property:opacity !important;animation:none !important}
`;

const bound = new WeakSet<HTMLElement>();

/** Resolves the effective motion mode from theme.animations and the OS preference. */
export function resolveMotion(host: MotionHost): 'on' | 'off' | 'reduced' {
  const option = host.theme?.animations;
  if (option === false) return 'off';
  if (option === 'reduced') return 'reduced';
  const os =
    host.theme?.osReducedMotion ??
    globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  return os ? 'reduced' : 'on';
}

export function syncMotion2(host: MotionHost): void {
  const theme = host.theme;
  const root = host.shadowRoot;
  if (!theme || !root) return;
  if (!root.querySelector('style[data-war-motion-sheet]')) {
    const style = document.createElement('style');
    style.setAttribute('data-war-motion-sheet', '');
    style.textContent = layerCss(host, 'motion', MOTION_CSS);
    root.append(style);
  }
  host.setAttribute('data-war-motion', resolveMotion(host));
  if (theme.easing)
    host.style.setProperty(
      '--war-dv-easing-base',
      EASING_PRESETS[theme.easing] ?? theme.easing,
    );
  if (bound.has(host)) return;
  bound.add(host);
  const relay = (name: string) => (event: Event) => {
    const target = event.target as HTMLElement;
    host.dispatchEvent(
      new CustomEvent(name, {
        bubbles: true,
        composed: true,
        detail: { part: target.getAttribute?.('part') ?? target.localName },
      }),
    );
  };
  for (const [type, name] of [
    ['transitionrun', 'war-animation-start'],
    ['animationstart', 'war-animation-start'],
    ['transitionend', 'war-animation-end'],
    ['animationend', 'war-animation-end'],
  ] as const)
    root.addEventListener(type, relay(name));
}

registerDataViewFeatures({ syncMotion2, resolveMotion });
