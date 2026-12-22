export const DEFAULT_TRIGGERS = 'hover focus';

export const DEFAULT_DISMISSAL = 'escape outside';

export const positioningProperties = [
  'anchor',
  'target',
  'placement',
  'logical',
  'flip',
  'shift',
  'padding',
  'fallbackPlacements',
  'gap',
  'offset',
  'arrow',
  'arrowSize',
  'arrowShape',
  'arrowOffset',
  'followCursor',
  'boundary',
  'container',
  'virtualAnchor',
  'matchWidth',
  'maxWidth',
  'avoid',
  'stacking',
  'autoUpdate',
  'size',
  'density',
  'variant',
  'textAlign',
  'opacity',
  'blurRadius',
  'zIndex',
  'skeleton',
] as const;

export const DISABLED_CONTROL = ':disabled, [aria-disabled="true"]';

/** Returns the words. */
export function getWords(value: string, fallback: string): Set<string> {
  return new Set(
    (typeof value === 'string' ? value : fallback).trim().split(/[\s,]+/),
  );
}

/** Formats a shortcut for display: "⌘K" on macOS, "Ctrl+K" elsewhere. */
export function formatShortcut(value: string): string {
  if (!value) return '';
  const platform = globalThis.navigator?.platform ?? '';
  const modifier = /Mac|iPhone|iPad/i.test(platform) ? '⌘' : 'Ctrl';
  return value
    .split('+')
    .map((part) => {
      const key = part.trim();
      if (/^(mod|cmd|command)$/i.test(key)) return modifier;
      if (/^(ctrl|control)$/i.test(key)) return 'Ctrl';
      if (/^(alt|option)$/i.test(key))
        return /Mac|iPhone|iPad/i.test(platform) ? '⌥' : 'Alt';
      if (/^shift$/i.test(key)) return 'Shift';
      return key.length === 1 ? key.toUpperCase() : key;
    })
    .join(' + ');
}
