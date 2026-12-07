import { lengthToCss, lengthToPx, parseLength } from './length.js';

/** Pure sizing resolution for the WarCalendar shell (CALE-A01-F04..F08). */

export interface SizingInput {
  readonly sizing: 'fixed' | 'auto' | 'fill' | 'aspect';
  readonly width: number | string | null;
  readonly height: number | string | null;
  readonly aspectRatio: number | string;
  readonly aspectTarget: 'root' | 'body';
  readonly minWidth: number | string | null;
  readonly maxWidth: number | string | null;
  readonly minHeight: number | string | null;
  readonly maxHeight: number | string | null;
}

export interface SizingStyles {
  /** CSS custom-free declarations for the root, keyed by kebab-case property. */
  readonly root: Readonly<Record<string, string>>;
  readonly body: Readonly<Record<string, string>>;
  readonly warnings: readonly string[];
}

/** Accepts a positive finite number or a `'w/h'` string. */
export function parseAspectRatio(input: unknown): number | null {
  if (typeof input === 'number') {
    return Number.isFinite(input) && input > 0 ? input : null;
  }
  if (typeof input !== 'string') return null;
  const match = /^\s*(\d*\.?\d+)\s*\/\s*(\d*\.?\d+)\s*$/.exec(input);
  if (match) {
    const ratio = Number(match[1]) / Number(match[2]);
    return Number.isFinite(ratio) && ratio > 0 ? ratio : null;
  }
  const plain = Number(input);
  return input.trim() !== '' && Number.isFinite(plain) && plain > 0
    ? plain
    : null;
}

const BODY_SCROLL = {
  flex: '1 1 auto',
  'min-block-size': '0',
  overflow: 'auto',
};

function constraint(
  name: string,
  value: number | string | null,
  styles: Record<string, string>,
  warnings: string[],
): number | null {
  if (value === null) return null;
  const parsed = parseLength(value);
  if (!parsed) {
    warnings.push(`WarCalendar: ${name} "${String(value)}" is not a valid length; ignored.`);
    return null;
  }
  styles[name === 'minWidth' || name === 'maxWidth'
    ? name === 'minWidth'
      ? 'min-inline-size'
      : 'max-inline-size'
    : name === 'minHeight'
      ? 'min-block-size'
      : 'max-block-size'] = lengthToCss(parsed);
  return lengthToPx(parsed);
}

/**
 * Resolves the root and body declarations for a sizing mode. `measuredWidth`
 * is the root's rendered width in px (needed only by the aspect mode).
 * Constraints are emitted as CSS min/max so they apply after the mode's own
 * calculation; a minimum always wins over a maximum.
 */
export function resolveSizing(
  input: SizingInput,
  measuredWidth: number | null,
): SizingStyles {
  const warnings: string[] = [];
  const root: Record<string, string> = {
    'inline-size': '100%',
    'block-size': 'auto',
    'min-inline-size': '',
    'max-inline-size': '',
    'min-block-size': '',
    'max-block-size': '',
    overflow: 'visible',
  };
  let body: Record<string, string> = { ...BODY_SCROLL };

  switch (input.sizing) {
    case 'fixed': {
      const width = parseLength(input.width);
      const height = parseLength(input.height);
      root['inline-size'] = width ? lengthToCss(width) : '100%';
      root['block-size'] = height ? lengthToCss(height) : 'auto';
      root.overflow = 'hidden';
      break;
    }
    case 'fill':
      root['block-size'] = '100%';
      root.overflow = 'hidden';
      break;
    case 'aspect': {
      const ratio = parseAspectRatio(input.aspectRatio) ?? 1;
      if (measuredWidth !== null && measuredWidth > 0) {
        const height = `${measuredWidth / ratio}px`;
        if (input.aspectTarget === 'body') {
          body = { ...body, flex: 'none', 'block-size': height };
        } else {
          root['block-size'] = height;
          root.overflow = 'hidden';
        }
      }
      break;
    }
    default:
      // auto: the body only scrolls once a maximum height caps the root.
      body = {
        ...BODY_SCROLL,
        overflow: parseLength(input.maxHeight) ? 'auto' : 'visible',
      };
  }

  const minW = constraint('minWidth', input.minWidth, root, warnings);
  const maxW = constraint('maxWidth', input.maxWidth, root, warnings);
  const minH = constraint('minHeight', input.minHeight, root, warnings);
  const maxH = constraint('maxHeight', input.maxHeight, root, warnings);
  if (minW !== null && maxW !== null && minW > maxW) {
    warnings.push('WarCalendar: minWidth is greater than maxWidth; the minimum wins.');
  }
  if (minH !== null && maxH !== null && minH > maxH) {
    warnings.push('WarCalendar: minHeight is greater than maxHeight; the minimum wins.');
  }
  return { root, body, warnings };
}

/** Full-height, scrollbar-free layout used while previewing or printing. */
export function printSizing(): SizingStyles {
  return {
    root: {
      'inline-size': '100%',
      'block-size': 'auto',
      'min-inline-size': '',
      'max-inline-size': '',
      'min-block-size': '',
      'max-block-size': '',
      overflow: 'visible',
    },
    body: { flex: 'none', overflow: 'visible' },
    warnings: [],
  };
}
