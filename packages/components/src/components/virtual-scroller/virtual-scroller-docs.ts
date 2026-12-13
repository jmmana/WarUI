import { WAR_VIRTUAL_DEFAULTS } from './virtual-scroller-dev.js';
import {
  createVirtualizer,
  type WarVirtualizer,
  type WarVirtualizerOptions,
} from './virtual-scroller-core.js';

/**
 * Documentation tooling (A14): source generated from controls, an API
 * reference read from type declarations, behaviour checks and the migration
 * maps. It runs offline and imports nothing outside the package.
 */

// ------------------------------------------------- F14: controls to source

export type WarControlValue = string | number | boolean;

const attribute = (name: string): string =>
  name.replace(/[A-Z]/gu, (c) => `-${c.toLowerCase()}`);

/** The props that differ from the defaults, or all of them. */
export function warControlsToProps(
  controls: Record<string, WarControlValue | null>,
  mode: 'minimal' | 'all' = 'minimal',
): Record<string, WarControlValue> {
  const defaults = WAR_VIRTUAL_DEFAULTS as unknown as Record<string, unknown>;
  const out: Record<string, WarControlValue> = {};
  for (const [name, value] of Object.entries(controls)) {
    if (value === null || value === undefined) continue;
    if (mode === 'minimal' && defaults[name] === value) continue;
    out[name] = value;
  }
  return out;
}

/** Generates the markup that reproduces the current controls. */
export function warControlsToSource(
  controls: Record<string, WarControlValue | null>,
  mode: 'minimal' | 'all' = 'minimal',
): string {
  const props = warControlsToProps(controls, mode);
  const attrs = Object.entries(props).map(([name, value]) =>
    value === true
      ? attribute(name)
      : `${attribute(name)}="${String(value).replace(/"/gu, '&quot;')}"`,
  );
  const open = ['<war-virtual-scroller', ...attrs].join(' ');
  return `${open}></war-virtual-scroller>`;
}

/** Puts the non-default controls in a query string, for sharing. */
export function warControlsToQuery(
  controls: Record<string, WarControlValue | null>,
): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(warControlsToProps(controls)))
    params.set(name, String(value));
  return params.toString();
}

/** Reads the controls back from a query string, with their types. */
export function warControlsFromQuery(
  query: string,
): Record<string, WarControlValue> {
  const out: Record<string, WarControlValue> = {};
  const defaults = WAR_VIRTUAL_DEFAULTS as unknown as Record<string, unknown>;
  for (const [name, raw] of new URLSearchParams(query)) {
    const kind = typeof defaults[name];
    out[name] =
      kind === 'number' || (kind === 'object' && /^-?\d+(\.\d+)?$/u.test(raw))
        ? Number(raw)
        : kind === 'boolean'
          ? raw === 'true'
          : raw;
  }
  return out;
}

/** Copies text and says whether it worked; a keyboard handler can call it. */
export async function copyWarSource(
  text: string,
  clipboard: { writeText(value: string): Promise<void> } | undefined,
): Promise<{ ok: boolean; message: string }> {
  if (!clipboard) return { ok: false, message: 'Clipboard is not available.' };
  try {
    await clipboard.writeText(text);
    return { ok: true, message: 'Copied.' };
  } catch {
    return { ok: false, message: 'Copy was blocked.' };
  }
}

// ------------------------------------------------ F15: API from types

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
export function extractWarApi(declaration: string): WarApiEntry[] {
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
export function filterWarApi(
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
export function checkWarApi(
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

// ------------------------------------------- F16: behaviour checks

export interface WarBehaviorCheck<C = unknown> {
  id: string;
  statement: string;
  run(context: C):
    | Promise<{ pass: boolean; measured: unknown }>
    | {
        pass: boolean;
        measured: unknown;
      };
}

export interface WarBehaviorResult {
  id: string;
  statement: string;
  status: 'pass' | 'fail' | 'pending';
  measured: unknown;
  ms: number;
  explanation: string;
}

/** Runs each check once; a statement without a check stays pending and is flagged. */
export async function runWarBehaviorChecks<C>(
  statements: readonly { id: string; statement: string }[],
  checks: readonly WarBehaviorCheck<C>[],
  context: C,
  only?: string,
): Promise<{
  results: WarBehaviorResult[];
  orphans: string[];
  extra: string[];
}> {
  const ids = new Set(statements.map((s) => s.id));
  const results: WarBehaviorResult[] = [];
  for (const { id, statement } of statements) {
    if (only && id !== only) continue;
    const found = checks.filter((c) => c.id === id);
    if (found.length !== 1) {
      results.push({
        id,
        statement,
        status: 'pending',
        measured: null,
        ms: 0,
        explanation: found.length ? 'More than one check.' : 'No check.',
      });
      continue;
    }
    const started = performance.now();
    try {
      const outcome = await found[0]?.run(context);
      results.push({
        id,
        statement,
        status: outcome?.pass ? 'pass' : 'fail',
        measured: outcome?.measured ?? null,
        ms: performance.now() - started,
        explanation: outcome?.pass
          ? 'The statement holds.'
          : `Measured ${JSON.stringify(outcome?.measured)}.`,
      });
    } catch (error) {
      results.push({
        id,
        statement,
        status: 'fail',
        measured: null,
        ms: performance.now() - started,
        explanation: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return {
    results,
    orphans: statements
      .filter((s) => checks.filter((c) => c.id === s.id).length !== 1)
      .map((s) => s.id),
    extra: checks.filter((c) => !ids.has(c.id)).map((c) => c.id),
  };
}

// ------------------------------------- F17 and F18: migration guides

export interface WarMigrationConcept {
  concept: string;
  /** What a fixed-size windowing library calls it, in plain words. */
  before: string;
  warui: string;
  /** A snippet that runs against a `scroller` variable. */
  snippet: string;
  difference?: string;
}

/** Concept map for fixed-size windowing components, written from behaviour. */
export const warFixedSizeMigration: WarMigrationConcept[] = [
  {
    concept: 'sizing',
    before: 'a number of items and one height per item',
    warui: 'items + itemSize',
    snippet: 'scroller.itemSize = 40;',
  },
  {
    concept: 'callbacks',
    before: 'a callback with the rendered range',
    warui: 'war-rangechange',
    snippet:
      "scroller.addEventListener('war-rangechange', (e) => void e.detail);",
    difference:
      'The range includes the overscan rows, and visibleStart and visibleEnd tell the rows on screen.',
  },
  {
    concept: 'refs',
    before: 'refs to the outer and the inner element',
    warui: 'viewport element',
    snippet: "const viewport = scroller.shadowRoot.querySelector('.viewport');",
  },
  {
    concept: 'imperative scroll',
    before: 'a method that scrolls to an item',
    warui: 'scrollToIndex',
    snippet: "void scroller.scrollToIndex(500, { align: 'center' });",
    difference:
      'The call returns a promise that settles when the row is placed.',
  },
];

/** Concept map for headless and measured-row libraries. */
export const warHeadlessMigration: WarMigrationConcept[] = [
  {
    concept: 'row measurement',
    before: 'calling a measure function from every row',
    warui: 'measureItems',
    snippet: 'scroller.measureItems = true;',
  },
  {
    concept: 'size cache',
    before: 'a cache of measured sizes you keep',
    warui: 'getSizeCacheSnapshot',
    snippet: 'const cache = scroller.getSizeCacheSnapshot();',
    difference: 'Sizes are keyed by item key, so they survive reordering.',
  },
  {
    concept: 'keys',
    before: 'a key function used by the glue code',
    warui: 'getItemKey',
    snippet: 'scroller.getItemKey = (item) => item.id;',
    difference:
      'A key is required for measured rows; the index is the fallback.',
  },
];

/** Checks that every snippet is balanced and talks to the scroller. */
export function checkWarMigrationSnippets(
  concepts: readonly WarMigrationConcept[],
): string[] {
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  return concepts
    .filter((entry) => {
      const stack: string[] = [];
      for (const ch of entry.snippet) {
        if ('([{'.includes(ch)) stack.push(ch);
        else if (ch in pairs && stack.pop() !== pairs[ch]) return true;
      }
      return stack.length > 0 || !entry.snippet.includes('scroller');
    })
    .map((entry) => entry.concept);
}

export interface WarVirtualAdapterOptions {
  itemCount: number;
  itemSize: number | ((index: number) => number);
  overscanCount?: number;
  getScrollElement: WarVirtualizerOptions['getScrollElement'];
  /** Called with the rendered range, as the older libraries do. */
  onItemsRendered?: (range: { startIndex: number; stopIndex: number }) => void;
}

/** Marks the adapter as transitional, with a stated removal policy. */
export const warVirtualAdapterPolicy = {
  status: 'transitional',
  deprecatedIn: '1.0.0',
  removalPolicy:
    'Removed in the second major release after the one that deprecated it.',
} as const;

/**
 * A thin layer that maps the old option names onto the core, so a team can
 * switch in steps. It is transitional; see {@link warVirtualAdapterPolicy}.
 */
export function createWarVirtualAdapter(
  options: WarVirtualAdapterOptions,
): WarVirtualizer {
  return createVirtualizer({
    count: options.itemCount,
    estimateSize: options.itemSize,
    overscan: options.overscanCount ?? 2,
    getScrollElement: options.getScrollElement,
    onRangeChange: (range) =>
      options.onItemsRendered?.({
        startIndex: range.start,
        stopIndex: Math.max(range.start, range.end - 1),
      }),
  });
}

// ----------------------------------- F19: offline docs and privacy

/** What the docs site loads, exactly; the privacy page prints this list. */
export const warDocsPrivacyStatement = {
  loads: [
    'HTML, CSS and JavaScript from the docs origin',
    'Fonts and icons bundled with the docs build',
    'The WarUI package source, bundled',
  ],
  thirdParty: [] as string[],
  cookies: [] as string[],
  analytics: false,
} as const;

/** Lists the assets a built page loads from another origin. */
export function findWarExternalAssets(html: string, ownOrigin = ''): string[] {
  const out: string[] = [];
  const attribute =
    /\b(?:src|href|action|data)\s*=\s*["'](https?:)?\/\/([^"'\s/]+)[^"']*["']/giu;
  for (const match of html.matchAll(attribute)) {
    const [whole = '', , host = ''] = match;
    if (
      /\brel\s*=\s*["']?(canonical|alternate)/iu.test(
        html.slice(match.index - 40, match.index + whole.length),
      )
    )
      continue;
    if (host && host !== ownOrigin) out.push(host);
  }
  return [...new Set(out)];
}
