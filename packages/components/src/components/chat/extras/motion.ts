import { css, type ReactiveController, type ReactiveControllerHost } from 'lit';

/** Motion preference and master switch (CHAT-A02-F11). */
export type ChatMotionPreference = 'auto' | 'full' | 'reduced' | 'none';
export type ChatMotionLevel = 'full' | 'reduced' | 'none';

const QUERY = '(prefers-reduced-motion: reduce)';

/**
 * `auto` follows the media query; `full` and `reduced` force a level (a host override of
 * the OS setting is respected); `none` disables every animation.
 */
export function resolveMotionLevel(
  motion: ChatMotionPreference | string | null | undefined,
  prefersReduced: boolean,
): ChatMotionLevel {
  if (motion === 'full' || motion === 'reduced' || motion === 'none') return motion;
  return prefersReduced ? 'reduced' : 'full';
}

/** What each effect becomes under each level; the documented reduced forms. */
export const chatMotionForms = {
  enter: { full: 'slide, 240 ms', reduced: 'fade, 100 ms', none: 'none' },
  dots: { full: 'bouncing dots', reduced: 'static "Typing…" label with a slow opacity pulse', none: 'static "Typing…" label' },
  shimmer: { full: 'sweeping gradient', reduced: 'static gradient', none: 'none' },
  typewriter: { full: 'character by character', reduced: 'chunk', none: 'chunk' },
  caret: { full: 'blinking', reduced: 'static', none: 'static' },
} as const;

/** Multiplies a duration by `--war-chat-motion-scale`; `none` is 0 and `reduced` caps at 100 ms. */
export function scaleDuration(ms: number, level: ChatMotionLevel, scale = 1): number {
  if (level === 'none') return 0;
  const scaled = ms * (Number.isFinite(scale) && scale >= 0 ? scale : 1);
  return level === 'reduced' ? Math.min(scaled, 100) : scaled;
}

/** Reads `--war-chat-motion-scale` from an element (default 1). */
export function readMotionScale(el: Element): number {
  const raw = getComputedStyle(el).getPropertyValue('--war-chat-motion-scale').trim();
  const n = raw === '' ? 1 : Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : 1;
}

/** Stylesheet fragment shared by the chat elements: under `none` no animation or transition is active. */
export const chatMotionStyles = css`
  :host([data-motion='none']) *,
  :host([data-motion='none']) *::before,
  :host([data-motion='none']) *::after {
    animation: none !important;
    transition: none !important;
  }
  :host([data-motion='reduced']) *,
  :host([data-motion='reduced']) *::before,
  :host([data-motion='reduced']) *::after {
    animation-duration: calc(100ms * var(--war-chat-motion-scale, 1)) !important;
    animation-iteration-count: 1 !important;
    transition-duration: calc(100ms * var(--war-chat-motion-scale, 1)) !important;
  }
`;

/** Keeps `data-motion` on the host in step with the property and the live media query. */
export class ChatMotionController implements ReactiveController {
  private list: MediaQueryList | undefined;
  private readonly onChange = () => this.apply();
  constructor(
    private readonly host: ReactiveControllerHost & HTMLElement & { motion?: string },
  ) {
    host.addController(this);
  }
  get level(): ChatMotionLevel {
    return resolveMotionLevel(this.host.motion, this.list?.matches ?? false);
  }
  hostConnected(): void {
    if (typeof matchMedia === 'function') {
      this.list = matchMedia(QUERY);
      this.list.addEventListener('change', this.onChange);
    }
    this.apply();
  }
  hostUpdate(): void {
    this.apply();
  }
  hostDisconnected(): void {
    this.list?.removeEventListener('change', this.onChange);
    this.list = undefined;
  }
  private apply(): void {
    const level = this.level;
    if (this.host.getAttribute('data-motion') === level) return;
    this.host.setAttribute('data-motion', level);
    this.host.dispatchEvent(
      new CustomEvent('war-chat-motion-change', { bubbles: true, composed: true, detail: { level } }),
    );
    this.host.requestUpdate();
  }
}
