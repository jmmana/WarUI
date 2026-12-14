import { contrastRatio } from './themehc.js';
import { TOKEN_CATALOG } from './themetokens.js';

export interface WarDataViewThemeDefinition {
  name: string;
  extends?: string;
  /** Semantic seeds: primary, neutral, surface, accent. */
  semantic?: Partial<
    Record<'primary' | 'neutral' | 'surface' | 'accent' | 'text', string>
  >;
  /** Direct token overrides, with or without the --war-dv- prefix. */
  tokens?: Record<string, string>;
}

export interface WarDataViewResolvedThemeDefinition {
  name: string;
  tokens: Record<string, string>;
  warnings: string[];
}

const registry = new Map<string, WarDataViewThemeDefinition>();
const known = new Set(TOKEN_CATALOG.map((token) => token.name));
const bare = (name: string): string => name.replace(/^--war-dv-/, '');

/** Validates and stores a theme; throws on circular extends. */
export function defineTheme(
  definition: WarDataViewThemeDefinition,
): WarDataViewThemeDefinition {
  const seen = new Set<string>([definition.name]);
  for (
    let parent = definition.extends;
    parent;
    parent = registry.get(parent)?.extends
  ) {
    if (seen.has(parent))
      throw new Error(`WarDataView: circular theme extends at "${parent}"`);
    seen.add(parent);
  }
  return definition;
}

export function registerTheme(definition: WarDataViewThemeDefinition): void {
  registry.set(definition.name, defineTheme(definition));
}
export const hasTheme = (name: string): boolean => registry.has(name);

/** Derived tokens are deterministic functions of the semantic seeds. */
function derive(
  semantic: NonNullable<WarDataViewThemeDefinition['semantic']>,
): Record<string, string> {
  const tokens: Record<string, string> = {};
  const { primary, neutral, surface, accent, text } = semantic;
  if (surface) tokens['bg'] = surface;
  if (text) tokens['fg'] = text;
  if (neutral) {
    tokens['row-border-color'] = neutral;
    tokens['header-bg'] = surface
      ? `color-mix(in srgb, ${surface} 92%, ${neutral})`
      : neutral;
    tokens['row-hover-bg'] = surface
      ? `color-mix(in srgb, ${surface} 94%, ${neutral})`
      : neutral;
  }
  if (primary) {
    tokens['selected-bg'] = surface
      ? `color-mix(in srgb, ${surface} 82%, ${primary})`
      : primary;
    tokens['focus-ring-color'] = primary;
  }
  if (accent) tokens['selected-fg'] = accent;
  return tokens;
}

export function resolveThemeDefinition(
  name: string,
): WarDataViewResolvedThemeDefinition | undefined {
  const chain: WarDataViewThemeDefinition[] = [];
  const seen = new Set<string>();
  for (let current: string | undefined = name; current;) {
    const definition = registry.get(current);
    if (!definition || seen.has(current)) break;
    seen.add(current);
    chain.unshift(definition);
    current = definition.extends;
  }
  if (!chain.length) return undefined;
  const tokens: Record<string, string> = {};
  const warnings: string[] = [];
  const semantic: NonNullable<WarDataViewThemeDefinition['semantic']> = {};
  for (const definition of chain) {
    Object.assign(semantic, definition.semantic);
    Object.assign(tokens, derive(definition.semantic ?? {}));
    for (const [key, value] of Object.entries(definition.tokens ?? {})) {
      const token = bare(key);
      if (!known.has(token)) warnings.push(`unknown token "${token}"`);
      tokens[token] = value;
    }
  }
  const text = tokens['fg'];
  const surface = tokens['bg'];
  if (
    text &&
    surface &&
    /^#/.test(text) &&
    /^#/.test(surface) &&
    contrastRatio(text, surface) < 4.5
  )
    warnings.push(
      `text/surface contrast ${contrastRatio(text, surface).toFixed(2)}:1 is below WCAG AA 4.5:1`,
    );
  return { name, tokens, warnings };
}

/** CSS scoped to [data-war-theme='name']. */
export function themeToCss(name: string): string {
  const resolved = resolveThemeDefinition(name);
  if (!resolved) return '';
  const lines = Object.entries(resolved.tokens).map(
    ([token, value]) => `--war-dv-${token}:${value.replace(/[{};]/g, '')}`,
  );
  return `[data-war-theme='${name.replace(/[^\w-]/g, '')}']{${lines.join(';')}}`;
}

export function themeToJson(name: string): string {
  return JSON.stringify(resolveThemeDefinition(name)?.tokens ?? {}, null, 2);
}
