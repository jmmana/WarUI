import {
  animate,
  type AnimateOptions,
  type AnimationHandle,
} from './animate.js';

export interface BeamPoint {
  readonly x: number;
  readonly y: number;
}

export interface BeamOptions extends Pick<
  AnimateOptions,
  'delay' | 'easing' | 'repeat' | 'signal' | 'reducedMotion'
> {
  from: BeamPoint;
  to: BeamPoint;
  /** Default 1200 ms. */
  duration?: AnimateOptions['duration'];
  /** Part of the path the beam covers, 0.32 by default. */
  length?: number;
}

/** Moves a user-space gradient so its head is at `progress` along the line. */
function placeBeam(
  gradient: Element,
  { from, to }: BeamOptions,
  progress: number,
  length: number,
): void {
  const at = (t: number, start: number, end: number) =>
    (start + (end - start) * t).toFixed(1);
  gradient.setAttribute('x1', at(progress - length, from.x, to.x));
  gradient.setAttribute('y1', at(progress - length, from.y, to.y));
  gradient.setAttribute('x2', at(progress, from.x, to.x));
  gradient.setAttribute('y2', at(progress, from.y, to.y));
}

/**
 * Runs a light beam along an edge by moving a `gradientUnits="userSpaceOnUse"`
 * linear gradient that paints the path's stroke. It ends past the path, so
 * under reduced motion nothing is left on screen.
 */
export function animateBeam(
  gradient: Element,
  options: BeamOptions,
): AnimationHandle {
  const length = options.length ?? 0.32;
  placeBeam(gradient, options, 0, length);
  const { delay, repeat, signal, reducedMotion } = options;
  return animate({
    from: 0,
    to: 1 + length,
    duration: options.duration ?? 1200,
    easing: options.easing ?? 'enter',
    element: gradient,
    ...(delay !== undefined && { delay }),
    ...(repeat !== undefined && { repeat }),
    ...(signal !== undefined && { signal }),
    ...(reducedMotion !== undefined && { reducedMotion }),
    onUpdate: (progress) => placeBeam(gradient, options, progress, length),
  });
}
