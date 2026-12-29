/** The animation between two periods (CALE-A01, tuned by the theming layer when it is loaded). */
import { calendarTransitionPlan } from './nav-gestures.js';
import type { CalendarThemeLayer } from './theme/theme-layer.js';

export interface CalendarTransitionInput {
  options: { navigationTransition: 'none' | 'slide' | 'fade'; transitionDuration: number; respectReducedMotion: boolean };
  from: Date;
  to: Date;
  viewChanged: boolean;
  rtl: boolean;
  body: HTMLElement | null | undefined;
  view: Window | null;
  layer: CalendarThemeLayer | undefined;
  done: () => void;
}

/** Starts the animation and returns it; `done` runs at once when there is none. */
export function handleCalendarTransition(input: CalendarTransitionInput): Animation | undefined {
  const { options: o, from, to, viewChanged, body, layer, done } = input;
  if (from.getTime() === to.getTime() && !viewChanged) return undefined;
  const motion = layer?.computeMotion();
  const reduced = input.view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const plan = calendarTransitionPlan(motion?.style ?? o.navigationTransition, motion?.duration ?? o.transitionDuration, {
    from,
    to,
    viewChanged,
    rtl: input.rtl,
    reducedMotion: motion?.isReduced ?? reduced,
    respectReducedMotion: !!motion || o.respectReducedMotion,
  });
  if (plan.kind === 'none' || !body || typeof body.animate !== 'function') {
    done();
    return undefined;
  }
  const frames: Keyframe[] =
    plan.kind === 'fade'
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [{ transform: `translateX(${plan.from * 24}px)`, opacity: 0.4 }, { transform: 'translateX(0)', opacity: 1 }];
  const animation = body.animate(frames, { duration: plan.duration, easing: motion?.easing ?? 'ease-out' });
  animation.addEventListener('finish', done, { once: true });
  layer?.handleTransition(animation, viewChanged ? 'view' : 'navigation');
  return animation;
}
