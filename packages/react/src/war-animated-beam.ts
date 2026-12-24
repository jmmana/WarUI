'use client';

import {
  createElement,
  useEffect,
  useId,
  useRef,
  type ReactElement,
  type SVGProps,
} from 'react';
import type { AnimationHandle } from '@warlockcode/warui-core/motion/animate';
import {
  animateBeam,
  type BeamPoint,
} from '@warlockcode/warui-core/motion/beam';
import type {
  MotionDuration,
  MotionEasing,
} from '@warlockcode/warui-core/motion/tokens';
import { omitProps } from './omit-props.js';
import { useReducedMotion } from './use-reduced-motion.js';

export interface WarAnimatedBeamProps extends Omit<
  SVGProps<SVGGElement>,
  'from' | 'to' | 'color' | 'd' | 'width'
> {
  /** Path the beam travels, in the coordinates of the surrounding `<svg>`. */
  d: string;
  from: BeamPoint;
  to: BeamPoint;
  /** Colour of the head, default the primary token. */
  color?: string;
  /** Colour of the tail, default `color`. */
  tailColor?: string;
  /** Stroke width, default 3. */
  width?: number;
  /** Default 1200 ms. */
  duration?: MotionDuration;
  easing?: MotionEasing;
  /** Milliseconds before the beam starts. */
  delay?: number;
  /** Runs again and again instead of once. */
  repeat?: boolean;
  /** Set to false to pause. */
  playing?: boolean;
  speed?: number;
}

const OWN_PROPS = [
  'd',
  'from',
  'to',
  'color',
  'tailColor',
  'width',
  'duration',
  'easing',
  'delay',
  'repeat',
  'playing',
  'speed',
] as const;

/** Starts the beam on the gradient and keeps pause and speed in step. */
function useBeam(props: WarAnimatedBeamProps, reduced: boolean) {
  const {
    from,
    to,
    duration,
    delay,
    repeat,
    playing = true,
    speed = 1,
  } = props;
  const gradient = useRef<SVGLinearGradientElement>(null);
  const handle = useRef<AnimationHandle | null>(null);
  const easing = useRef(props.easing);
  easing.current = props.easing;
  useEffect(() => {
    if (!gradient.current || reduced) return undefined;
    const running = animateBeam(gradient.current, {
      from: { x: from.x, y: from.y },
      to: { x: to.x, y: to.y },
      ...(duration !== undefined && { duration }),
      ...(easing.current !== undefined && { easing: easing.current }),
      ...(delay !== undefined && { delay }),
      ...(repeat !== undefined && { repeat }),
    });
    handle.current = running;
    return () => {
      running.cancel();
      handle.current = null;
    };
  }, [from.x, from.y, to.x, to.y, duration, delay, repeat, reduced]);
  useEffect(() => {
    const running = handle.current;
    if (!running) return;
    running.speed = speed;
    if (playing) running.play();
    else running.pause();
  }, [
    playing,
    speed,
    from.x,
    from.y,
    to.x,
    to.y,
    duration,
    delay,
    repeat,
    reduced,
  ]);
  return gradient;
}

/** Colour stops of the beam: transparent tail, solid head. */
function stops(color: string, tail: string): ReactElement[] {
  return (
    [
      ['0%', tail, 0],
      ['45%', tail, 0.55],
      ['88%', color, 1],
      ['100%', color, 0],
    ] as const
  ).map(([offset, stopColor, stopOpacity]) =>
    createElement('stop', {
      key: offset,
      offset,
      style: { stopColor, stopOpacity },
    }),
  );
}

/**
 * A light beam along an SVG edge; place it inside an `<svg>`, over the edge.
 * Renders nothing under reduced motion.
 */
export function WarAnimatedBeam(
  props: WarAnimatedBeamProps,
): ReactElement | null {
  const { d, from, width = 3 } = props;
  const color = props.color ?? 'var(--war-color-primary, currentColor)';
  const reduced = useReducedMotion();
  const gradient = useBeam(props, reduced);
  const id = `war-beam-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  if (reduced) return null;
  return createElement(
    'g',
    { ...omitProps(props, OWN_PROPS), 'aria-hidden': true },
    createElement(
      'defs',
      null,
      createElement(
        'linearGradient',
        {
          ref: gradient,
          id,
          gradientUnits: 'userSpaceOnUse',
          x1: from.x,
          y1: from.y,
          x2: from.x,
          y2: from.y,
        },
        stops(color, props.tailColor ?? color),
      ),
    ),
    createElement('path', {
      d,
      fill: 'none',
      stroke: `url(#${id})`,
      strokeWidth: width,
      strokeLinecap: 'round',
    }),
  );
}
