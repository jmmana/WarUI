/**
 * The layout as data to store and read back: `{ schemaVersion, mode?, layout }`.
 * Flags that say the default are left out; fields it does not know stay.
 */
import { FLAG_DEFAULTS } from './dashboard-editing-diff.js';
import type { DashboardItem } from './dashboard-layout-types.js';
import type { Mode } from './dashboard-editing-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

export const DASHBOARD_SCHEMA_VERSION = 1;

export interface DashboardDocument {
  schemaVersion: number;
  mode?: Mode;
  layout: DashboardItem[];
  [field: string]: unknown;
}

export type DashboardRestoreResult =
  { ok: true; mode?: Mode } | { ok: false; error: string };

/** The members of the element a restore writes. */
interface LayoutHost {
  items: DashboardItem[];
  edits: Record<string, DashboardItem[]>;
  declared(): DashboardItem[];
}

const PLACE = ['x', 'y', 'w', 'h'] as const;

/** Top-level fields of the last document read, which this dashboard does not know. */
const EXTRAS = new WeakMap<WarDashboardLayout, Record<string, unknown>>();

/** The current layout as a document. */
export function getDashboardDocument(
  host: WarDashboardLayout,
  includeMode?: boolean,
): DashboardDocument {
  const layout = host.getLayout().map((panel) => {
    const copy: Record<string, unknown> = { ...panel };
    for (const [flag, value] of Object.entries(FLAG_DEFAULTS))
      if (copy[flag] === value || copy[flag] === undefined) delete copy[flag];
    return copy as unknown as DashboardItem;
  });
  return {
    ...EXTRAS.get(host),
    schemaVersion: DASHBOARD_SCHEMA_VERSION,
    ...(includeMode ? { mode: host.mode } : {}),
    layout,
  };
}

/** Why this is no panel list; empty when it is one. */
function getLayoutError(layout: unknown): string {
  if (!Array.isArray(layout)) return '"layout" must be a list of panels';
  const seen = new Set<string>();
  for (const [index, panel] of (layout as DashboardItem[]).entries()) {
    if (typeof panel?.id !== 'string') return `panel ${index} has no "id"`;
    const bad = PLACE.find((key) => !Number.isInteger(panel[key]));
    if (bad) return `panel "${panel.id}": "${bad}" must be a whole number`;
    if (seen.has(panel.id)) return `panel "${panel.id}" is there twice`;
    seen.add(panel.id);
  }
  return '';
}

/** Text or data as a current document. Version 0 is the bare `getLayout()` list. */
export function parseDashboardDocument(
  input: unknown,
): { document: DashboardDocument } | { error: string } {
  let data = input;
  if (typeof input === 'string')
    try {
      data = JSON.parse(input) as unknown;
    } catch (error) {
      return { error: `not JSON: ${(error as Error).message}` };
    }
  const document = (
    Array.isArray(data)
      ? { schemaVersion: 0, layout: data as DashboardItem[] }
      : data
  ) as DashboardDocument | null;
  const version = document?.schemaVersion ?? 0;
  if (!document || typeof document !== 'object')
    return { error: 'not a dashboard layout' };
  if (version > DASHBOARD_SCHEMA_VERSION)
    return { error: `schemaVersion ${version} is newer than this dashboard` };
  const error = getLayoutError(document.layout);
  if (error) return { error };
  return {
    document: { ...document, schemaVersion: DASHBOARD_SCHEMA_VERSION },
  };
}

/** Puts a stored layout on the dashboard; a bad one changes nothing. */
export function applyDashboardDocument(
  host: WarDashboardLayout,
  input: unknown,
): DashboardRestoreResult {
  const parsed = parseDashboardDocument(input);
  if ('error' in parsed) {
    host.dispatchEvent(
      new CustomEvent('war-layout-error', {
        detail: { error: parsed.error },
        bubbles: true,
        composed: true,
      }),
    );
    return { ok: false, error: parsed.error };
  }
  const self = host as unknown as LayoutHost;
  const now = new Map(self.declared().map((panel) => [panel.id, panel]));
  self.edits = {};
  self.items = parsed.document.layout.map((panel) => {
    // Data cannot carry functions: the panel on the page keeps its own.
    const own = Object.entries(now.get(panel.id) ?? {}).filter(
      ([, value]) => typeof value === 'function',
    );
    return { ...Object.fromEntries(own), ...panel };
  });
  const { mode } = parsed.document;
  const extras: Record<string, unknown> = { ...parsed.document };
  for (const key of ['mode', 'layout', 'schemaVersion']) delete extras[key];
  EXTRAS.set(host, extras);
  return { ok: true, ...(mode ? { mode } : {}) };
}
