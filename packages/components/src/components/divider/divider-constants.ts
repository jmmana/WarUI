import { clamp } from '../../base/variants.js';
import type { WarDividerLimitMethod } from './reliability.js';
import type { WarDividerKeyBinding } from './divider-types.js';

export const SAMPLING_METHODS: Record<string, WarDividerLimitMethod> = {
  window: 'windowing',
  sample: 'sampling',
  aggregate: 'aggregate',
};

export const ANNOUNCE_LEVELS = ['off', 'minimal', 'verbose'] as const;

export const TEXT_ALTERNATIVES = ['none', 'visible', 'sr-only'] as const;

export const MOTIONS = ['auto', 'reduce', 'full'] as const;

export const ANNOUNCE_DELAY = 150;

export const MAX_CHANGES = 3;

/**
 * Every key the divider responds to. Only Enter, Space, Escape and Tab are
 * used, all named keys, so international layouts and IME input are unaffected,
 * and no browser or assistive-technology shortcut is taken over.
 */
export const WAR_DIVIDER_KEYMAP: readonly WarDividerKeyBinding[] = [
  {
    key: 'Enter',
    action: 'toggle',
    control: 'toggle',
    description: 'Expand or collapse the section.',
  },
  {
    key: 'Space',
    action: 'toggle',
    control: 'toggle',
    description: 'Expand or collapse the section.',
  },
  {
    key: 'Enter',
    action: 'action',
    control: 'action',
    description: 'Activate the divider action.',
  },
  {
    key: 'Space',
    action: 'action',
    control: 'action',
    description: 'Activate the divider action.',
  },
  {
    key: 'Escape',
    action: 'dismiss-tooltip',
    control: 'tooltip',
    description: 'Dismiss the details without moving focus.',
  },
  {
    key: 'Tab',
    action: 'move-focus',
    control: 'any',
    description: 'Move focus to the next control; focus is never trapped.',
  },
];

export const THEMES = ['light', 'dark', 'high-contrast'] as const;

export const DENSITIES = ['compact', 'normal', 'comfortable'] as const;

export const ORIENTATIONS = ['horizontal', 'vertical'] as const;

export const LINE_STYLES = ['solid', 'dashed', 'dotted', 'double'] as const;

export const INSETS = ['none', 'start', 'both'] as const;

export const SPACINGS = ['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;

export const THICKNESS_TOKENS = { thin: 1, medium: 2, thick: 4 } as const;

export const MAX_THICKNESS = 64;

export const VARIANTS = ['line', 'text'] as const;

export const SELF_ALIGNS = ['start', 'center', 'end', 'stretch'] as const;

/** Parses `thin | medium | thick` or a non-negative number with optional `px`; returns CSS or undefined. */
export function parseThickness(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (text in THICKNESS_TOKENS)
    return `calc(var(--war-border-width) * ${THICKNESS_TOKENS[text as keyof typeof THICKNESS_TOKENS]})`;
  const match = /^(\d+(?:\.\d+)?)(?:px)?$/.exec(text);
  if (!match) return undefined;
  return `${clamp(Number(match[1]), 0, MAX_THICKNESS)}px`;
}

/** Parses a length such as `120`, `120px`, `50%`, `8rem`; returns CSS or undefined. */
export function parseLength(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const match = /^(\d+(?:\.\d+)?)(px|%|rem|em)?$/.exec(value.trim());
  if (!match) return undefined;
  const amount = Number(match[1]);
  const unit = match[2] ?? 'px';
  return `${unit === '%' ? clamp(amount, 0, 100) : amount}${unit}`;
}
