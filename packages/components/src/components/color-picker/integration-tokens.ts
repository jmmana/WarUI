import { tryParseColor, type ColorFormat, formatColor } from './color-utils.js';

/* ---- design tokens (F17 / F18) ---- */
export interface TokenSwatch {
  path: string;
  group: string;
  name: string;
  value: string;
  ref?: string;
}

export interface TokenLoad {
  swatches: TokenSwatch[];
  groups: Record<string, TokenSwatch[]>;
  ignored: string[];
}

type Node = Record<string, unknown>;

const isToken = (n: unknown): n is Node =>
  !!n && typeof n === 'object' && '$value' in n;

type FlatTokens = Map<string, { value: unknown; type?: string }>;

/** Flattens a nested token document into a map keyed by dotted path. */
function flattenTokens(doc: Node): FlatTokens {
  const flat = new Map<string, { value: unknown; type?: string }>();
  const walk = (node: Node, path: string[], type?: string) => {
    const t = typeof node.$type === 'string' ? node.$type : type;
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('$')) continue;
      if (isToken(v))
        flat.set([...path, k].join('.'), {
          value: v.$value,
          type: typeof v.$type === 'string' ? v.$type : t,
        });
      else if (v && typeof v === 'object') walk(v as Node, [...path, k], t);
    }
  };
  walk(doc, []);
  return flat;
}

/** Resolves a token value through its alias chain, or undefined on a cycle. */
function resolveTokenAlias(
  flat: FlatTokens,
  value: unknown,
  seen: string[] = [],
): string | undefined {
    if (typeof value !== 'string') return undefined;
    const m = /^\{([^}]+)\}$/.exec(value.trim());
    if (!m) return value;
    const key = m[1]!;
    if (seen.includes(key)) return undefined;
    return resolveTokenAlias(flat, flat.get(key)?.value, [...seen, key]);
}

/** Loads a DTCG document: $value/$type, group types, and recursive {alias} references. */
export function loadTokens(
  doc: Node,
  notice: (m: string) => void = () => undefined,
): TokenLoad {
  const flat = flattenTokens(doc);
  const swatches: TokenSwatch[] = [];
  const ignored: string[] = [];
  for (const [path, tok] of flat) {
    const direct =
      typeof tok.value === 'string' && /^\{/.test(tok.value)
        ? tok.value
        : undefined;
    const value = resolveTokenAlias(flat, tok.value);
    const isColor =
      tok.type === 'color' || (value !== undefined && tryParseColor(value).ok);
    if (!isColor || !value || !tryParseColor(value).ok) {
      ignored.push(path);
      notice(`Ignored non-color token ${path}.`);
      continue;
    }
    const parts = path.split('.');
    swatches.push({
      path,
      group: parts.length > 1 ? parts[0]! : 'default',
      name: parts[parts.length - 1]!,
      value,
      ref: direct ? direct.slice(1, -1) : undefined,
    });
  }
  const groups: Record<string, TokenSwatch[]> = {};
  for (const s of swatches) (groups[s.group] ??= []).push(s);
  return { swatches, groups, ignored };
}

/** Valid CSS identifier fragment: lower case, hyphen separated, never empty or digit-first. */
export function sanitizeIdentifier(input: string): string {
  const s = input
    .normalize('NFKD')
    .replace(/[^\w-]+/g, '-')
    .replace(/_+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return /^\d/.test(s) ? `c-${s}` : s || 'color';
}

export type TokenExportFormat = 'css' | 'dtcg' | 'json' | 'scss';

export function exportTokens(
  swatches: readonly TokenSwatch[],
  format: TokenExportFormat,
  options: { prefix?: string; space?: ColorFormat } = {},
): string {
  const prefix = sanitizeIdentifier(options.prefix ?? 'color');
  const val = (s: TokenSwatch) => {
    const r = tryParseColor(s.value);
    return formatColor(
      r.ok ? r.color : { h: 0, s: 0, v: 0 },
      options.space ?? 'hex',
    );
  };
  const id = (s: TokenSwatch) =>
    `${prefix}-${sanitizeIdentifier(s.path.replace(/\./g, '-'))}`;
  if (format === 'css')
    return `:root {\n${swatches.map((s) => `  --${id(s)}: ${val(s)};`).join('\n')}\n}`;
  if (format === 'scss')
    return swatches.map((s) => `$${id(s)}: ${val(s)};`).join('\n');
  if (format === 'json')
    return JSON.stringify(
      Object.fromEntries(swatches.map((s) => [id(s), val(s)])),
      null,
      2,
    );
  const root: Node = {};
  for (const s of swatches) {
    let cur = root;
    const parts = s.path.split('.');
    for (const p of parts.slice(0, -1)) cur = (cur[p] ??= {}) as Node;
    cur[parts[parts.length - 1]!] = { $type: 'color', $value: val(s) };
  }
  return JSON.stringify(root, null, 2);
}

export function toCssVariables(
  swatches: readonly TokenSwatch[],
  prefix?: string,
): string {
  return exportTokens(swatches, 'css', { prefix });
}
