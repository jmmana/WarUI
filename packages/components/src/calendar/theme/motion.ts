/** Duration, easing and reduced motion (F16, F17). */
import type { CalendarAnimations, CalendarThemingOptions } from './theme-options.js';

export interface CalendarMotion {
  readonly isReduced: boolean;
  readonly duration: number;
  readonly easing: string;
  readonly style: 'none' | 'fade' | 'slide';
}

export interface MotionInput extends Pick<CalendarThemingOptions, 'reducedMotion'> {
  animations: CalendarAnimations | null;
  navigationTransition: 'none' | 'slide' | 'fade';
  transitionDuration: number;
  respectReducedMotion: boolean;
}

function parseTime(text: string): number | null {
  const match = /^([\d.]+)(ms|s)$/.exec(text.trim());
  return match ? Number(match[1]) * (match[2] === 's' ? 1000 : 1) : null;
}

/** The motion of this calendar now; `never` overrides the setting of the system, use it with care. */
export function computeMotion(el: HTMLElement, o: MotionInput): CalendarMotion {
  const view = el.ownerDocument.defaultView;
  const mode = o.reducedMotion ?? (o.respectReducedMotion ? 'system' : 'never');
  const isReduced = mode === 'always' || (mode === 'system' && (view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false));
  const styles = view?.getComputedStyle(el);
  const token = parseTime(styles?.getPropertyValue('--war-cal-duration-medium') ?? '');
  const animations = o.animations ?? {};
  const isOff = animations.enabled === false || el.ownerDocument.hidden;
  const duration = isOff ? 0 : (token ?? o.transitionDuration) * Math.max(0, animations.scale ?? 1);
  const easing = animations.easing ?? (styles?.getPropertyValue('--war-cal-easing-standard').trim() || 'ease-out');
  return { isReduced, duration, easing, style: animations.style ?? o.navigationTransition };
}
