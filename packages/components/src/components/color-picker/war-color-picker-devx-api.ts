import { DEPRECATIONS, EXPERIMENTAL } from './devx-data.js';
import { SINCE_0_2_0 } from './since-020.js';
import { WarColorPicker } from './war-color-picker.js';

/* ---- API metadata ---- */
export type Stability = 'stable' | 'experimental' | 'deprecated';

export interface ApiEntry {
  group: 'Options' | 'Events' | 'Methods' | 'CSS Variables' | 'Parts';
  name: string;
  type: string;
  default: string;
  since: string;
  stability: Stability;
  description: string;
  replacement?: string;
  removeIn?: string;
}

const EVENTS = [
  'valueInput',
  'valueChange',
  'openChange',
  'draftChange',
  'war-input',
  'war-change',
  'dragStart',
  'dragMove',
  'dragEnd',
  'dragCancel',
  'valueCommit',
  'placementChange',
  'interactOutside',
  'renderStrategyResolved',
  'canvasRedraw',
  'cacheStats',
  'panelMount',
  'panelUnmount',
  'prewarm',
  'unsupportedColorSpace',
  'debouncedChange',
  'warning',
  'pause',
  'resume',
];

export const PUBLIC_METHODS = [
  'show',
  'hide',
  'close',
  'setValue',
  'getColor',
  'getColorName',
  'checkValidity',
  'updatePosition',
  'flushChange',
  'preload',
  'destroy',
  'clearRenderCache',
  'renderCacheStats',
  'invalidateGeometry',
  'pointerReadout',
  'exportTheme',
  'importTheme',
  'auditTheme',
  'getHandleProps',
  'cloneState',
];

const words = (s: string) =>
  s
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase()
    .replace(/^on /, 'callback for ');

/** Resolves the stability label of an API name. */
function resolveStability(name: string): Stability {
  if (DEPRECATIONS.some((d) => d.name === name)) return 'deprecated';
  return EXPERIMENTAL.includes(name) ? 'experimental' : 'stable';
}


/** Resolves the version in which an API name first shipped. */
function resolveSince(name: string): string {
  const isDeprecated = DEPRECATIONS.some((d) => d.name === name);
  return SINCE_0_2_0.includes(name) || isDeprecated ? '0.2.0' : '0.1.0';
}


/** Appends the option and deprecated-alias entries. */
function listOptionEntries(out: ApiEntry[]): void {
  const dep = new Map(DEPRECATIONS.map((d) => [d.name, d]));
  const stability = resolveStability;
  const since = resolveSince;
  const props = (
    WarColorPicker as unknown as {
      elementProperties: Map<string, { type?: unknown }>;
    }
  ).elementProperties;
  for (const [name, opts] of props) {
    if (typeof name !== 'string' || name.startsWith('_')) continue;
    const d = dep.get(name);
    out.push({
      group: 'Options',
      name,
      type:
        opts.type === Boolean
          ? 'boolean'
          : opts.type === Number
            ? 'number'
            : opts.type === String
              ? 'string'
              : 'unknown',
      default: 'undefined',
      since: since(name),
      stability: stability(name),
      description: `Sets ${words(name)}.`,
      replacement: d?.replacement,
      removeIn: d?.removeIn,
    });
  }
  for (const d of DEPRECATIONS)
    if (!out.some((e) => e.name === d.name))
      out.push({
        group: 'Options',
        name: d.name,
        type: 'unknown',
        default: 'undefined',
        since: d.since,
        stability: 'deprecated',
        description: `Deprecated alias of ${d.replacement}.`,
        replacement: d.replacement,
        removeIn: d.removeIn,
      });
}


/** Appends the event and method entries. */
function listEventEntries(out: ApiEntry[]): void {
  const since = resolveSince;
  for (const name of EVENTS)
    out.push({
      group: 'Events',
      name,
      type: 'CustomEvent',
      default: '-',
      since: since(name),
      stability: 'stable',
      description: `Fires for ${words(name)}.`,
    });
  for (const name of PUBLIC_METHODS)
    out.push({
      group: 'Methods',
      name: `${name}()`,
      type: 'function',
      default: '-',
      since: name === 'cloneState' ? '0.2.0' : '0.1.0',
      stability: name === 'cloneState' ? 'experimental' : 'stable',
      description: `Calls ${words(name)}.`,
    });
}


/** Appends the CSS variable and part entries found in a shadow root. */
function listShadowEntries(out: ApiEntry[], root: ShadowRoot): void {
  const css = [...root.querySelectorAll('style')]
    .map((s) => s.textContent)
    .join('');
  for (const v of new Set(css.match(/--war-cp-[a-z0-9-]+/g) ?? []))
    out.push({
      group: 'CSS Variables',
      name: v,
      type: 'css',
      default: 'inherit',
      since: '0.1.0',
      stability: 'stable',
      description: `Themes ${v.slice(9).replace(/-/g, ' ')}.`,
    });
  for (const part of new Set(
    [...root.querySelectorAll('[data-war-part]')].map((e) =>
      e.getAttribute('data-war-part')!,
    ),
  ))
    out.push({
      group: 'Parts',
      name: part,
      type: 'part',
      default: '-',
      since: '0.1.0',
      stability: 'stable',
      description: `Styling hook for the ${part} part.`,
    });

}


export function getApiMetadata(sample?: Element): ApiEntry[] {
  const out: ApiEntry[] = [];
  listOptionEntries(out);
  listEventEntries(out);
  if (sample?.shadowRoot) listShadowEntries(out, sample.shadowRoot);
  return out;
}

export function searchApi(
  entries: readonly ApiEntry[],
  query: string,
  stability?: Stability,
): ApiEntry[] {
  const q = query.trim().toLowerCase();
  return entries.filter(
    (e) =>
      (!stability || e.stability === stability) &&
      (!q ||
        e.name.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q)),
  );
}

export function apiSnapshot(
  version: string,
  entries = getApiMetadata(),
): string[] {
  const rank = (v: string) =>
    v
      .split('.')
      .map(Number)
      .reduce((a, n) => a * 1000 + n, 0);
  return entries
    .filter(
      (e) =>
        rank(e.since) <= rank(version) &&
        !(e.removeIn && rank(e.removeIn) <= rank(version)),
    )
    .map((e) => `${e.group}:${e.name}`)
    .sort();
}

export function diffApi(from: string, to: string, entries = getApiMetadata()) {
  const a = new Set(apiSnapshot(from, entries)),
    b = new Set(apiSnapshot(to, entries));
  return {
    added: [...b].filter((x) => !a.has(x)),
    removed: [...a].filter((x) => !b.has(x)),
  };
}
