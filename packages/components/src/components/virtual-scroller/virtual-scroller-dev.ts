/**
 * Developer tooling for the virtual scroller (A14): defaults, warnings with
 * controls, snapshots, a mock measurer and page-object helpers.
 */

export const WAR_VIRTUAL_DEFAULTS = Object.freeze({
  itemSize: 32,
  estimatedItemSize: null,
  overscan: 3,
  orientation: 'vertical',
  measureItems: false,
  height: 400,
});

export const WarDevWarningCode = Object.freeze({
  MISSING_KEY: 'MISSING_KEY',
  DUPLICATE_KEY: 'DUPLICATE_KEY',
  ZERO_SIZE_VIEWPORT: 'ZERO_SIZE_VIEWPORT',
  UNBOUNDED_VIEWPORT: 'UNBOUNDED_VIEWPORT',
  UNSTABLE_SIZE: 'UNSTABLE_SIZE',
  RESIZE_LOOP: 'RESIZE_LOOP',
});

export type WarDevWarningCodeName = keyof typeof WarDevWarningCode;

export interface WarDevWarning {
  code: WarDevWarningCodeName;
  message: string;
  docs: string;
  payload: Record<string, unknown>;
}

export class WarDevWarningError extends Error {
  constructor(readonly warning: WarDevWarning) {
    super(warning.message);
    this.name = 'WarDevWarningError';
  }
}

export interface WarDevWarningConfig {
  silence?: WarDevWarningCodeName[];
  escalate?: boolean;
  onDevWarning?: (warning: WarDevWarning) => void;
}

const DOCS = 'https://ui.warlockcode.com/virtual-scroller/warnings';
let config: WarDevWarningConfig = {};

const production = (): boolean =>
  (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env
    ?.NODE_ENV === 'production';

/** Sets the global warning behaviour; it does nothing in production. */
export function configureWarDevWarnings(next: WarDevWarningConfig): void {
  if (production()) return;
  config = { ...next };
}

/** Whether a code is silenced, so detection work can be skipped. */
export function isDevWarningSilenced(
  code: WarDevWarningCodeName,
  local?: WarDevWarningConfig,
): boolean {
  return (
    production() || (local?.silence ?? config.silence ?? []).includes(code)
  );
}

/** Builds a warning with a stable docs anchor. */
export function makeDevWarning(
  code: WarDevWarningCodeName,
  message: string,
  payload: Record<string, unknown> = {},
): WarDevWarning {
  return {
    code,
    message,
    docs: `${DOCS}#${code.toLowerCase().replace(/_/gu, '-')}`,
    payload,
  };
}

/** Routes a warning: instance handler first, then the global one. */
export function dispatchDevWarning(
  warning: WarDevWarning,
  local?: WarDevWarningConfig & { onDevWarning?: (w: WarDevWarning) => void },
): void {
  if (isDevWarningSilenced(warning.code, local)) return;
  if (config.escalate && !local?.onDevWarning)
    throw new WarDevWarningError(warning);
  const handler = local?.onDevWarning ?? config.onDevWarning;
  if (handler) handler(warning);
  else
    console.warn(
      `war-virtual-scroller [${warning.code}] ${warning.message} (${warning.docs})`,
    );
}

/** A readable path to an element, for warning payloads. */
export function elementPath(element: Element | null): string {
  const parts: string[] = [];
  let node: Element | null = element;
  while (node && parts.length < 6) {
    const id = node.id ? `#${node.id}` : '';
    parts.unshift(`${node.localName}${id}`);
    node = node.parentElement;
  }
  return parts.join(' > ');
}

/** Detects a size that flips between two values; returns the loop length. */
export function alternations(sizes: readonly number[]): number {
  let run = 0;
  let best = 0;
  for (let i = 2; i < sizes.length; i++) {
    if (sizes[i] === sizes[i - 2] && sizes[i] !== sizes[i - 1]) {
      run++;
      best = Math.max(best, run);
    } else run = 0;
  }
  return best;
}

/** Share of changes in a size history. */
export function changeCount(sizes: readonly number[]): number {
  let changes = 0;
  for (let i = 1; i < sizes.length; i++)
    if (sizes[i] !== sizes[i - 1]) changes++;
  return changes;
}

export interface WarMeasurementProvider {
  viewportSize: number;
  getSize(index: number): number;
  subscribe(listener: (changes: [number, number][]) => void): () => void;
}

/** A measurer with no browser behind it; it is scoped to what you create. */
export function createMockMeasurer(options: {
  viewportSize: number;
  itemSize: number | ((index: number) => number);
}): WarMeasurementProvider & {
  setItemSize(index: number, size: number): void;
} {
  const overrides = new Map<number, number>();
  const listeners = new Set<(changes: [number, number][]) => void>();
  return {
    viewportSize: options.viewportSize,
    getSize: (index) =>
      overrides.get(index) ??
      (typeof options.itemSize === 'number'
        ? options.itemSize
        : options.itemSize(index)),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setItemSize(index, size) {
      overrides.set(index, size);
      for (const listener of listeners) listener([[index, size]]);
    },
  };
}

export interface WarDebugSnapshot {
  snapshotVersion: 1;
  count: number;
  itemSize: number;
  overscan: number;
  height: number;
  scrollOffset: number;
  orientation: string;
  range: { start: number; end: number };
  sizes: [unknown, number][];
  items?: unknown[];
}

/** Checks and migrates a snapshot; an unknown version is rejected. */
export function readDebugSnapshot(data: unknown): WarDebugSnapshot {
  const snapshot = data as Partial<WarDebugSnapshot> | null;
  if (!snapshot || typeof snapshot !== 'object')
    throw new Error('not a debug snapshot');
  if (snapshot.snapshotVersion !== 1)
    throw new Error(
      `unsupported snapshot version ${String(snapshot.snapshotVersion)}; expected 1`,
    );
  return snapshot as WarDebugSnapshot;
}

/** Rendered indices, read from the markup the way a test would. */
export function getRenderedIndices(root: ParentNode): number[] {
  return [...root.querySelectorAll<HTMLElement>('[data-war-index]')]
    .map((node) => Number(node.dataset.warIndex))
    .sort((a, b) => a - b);
}

/** A matcher result with a message that prints both ranges. */
export function toHaveRenderedRange(
  root: ParentNode,
  start: number,
  end: number,
): { pass: boolean; message: string } {
  const indices = getRenderedIndices(root);
  const actual = indices.length
    ? `${indices[0]}-${indices[indices.length - 1]}`
    : 'none';
  const pass =
    indices.length > 0 &&
    indices[0] === start &&
    indices[indices.length - 1] === end;
  return {
    pass,
    message: `expected rendered range ${start}-${end}, got ${actual}`,
  };
}

/** Passes when the index is not in the markup. */
export function toNotRenderIndex(
  root: ParentNode,
  index: number,
): { pass: boolean; message: string } {
  const present = getRenderedIndices(root).includes(index);
  return {
    pass: !present,
    message: `expected index ${index} not to be rendered, but it is`,
  };
}

/** Typed fixtures for screenshot tests: one entry per fixture. */
export const fixtureRegistry = {
  'fixed-rows': {
    props: { itemSize: 40, height: 200, overscan: 2 },
    count: 500,
  },
  'variable-rows': {
    props: { itemSize: 40, estimatedItemSize: 48, height: 240 },
    count: 800,
  },
  horizontal: {
    props: { itemSize: 80, orientation: 'horizontal', width: 320, height: 80 },
    count: 400,
  },
} as const;

export type WarFixtureName = keyof typeof fixtureRegistry;
