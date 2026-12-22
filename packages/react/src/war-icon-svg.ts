import {
  getIconSize,
  type WarIconGlyph,
  type WarIconSize,
} from '@warlockcode/warui/components/icon/icon-svg';
import { createElement, type SVGProps } from 'react';

export interface WarIconSvgProps extends SVGProps<SVGSVGElement> {
  /** The imported glyph, such as `closeIcon`. */
  icon: WarIconGlyph;
  /** `sm` (16), `md` (20), `lg` (24), `xl` (48) or a number of pixels. */
  size?: WarIconSize;
  /** Accessible name; without it the drawing is decorative. */
  label?: string;
  /** `rtl` mirrors a directional glyph. */
  direction?: 'ltr' | 'rtl';
}

/** Renders a glyph as plain SVG, with no custom element and no client code. */
export function WarIconSvg({
  icon,
  size,
  label,
  direction,
  className,
  style,
  ...rest
}: WarIconSvgProps) {
  const { pixels, css } = getIconSize(size);
  const name = label?.trim();
  const classes = [
    'war-icon',
    icon.directional ? 'war-icon-directional' : '',
    className ?? '',
  ];
  return createElement(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: pixels,
      height: pixels,
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.75,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      role: name ? 'img' : undefined,
      'aria-label': name || undefined,
      'aria-hidden': name ? undefined : true,
      focusable: 'false',
      ...rest,
      className: classes.filter(Boolean).join(' '),
      style: {
        inlineSize: css,
        blockSize: css,
        strokeWidth: 'var(--war-icon-stroke-width,1.75)',
        ...style,
      },
    },
    createElement('path', {
      d: icon.path,
      transform:
        direction === 'rtl' && icon.directional
          ? 'matrix(-1 0 0 1 24 0)'
          : undefined,
    }),
  );
}
