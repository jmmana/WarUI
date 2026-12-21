import { WAR_VIRTUAL_DEFAULTS } from './virtual-scroller-dev.js';

export interface WarApiEntry {
  name: string;
  kind: 'prop' | 'event' | 'method';
  type: string;
  summary: string;
  defaultValue?: string;
  since?: string;
  deprecated?: string;
  examples: string[];
}

/** Reads the TSDoc blocks and members of a declaration text. */
export function parseWarApi(declaration: string): WarApiEntry[] {
  const out: WarApiEntry[] = [];
  const block =
    /\/\*\*([\s\S]*?)\*\/\s*(?:readonly\s+|static\s+|declare\s+)*([A-Za-z_$][\w$]*)(\??)\s*(\(|:)\s*([^;{]*)/gu;
  for (const match of declaration.matchAll(block)) {
    const [, doc = '', name = '', , open = ':', rest = ''] = match;
    const lines = doc
      .split('\n')
      .map((line) => line.replace(/^\s*\*\s?/u, '').trim())
      .filter(Boolean);
    const tag = (label: string): string | undefined =>
      lines
        .find((line) => line.startsWith(`@${label}`))
        ?.slice(label.length + 1)
        .trim();
    const summary = lines.filter((line) => !line.startsWith('@')).join(' ');
    out.push({
      name,
      kind:
        open === '('
          ? 'method'
          : /^on[A-Z]|^war-/u.test(name)
            ? 'event'
            : 'prop',
      type: rest.trim(),
      summary,
      defaultValue: tag('defaultValue'),
      since: tag('since'),
      deprecated: tag('deprecated'),
      examples: lines
        .filter((line) => line.startsWith('@example'))
        .map((line) => line.slice(8).trim()),
    });
  }
  return out;
}

/** The filter of the reference table. */
export function applyWarApiFilter(
  entries: readonly WarApiEntry[],
  filter: { kind?: WarApiEntry['kind']; query?: string; deprecated?: boolean },
): WarApiEntry[] {
  const query = filter.query?.toLowerCase().trim();
  return entries.filter(
    (entry) =>
      (!filter.kind || entry.kind === filter.kind) &&
      (filter.deprecated !== false || entry.deprecated === undefined) &&
      (!query ||
        entry.name.toLowerCase().includes(query) ||
        entry.summary.toLowerCase().includes(query)),
  );
}

export interface WarApiCoverage {
  undocumented: string[];
  withoutExample: string[];
  defaultMismatch: string[];
}

/** The gaps: missing summaries, missing examples and defaults that differ. */
export function computeWarApiCoverage(
  entries: readonly WarApiEntry[],
  defaults: Record<string, unknown> = WAR_VIRTUAL_DEFAULTS,
): WarApiCoverage {
  return {
    undocumented: entries.filter((e) => !e.summary).map((e) => e.name),
    withoutExample: entries
      .filter((e) => e.examples.length === 0)
      .map((e) => e.name),
    defaultMismatch: entries
      .filter(
        (e) =>
          e.defaultValue !== undefined &&
          e.name in defaults &&
          e.defaultValue !== String(defaults[e.name]),
      )
      .map((e) => e.name),
  };
}

export { parseWarApi as extractWarApi };
export { applyWarApiFilter as filterWarApi };
export { computeWarApiCoverage as checkWarApi };
