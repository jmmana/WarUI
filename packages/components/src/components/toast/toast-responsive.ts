import type { WarToasterPosition } from './war-toaster.js';

/** Per-breakpoint overrides merged over the base toaster configuration. */
export interface WarToasterResponsiveRule {
  position?: WarToasterPosition;
  maxVisible?: number;
  width?: string;
}

export const DEFAULT_TOAST_BREAKPOINTS: Readonly<Record<string, number>> = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};

export interface WarToastResolvedLayout {
  position?: WarToasterPosition;
  maxVisible?: number;
  width?: string;
  fullWidth: boolean;
  matched: string[];
}

/**
 * Merge the rules whose breakpoint is at or below `width`, smallest first, so
 * larger breakpoints win. A rule keyed `base` always applies.
 */
export function resolveToastLayout(
  width: number,
  responsive: Readonly<Record<string, WarToasterResponsiveRule>> | undefined,
  breakpoints: Readonly<Record<string, number>> = DEFAULT_TOAST_BREAKPOINTS,
  fullWidthBelow?: number,
): WarToastResolvedLayout {
  const layout: WarToastResolvedLayout = {
    fullWidth: fullWidthBelow !== undefined && width < fullWidthBelow,
    matched: [],
  };
  if (!responsive) return layout;
  const keys = Object.keys(responsive)
    .map((key) => ({ key, min: key === 'base' ? 0 : breakpoints[key] }))
    .filter(
      (entry): entry is { key: string; min: number } =>
        entry.min !== undefined && width >= entry.min,
    )
    .sort((a, b) => a.min - b.min);
  for (const { key } of keys) {
    const rule = responsive[key]!;
    layout.matched.push(key);
    if (rule.position !== undefined) layout.position = rule.position;
    if (rule.maxVisible !== undefined) layout.maxVisible = rule.maxVisible;
    if (rule.width !== undefined) layout.width = rule.width;
  }
  return layout;
}
