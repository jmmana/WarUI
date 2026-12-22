import { nearestAncestor } from '../copy-button/copy-theming.js';
import { enumOr } from '../../base/variants.js';

export const TOOLTIP_THEMES = [
  'auto',
  'light',
  'dark',
  'high-contrast',
] as const;

export const TOOLTIP_DENSITIES = [
  'normal',
  'compact',
  'comfortable',
  'spacious',
] as const;

/** Reflected on the host as `:state()` and in the space-separated `data-state` attribute. The list is stable. */
export const TOOLTIP_STATES = [
  'open',
  'hovered',
  'focused',
  'selected',
  'disabled',
  'loading',
  'empty',
] as const;

/** Exposed `::part()` names. The list is stable. */
export const TOOLTIP_PARTS = [
  'trigger',
  'tooltip',
  'bubble',
  'header',
  'icon',
  'title',
  'shortcut',
  'image',
  'content',
  'status',
  'error',
  'more',
  'actions',
  'skeleton',
  'empty',
  'arrow',
  'print-hints',
  'field-help',
  'debug',
  'text-alternative',
  'announcer',
  'diagnostics',
] as const;


export type WarTooltipTheme = (typeof TOOLTIP_THEMES)[number];

export type WarTooltipDensity = (typeof TOOLTIP_DENSITIES)[number];

export type WarTooltipCssState = (typeof TOOLTIP_STATES)[number];

export type WarTooltipPart = (typeof TOOLTIP_PARTS)[number];

export type WarTooltipScheme = 'light' | 'dark' | 'high-contrast';


const SCHEMES = ['light', 'dark', 'high-contrast'] as const;
/** Parses a colour scheme name, or undefined when it is not a known scheme. @exception default-path */
export const parseScheme = (value: string | null): WarTooltipScheme | undefined =>
  SCHEMES.find((name) => name === value?.trim().toLowerCase());


/** Theme and mechanism requested by the nearest ancestor region, crossing shadow roots. @exception default-path */
export function resolveRegionScheme(
  host: Element,
): { scheme: WarTooltipScheme; source: 'war' | 'bridge' } | undefined {
  return nearestAncestor(host, (element) => {
    const war = parseScheme(element.getAttribute('data-war-theme'));
    if (war) return { scheme: war, source: 'war' as const };
    const named =
      parseScheme(element.getAttribute('data-theme')) ??
      (element.classList.contains('dark')
        ? 'dark'
        : element.classList.contains('light')
          ? 'light'
          : undefined);
    return named ? { scheme: named, source: 'bridge' as const } : undefined;
  });
}


/** Colour scheme of `host`: an explicit `theme` wins, then the nearest region, then the system. @exception default-path */
export function resolveTooltipTheme(
  host: Element,
  theme: unknown,
  prefersDark: boolean,
  isAttributeOwned = false,
): {
  scheme: WarTooltipScheme;
  source: 'explicit' | 'self' | 'war' | 'bridge' | 'system';
} {
  const requested = enumOr(theme, TOOLTIP_THEMES, 'auto');
  if (requested !== 'auto') return { scheme: requested, source: 'explicit' };
  const own = isAttributeOwned
    ? undefined
    : parseScheme(host.getAttribute('data-war-theme'));
  if (own) return { scheme: own, source: 'self' };
  return (
    resolveRegionScheme(host) ?? {
      scheme: prefersDark ? 'dark' : 'light',
      source: 'system',
    }
  );
}


const REGION_DENSITY: Record<string, 'compact' | 'comfortable' | 'spacious'> = {
  compact: 'compact',
  normal: 'comfortable',
  comfortable: 'spacious',
  spacious: 'spacious',
};


/** Density of the nearest `data-war-density` region, mapped onto the tooltip scale. @exception default-path */
export function resolveRegionDensity(
  host: Element,
): 'compact' | 'comfortable' | 'spacious' | undefined {
  return nearestAncestor(host, (element) => {
    const value = element.getAttribute('data-war-density');
    return value !== null ? REGION_DENSITY[value] : undefined;
  });
}


// ---- Tokens, contrast and export -------------------------------------------

const TOKEN_NAME = /^--war-[a-z0-9-]+$/;

const FORBIDDEN =
  /[;{}<>\\]|\/\*|url\(|image-set\(|@import|expression\(|javascript:/i;


/** A custom property value that is safe to write into a style sheet, or undefined. */
export function parseTooltipValue(value: unknown): string | undefined {
  if (typeof value !== 'string' && typeof value !== 'number') return undefined;
  const text = String(value).trim();
  return text === '' || text.length > 300 || FORBIDDEN.test(text)
    ? undefined
    : text;
}


/** Keeps only `--war-*` names with safe values. @exception default-path */
export function parseTooltipTokens(
  tokens: Record<string, unknown> | null | undefined,
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [name, raw] of Object.entries(tokens ?? {})) {
    const value = parseTooltipValue(raw);
    if (TOKEN_NAME.test(name) && value !== undefined) result[name] = value;
  }
  return result;
}
