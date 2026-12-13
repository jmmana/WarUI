import { themes, contrastRatio } from '@warlockcode/warui-themes';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
export type WarAccordionThemeName = string;
export type WarAccordionThemeTokens = Readonly<Record<string, string>>;
export interface WarAccordionThemeDefinition {
  extends: string;
  /** Full CSS custom property names, e.g. --war-color-surface. */
  tokens: WarAccordionThemeTokens;
  checkContrast?: boolean;
}
export type WarAccordionThemeExportFormat = 'dtcg' | 'css';
export interface WarAccordionThemeChangeDetail {
  theme: string;
  source: 'system' | 'api' | 'registry';
}
interface Registry {
  entries: Map<string, WarAccordionThemeDefinition>;
  listeners: Set<(removed?: string, base?: string) => void>;
}
const key = Symbol.for('warui.accordion.themes');
const shared = globalThis as typeof globalThis & { [key]?: Registry };
const registry: Registry = (shared[key] ??= {
  entries: new Map(),
  listeners: new Set(),
});
const reserved = new Set(['light', 'dark', 'high-contrast', 'auto']);
function resolve(
  name: string,
  seen = new Set<string>(),
): Record<string, string> {
  if (seen.has(name)) throw new TypeError('Circular theme inheritance');
  seen.add(name);
  const entry = registry.entries.get(name);
  if (entry) return { ...resolve(entry.extends, seen), ...entry.tokens };
  const base = Object.hasOwn(themes, name)
    ? themes[name as keyof typeof themes]
    : undefined;
  if (!base) throw new TypeError(`Unknown base theme: ${name}`);
  return Object.fromEntries(
    Object.entries(base).map(([token, value]) => [
      `--war-color-${token}`,
      value,
    ]),
  );
}
/** Shared across library copies through Symbol.for; registration is DOM independent. */
export const WarTheme = {
  register(name: string, definition: WarAccordionThemeDefinition): void {
    if (reserved.has(name) || !/^[a-z][a-z0-9-]*$/i.test(name))
      throw new TypeError('Reserved or invalid theme name');
    for (const [token, value] of Object.entries(definition.tokens)) {
      if (!/^--war-[\w-]+$/.test(token) || /[;{}<>]/.test(value))
        throw new TypeError('Invalid theme token');
    }
    const previous = registry.entries.get(name);
    registry.entries.set(name, {
      ...definition,
      tokens: { ...definition.tokens },
    });
    try {
      const tokens = resolve(name);
      for (const registered of registry.entries.keys()) resolve(registered);
      if (definition.checkContrast && isDevMode()) {
        for (const token of [
          '--war-color-on-surface',
          '--war-color-focus-ring',
        ]) {
          try {
            if (
              (contrastRatio(tokens[token]!, tokens['--war-color-surface']!) ??
                Infinity) < (token.endsWith('focus-ring') ? 3 : 4.5)
            )
              devWarn(
                'war-accordion-list',
                `Theme ${name}: insufficient contrast for ${token}`,
              );
          } catch {
            devWarn(
              'war-accordion-list',
              `Theme ${name}: contrast requires resolved color values.`,
            );
          }
        }
      }
    } catch (error) {
      if (previous) registry.entries.set(name, previous);
      else registry.entries.delete(name);
      throw error;
    }
    registry.listeners.forEach((listener) => listener());
  },
  unregister(name: string): void {
    const entry = registry.entries.get(name);
    if (!entry) return;
    registry.entries.delete(name);
    for (const [child, definition] of registry.entries)
      if (definition.extends === name)
        registry.entries.set(child, { ...definition, extends: entry.extends });
    registry.listeners.forEach((listener) => listener(name, entry.extends));
  },
  resolve,
  /** Client-side token export: DTCG JSON or a CSS custom property snippet. */
  export(
    name: string,
    format: WarAccordionThemeExportFormat = 'dtcg',
    options: { overriddenOnly?: boolean } = {},
  ): string {
    let tokens = resolve(name);
    const entry = registry.entries.get(name);
    if (options.overriddenOnly && entry) {
      const base = resolve(entry.extends);
      tokens = Object.fromEntries(
        Object.entries(tokens).filter(
          ([token, value]) => base[token] !== value,
        ),
      );
    }
    if (format === 'css')
      return `:root {\n${Object.entries(tokens)
        .map(([token, value]) => `  ${token}: ${value};`)
        .join('\n')}\n}\n`;
    const out: Record<string, { $value: string; $type: string }> = {};
    for (const [token, value] of Object.entries(tokens))
      out[token.slice(2)] = {
        $value: value,
        $type: /^(#|rgb|hsl|oklch|oklab|color)/i.test(value)
          ? 'color'
          : /^-?[\d.]+(px|rem|em)$/.test(value)
            ? 'dimension'
            : 'string',
      };
    return JSON.stringify(out, null, 2);
  },
  names(): string[] {
    return [...reserved]
      .filter((name) => name !== 'auto')
      .concat([...registry.entries.keys()]);
  },
};
export function subscribeAccordionTheme(
  listener: (removed?: string, base?: string) => void,
): () => void {
  registry.listeners.add(listener);
  return () => {
    registry.listeners.delete(listener);
  };
}
