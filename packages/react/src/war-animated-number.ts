'use client';

import {
  createElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
} from 'react';
import { animate } from '@warlockcode/warui-core/motion/animate';
import { createNumberFormatter } from '@warlockcode/warui-core/motion/number';
import type {
  MotionDuration,
  MotionEasing,
} from '@warlockcode/warui-core/motion/tokens';
import { omitProps } from './omit-props.js';
import { useWarUIConfig } from './war-ui-config.js';

export interface WarAnimatedNumberProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'children'
> {
  value: number;
  /** Value of the first count on mount; without it the first value just shows. */
  from?: number;
  /** BCP 47 tag, default the one of `WarUIConfigProvider`, then `en`. */
  locale?: string;
  format?: Intl.NumberFormatOptions;
  /** Default `slow`. */
  duration?: MotionDuration;
  /** Default `enter`. */
  easing?: MotionEasing;
  /** Politeness of the announcement of the final value, default `polite`. */
  live?: 'polite' | 'assertive' | 'off';
}

const CELL: CSSProperties = { gridArea: '1 / 1' };
const GHOST: CSSProperties = { ...CELL, visibility: 'hidden' };
const ROOT: CSSProperties = {
  display: 'inline-grid',
  justifyItems: 'end',
  fontVariantNumeric: 'tabular-nums',
};
const HIDDEN: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
};

const OWN_PROPS = [
  'value',
  'from',
  'locale',
  'format',
  'duration',
  'easing',
  'live',
  'style',
] as const;

/** The number on screen, tweened towards `value`. */
function useTween(props: WarAnimatedNumberProps) {
  const { value, from, duration = 'slow', easing = 'enter' } = props;
  const [shown, setShown] = useState(from ?? value);
  const [start, setStart] = useState(from ?? value);
  const current = useRef(shown);
  const timing = useRef({ duration, easing });
  timing.current = { duration, easing };
  useEffect(() => {
    if (current.current === value) return undefined;
    setStart(current.current);
    const handle = animate({
      from: current.current,
      to: value,
      ...timing.current,
      onUpdate: (next) => {
        current.current = next;
        setShown(next);
      },
    });
    return () => handle.cancel();
  }, [value]);
  return { shown, start };
}

/**
 * Counts between values with locale formatting. The width is reserved for both
 * ends, screen readers get only the final value and reduced motion skips the
 * count.
 */
export function WarAnimatedNumber(props: WarAnimatedNumberProps): ReactElement {
  const { value, locale, format, live, style } = props;
  const rest = omitProps(props, OWN_PROPS);
  const config = useWarUIConfig();
  const tag = locale ?? config.locale ?? 'en';
  const { shown, start } = useTween(props);
  const text = useMemo(
    () =>
      createNumberFormatter([start, value], {
        locale: tag,
        ...(format && { format }),
      }),
    [start, value, tag, format],
  );
  const hidden = { 'aria-hidden': true };
  return createElement(
    'span',
    { ...rest, style: { ...ROOT, ...style } },
    createElement('span', { ...hidden, style: CELL }, text(shown)),
    createElement('span', { ...hidden, style: GHOST }, text(start)),
    createElement('span', { ...hidden, style: GHOST }, text(value)),
    createElement(
      'span',
      { style: HIDDEN, 'aria-live': live ?? 'polite', 'aria-atomic': true },
      text(value),
    ),
  );
}
