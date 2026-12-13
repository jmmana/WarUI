/**
 * SSR and hydration (A14-F15). `treeRenderToStaticMarkup` renders the first
 * rows of a grid to an HTML string without any DOM, using the headless state,
 * so a server can send visible rows before any JavaScript loads. `treeHydrate`
 * then mounts the live grid over that markup, keeps the server rows until the
 * first render is ready (no layout shift) and reports how many rows differ.
 */
import { createTreeGridState, type HeadlessOptions } from './tree-headless.js';
import { treeTestIdEscape } from './tree-platform.js';
import {
  createTreeGrid,
  type WarTreeGridCoreHandle,
  type WarTreeGridCoreOptions,
} from './tree-core-factory.js';

export interface TreeSsrColumn {
  field: string;
  header?: string;
}

export interface TreeSsrOptions<T extends Record<string, unknown>> {
  data: readonly T[];
  columns: readonly TreeSsrColumn[];
  /** Rows written to the markup; the rest is left to the client. Default 20. */
  ssrRowCount?: number;
  /** Prefix of every generated id; identical on server and client. Default 'wtg'. */
  idSeed?: string;
  label?: string;
  getRowId?: HeadlessOptions<T>['getRowId'];
  childrenField?: string;
  defaultExpandDepth?: number;
  defaultExpanded?: readonly string[];
}

const esc = (value: unknown): string =>
  (typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? String(value)
    : ''
  )
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Ids derived from the seed and the node id only, never from a counter. */
export const treeSsrId = (seed: string, kind: string, id = ''): string =>
  `${seed}-${kind}${id ? `-${treeTestIdEscape(id)}` : ''}`;

export function treeRenderToStaticMarkup<T extends Record<string, unknown>>(
  options: TreeSsrOptions<T>,
): string {
  const seed = options.idSeed ?? 'wtg';
  const limit = options.ssrRowCount ?? 20;
  const state = createTreeGridState<T>({
    data: options.data,
    getRowId: options.getRowId,
    childrenField: options.childrenField,
    defaultExpandDepth: options.defaultExpandDepth,
    defaultExpanded: options.defaultExpanded,
  });
  const rows = state.getVisibleRows();
  const shown = rows.slice(0, limit);
  const head = options.columns
    .map((c) => `<div role="columnheader">${esc(c.header ?? c.field)}</div>`)
    .join('');
  const body = shown
    .map((r) => {
      const cells = options.columns
        .map(
          (c, i) =>
            `<div role="gridcell" data-field="${esc(c.field)}"${i === 0 ? ` style="padding-inline-start:${(r.level - 1) * 16}px"` : ''}>${esc(r.row[c.field])}</div>`,
        )
        .join('');
      return `<div role="row" id="${esc(treeSsrId(seed, 'row', r.id))}" data-key="${esc(r.id)}" aria-level="${r.level}" aria-setsize="${r.setsize}" aria-posinset="${r.posinset}" aria-rowindex="${r.index + 2}"${r.hasChildren ? ` aria-expanded="${r.expanded}"` : ''}>${cells}</div>`;
    })
    .join('');
  return `<div data-war-ssr role="treegrid" id="${esc(treeSsrId(seed, 'grid'))}" aria-label="${esc(options.label ?? 'Tree grid')}" aria-rowcount="${rows.length + 1}"><div role="row" aria-rowindex="1">${head}</div>${body}</div>`;
}

export interface TreeHydrateResult {
  handle: WarTreeGridCoreHandle;
  /** Rows of the server markup that differ from what the client computed. */
  mismatches: number;
  /** Resolves after the live grid drew its first rows and the markup was removed. */
  hydrated: Promise<number>;
}

/**
 * Mounts the live grid next to server markup that `treeRenderToStaticMarkup`
 * produced, compares the two, and swaps them once the grid is ready.
 */
export function treeHydrate<T extends Record<string, unknown>>(
  host: Element,
  options: TreeSsrOptions<T> & { grid?: WarTreeGridCoreOptions },
): TreeHydrateResult {
  const server = host.querySelector<HTMLElement>('[data-war-ssr]');
  const state = createTreeGridState<T>({
    data: options.data,
    getRowId: options.getRowId,
    childrenField: options.childrenField,
    defaultExpandDepth: options.defaultExpandDepth,
    defaultExpanded: options.defaultExpanded,
  });
  const expected = state
    .getVisibleRows()
    .slice(0, options.ssrRowCount ?? 20)
    .map((r) => `${r.id}|${r.level}|${r.hasChildren ? r.expanded : ''}`);
  const actual = [
    ...(server?.querySelectorAll('[role="row"][data-key]') ?? []),
  ].map(
    (r) =>
      `${r.getAttribute('data-key')}|${r.getAttribute('aria-level')}|${r.getAttribute('aria-expanded') ?? ''}`,
  );
  let mismatches = Math.abs(expected.length - actual.length);
  for (let i = 0; i < Math.min(expected.length, actual.length); i++)
    if (expected[i] !== actual[i]) mismatches++;
  const handle = createTreeGrid(host, {
    data: options.data,
    columns: options.columns.map((c) => ({ field: c.field, header: c.header })),
    defaultExpandDepth: options.defaultExpandDepth,
    ...options.grid,
  });
  // the grid is created next to the markup; the markup stays until it is ready
  const hydrated = new Promise<number>((resolve) => {
    handle.on('ready', () => {
      server?.remove();
      handle.element?.announceLifecycle('hydrated', { mismatches });
      resolve(mismatches);
    });
  });
  return { handle, mismatches, hydrated };
}
