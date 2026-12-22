import {
  animate,
  type AnimateOptions,
  type AnimationHandle,
} from './animate.js';

export interface NumberFormatConfig {
  /** BCP 47 tag, default `en`. */
  locale?: string;
  format?: Intl.NumberFormatOptions;
}

/** Counts the decimals a number is written with. */
function countDecimals(value: number): number {
  const [digits = '', exponent = '0'] = String(value).split('e');
  const decimals = digits.split('.')[1]?.length ?? 0;
  return Math.min(6, Math.max(0, decimals - Number(exponent)));
}

/** A formatter that keeps the same decimals on every frame between two values. */
export function createNumberFormatter(
  values: readonly number[],
  { locale = 'en', format }: NumberFormatConfig = {},
): (value: number) => string {
  const fixed =
    format?.style === undefined &&
    format?.notation === undefined &&
    format?.maximumFractionDigits === undefined &&
    format?.minimumFractionDigits === undefined &&
    format?.maximumSignificantDigits === undefined;
  const decimals = Math.max(0, ...values.map(countDecimals));
  const formatter = new Intl.NumberFormat(locale, {
    ...(fixed && {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }),
    ...format,
  });
  return (value) => formatter.format(value);
}

export interface AnimateNumberOptions
  extends Omit<AnimateOptions, 'onUpdate'>, NumberFormatConfig {
  onUpdate: (text: string, value: number) => void;
}

/** Counts from one value to another, handing out formatted text. */
export function animateNumber({
  locale,
  format,
  onUpdate,
  ...options
}: AnimateNumberOptions): AnimationHandle {
  const text = createNumberFormatter([options.from, options.to], {
    ...(locale !== undefined && { locale }),
    ...(format !== undefined && { format }),
  });
  return animate({
    ...options,
    onUpdate: (value) => onUpdate(text(value), value),
  });
}
