import { buildOrgTree, type WarOrgChartNode } from './org-tree.js';
import { connectorPath, layoutOrgChart } from './org-layout.js';
import { field } from '../chart-kit/chart-element.js';
import type { WarOrgChart } from './war-org-chart.js';

/* ------------------------------ Angular ------------------------------ */

/** The shape of Angular's `ControlValueAccessor`, kept structural so no Angular import is needed. */
export interface WarOrgChartAngularAccessor {
  writeValue(value: string | null): void;
  registerOnChange(fn: (value: string | null) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(disabled: boolean): void;
  /** Sets one Angular input (`[data]`, `[orientation]`...) on the element. */
  setInput(name: string, value: unknown): void;
  /** Removes every listener; call from `ngOnDestroy`. */
  destroy(): void;
}

/**
 * Adapter for a standalone Angular wrapper: inputs are plain property writes,
 * the form value is the selected node key, and nothing relies on zones, so it
 * also works with signals and zoneless change detection.
 */
export function warOrgChartAngularAccessor(
  chart: WarOrgChart,
): WarOrgChartAngularAccessor {
  let onChange: (value: string | null) => void = () => undefined;
  let onTouched: () => void = () => undefined;
  let silent = false;
  const changed = (): void => {
    if (!silent) onChange(chart.selected[0] ?? null);
  };
  const touched = (): void => onTouched();
  chart.addEventListener('selection-change', changed);
  chart.addEventListener('focusout', touched);
  return {
    writeValue(value) {
      silent = true;
      chart.selected = value ? [value] : [];
      silent = false;
    },
    registerOnChange(fn) {
      onChange = fn;
    },
    registerOnTouched(fn) {
      onTouched = fn;
    },
    setDisabledState(disabled) {
      chart.toggleAttribute('inert', disabled);
      chart.setAttribute('aria-disabled', String(disabled));
    },
    setInput(name, value) {
      (chart as unknown as Record<string, unknown>)[name] = value;
    },
    destroy() {
      chart.removeEventListener('selection-change', changed);
      chart.removeEventListener('focusout', touched);
    },
  };
}

/* ------------------------------ Blazor ------------------------------ */

export interface WarOrgChartBlazorBridge {
  /** `@bind-Value`: sets the selected key from the model. */
  setValue(key: string | null): void;
  /** Replaces the data from a JSON string, so no manual interop is needed. */
  setDataJson(json: string): boolean;
  /** Streams a large data set in chunks and resolves with the final count. */
  streamData(records: unknown[], chunkSize?: number): Promise<number>;
  /** Culture of the host, passed straight to the chart locale. */
  setCulture(culture: string): void;
  destroy(): void;
}

/** Bridge for a Blazor wrapper: `OnChange` gets the selected key as a string. */
export function warOrgChartBlazorBridge(
  chart: WarOrgChart,
  onChange: (value: string) => void,
): WarOrgChartBlazorBridge {
  let silent = false;
  const listener = (): void => {
    if (!silent) onChange(chart.selected[0] ?? '');
  };
  chart.addEventListener('selection-change', listener);
  return {
    setValue(key) {
      silent = true;
      chart.selected = key ? [key] : [];
      silent = false;
    },
    setDataJson(json) {
      try {
        const parsed: unknown = JSON.parse(json);
        if (!Array.isArray(parsed)) return false;
        chart.data = parsed;
        return true;
      } catch {
        return false;
      }
    },
    async streamData(records, chunkSize = 500) {
      const size = Math.max(1, Math.floor(chunkSize));
      let shown: unknown[] = [];
      for (let i = 0; i < records.length; i += size) {
        shown = shown.concat(records.slice(i, i + size));
        chart.data = shown;
        await chart.updateComplete;
      }
      return shown.length;
    },
    setCulture(culture) {
      chart.locale = culture;
    },
    destroy() {
      chart.removeEventListener('selection-change', listener);
    },
  };
}

/* ------------------------------- SSR -------------------------------- */

export interface WarOrgChartStaticOptions {
  idField?: string;
  parentField?: string;
  labelField?: string;
  nodeWidth?: number;
  nodeHeight?: number;
  label?: string;
}

const escapeXml = (text: string): string =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * Static first view, produced without a DOM or any browser API. The output
 * does not depend on the locale or time zone, so server and client agree.
 */
export function warOrgChartStaticMarkup(
  records: unknown[],
  options: WarOrgChartStaticOptions = {},
): string {
  const idField = options.idField ?? 'id';
  const labelField = options.labelField ?? 'name';
  const width = options.nodeWidth ?? 168;
  const height = options.nodeHeight ?? 64;
  const tree = buildOrgTree(records, {
    idField,
    parentField: options.parentField ?? 'parent',
    childrenField: 'children',
    labelField,
    vacantField: '',
    keyFn: undefined,
    virtualRoot: '',
    extra: new Map(),
  });
  const layout = layoutOrgChart(tree.roots, {
    orientation: 'top-down',
    rtl: false,
    siblingGap: 20,
    levelGap: 44,
    childLayout: 'row',
    overrides: {},
    parentAlign: 'center',
    size: () => ({ width, height }),
    kids: (node: WarOrgChartNode) => node.children,
    padding: 24,
  });
  const at = new Map(layout.placed.map((p) => [p.node.key, p]));
  const edges = layout.placed.flatMap((p) =>
    p.node.children.flatMap((kid) => {
      const child = at.get(kid.key);
      return child
        ? [
            `<path d="${connectorPath(p, child, 'elbow', 'top-down', false)}" class="edge" fill="none"/>`,
          ]
        : [];
    }),
  );
  const marks = layout.placed.map((p) => {
    const name = warOrgChartText(field(p.node.raw, labelField)) || p.node.key;
    return `<g class="mark" data-key="${escapeXml(p.node.key)}" role="img" aria-label="${escapeXml(name)}" transform="translate(${p.x} ${p.y})"><rect width="${p.width}" height="${p.height}" rx="8"/><text x="${p.width / 2}" y="${p.height / 2}" text-anchor="middle">${escapeXml(name)}</text></g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${escapeXml(options.label ?? 'Organisation chart')}" viewBox="0 0 ${layout.width} ${layout.height}">${edges.join('')}${marks.join('')}</svg>`;
}

/** True when the server markup and the hydrated chart draw the same nodes. */
export function warOrgChartHydrationMatches(
  markup: string,
  chart: WarOrgChart,
): boolean {
  const server = [...markup.matchAll(/data-key="([^"]*)"/g)]
    .map((m) =>
      m[1]!
        .replace(/&quot;/g, '"')
        .replace(/&gt;/g, '>')
        .replace(/&lt;/g, '<')
        .replace(/&amp;/g, '&'),
    )
    .sort();
  const client = [
    ...(chart.shadowRoot?.querySelectorAll<SVGGElement>('.mark') ?? []),
  ]
    .map((mark) => mark.dataset['key'] ?? '')
    .sort();
  return (
    server.length === client.length && server.every((k, i) => k === client[i])
  );
}

/* ---------------------------- Lazy loading ---------------------------- */

export type WarOrgChartLazyState = 'idle' | 'loading' | 'ready' | 'failed';

export interface WarOrgChartLazyFeature<T> {
  readonly state: WarOrgChartLazyState;
  /** Loads once; repeated calls share the same load. Resolves with the module or the fallback. */
  load(): Promise<T | undefined>;
  /** Called on every state change, for placeholders announced politely. */
  onState(listener: (state: WarOrgChartLazyState) => void): () => void;
}

/** Loads a rare feature (export, zoom, editors) the first time it is needed. */
export function warOrgChartLazyFeature<T>(
  loader: () => Promise<T>,
  options: { fallback?: T } = {},
): WarOrgChartLazyFeature<T> {
  let state: WarOrgChartLazyState = 'idle';
  let pending: Promise<T | undefined> | undefined;
  const listeners = new Set<(state: WarOrgChartLazyState) => void>();
  const set = (next: WarOrgChartLazyState): void => {
    state = next;
    for (const listener of listeners) listener(next);
  };
  return {
    get state() {
      return state;
    },
    load() {
      pending ??= (async () => {
        set('loading');
        try {
          const module = await loader();
          set('ready');
          return module;
        } catch {
          set('failed');
          pending = undefined;
          return options.fallback;
        }
      })();
      return pending;
    },
    onState(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function warOrgChartText(value: unknown): string {
  return typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
    ? String(value)
    : '';
}
