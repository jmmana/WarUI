import { registerDataViewFeatures } from './features.js';
import { TOKEN_CATALOG } from './themetokens-catalog.js';
import { type WarDataViewTokenType, TOKEN_PREFIX, type TokenHost } from './themetokens-definitions.js';

const byName = new Map(TOKEN_CATALOG.map((token) => [token.name, token]));

const bare = (name: string): string =>
  name.startsWith('--war-dv-') ? name.slice(9) : name;

const SAFE_VALUE = /^[^;{}]*$/;

const OWN = 'data-war-token-alias';


/** True when the value parses for the token type; empty or unparsable values fall back. */
export function isValidTokenValue(
  type: WarDataViewTokenType,
  value: string,
): boolean {
  const text = value.trim();
  if (!text || !SAFE_VALUE.test(text)) return false;
  if (typeof CSS === 'undefined' || !CSS.supports) return true;
  const probe: Record<WarDataViewTokenType, string> = {
    color: 'color',
    length: 'padding',
    font: 'font-family',
    shadow: 'box-shadow',
    number: 'z-index',
    time: 'transition-duration',
    keyword: 'display',
  };
  return CSS.supports(probe[type], text) || /^var\(/.test(text);
}


/** Computed token value for one instance; falls back to the catalog default. */
export function getTokenValue(host: HTMLElement, name: string): string {
  const key = bare(name);
  const token = byName.get(key);
  const computed = getComputedStyle(host)
    .getPropertyValue(`${TOKEN_PREFIX}${key}`)
    .trim();
  return computed || (token ? token.default : '');
}


/** Applies themeTokens, then maps --war-dv-* onto the legacy --war-data-view-* properties. */
export function syncTokens(host: TokenHost): void {
  const style = host.style;
  const tokens = host.theme?.tokens ?? {};
  for (const [rawName, value] of Object.entries(tokens)) {
    const key = bare(rawName);
    const token = byName.get(key);
    const property = `${TOKEN_PREFIX}${key}`;
    if (token && !isValidTokenValue(token.type, String(value)))
      style.removeProperty(property);
    else style.setProperty(property, String(value));
  }
  const applied = new Set(
    (host.getAttribute(OWN) ?? '').split(' ').filter(Boolean),
  );
  const computed = getComputedStyle(host);
  for (const token of TOKEN_CATALOG) {
    if (!token.legacy) continue;
    const alias = token.legacy.startsWith('--')
      ? token.legacy
      : `--war-data-view-${token.legacy}`;
    const value = computed
      .getPropertyValue(`${TOKEN_PREFIX}${token.name}`)
      .trim();
    if (value && isValidTokenValue(token.type, value)) {
      style.setProperty(alias, value);
      applied.add(alias);
    } else if (applied.has(alias)) {
      style.removeProperty(alias);
      applied.delete(alias);
    }
  }
  if (applied.size) host.setAttribute(OWN, [...applied].join(' '));
  else host.removeAttribute(OWN);
}


/** Documentation rows of the token reference table. */
export function tokenReference(): {
  name: string;
  tier: string;
  purpose: string;
  default: string;
  type: string;
}[] {
  return TOKEN_CATALOG.map((token) => ({
    name: `${TOKEN_PREFIX}${token.name}`,
    tier: token.tier,
    purpose: token.purpose,
    default: token.default,
    type: token.type,
  }));
}


/** Snippet of the CSS override equivalent to a token map. */
export function tokenSnippet(tokens: Record<string, string>): string {
  const lines = Object.entries(tokens).map(
    ([name, value]) => `  ${TOKEN_PREFIX}${bare(name)}: ${value};`,
  );
  return `war-data-view {\n${lines.join('\n')}\n}`;
}


registerDataViewFeatures({ syncTokens, getTokenValue });


/** Optional Tailwind theme extension mapping utility names onto the tokens. No Tailwind dependency. */
export const tailwindPreset = {
  theme: {
    extend: {
      colors: {
        'war-surface': 'var(--war-dv-bg)',
        'war-header': 'var(--war-dv-header-bg)',
        'war-border': 'var(--war-dv-row-border-color)',
        'war-selected': 'var(--war-dv-selected-bg)',
      },
      spacing: { 'war-cell': 'var(--war-dv-cell-padding-inline)' },
      borderRadius: { war: 'var(--war-dv-radius)' },
    },
  },
  content: ['./src/**/*.{html,js,ts,jsx,tsx,vue,svelte}'],
} as const;
