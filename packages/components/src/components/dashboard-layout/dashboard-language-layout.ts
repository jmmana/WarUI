/** Stored layouts in logical columns, imports from physical ones, and logical handle names. */
import type {
  DashboardItem,
  DashboardResizeHandle,
} from './dashboard-layout-types.js';
import type {
  DashboardLayoutDocument,
  DashboardPhysicalItem,
} from './dashboard-language-types.js';
import { devWarn } from '../../base/dev-warn.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

const LOGICAL: Record<string, DashboardResizeHandle> = {
  'block-start': 'n',
  'block-end': 's',
  'inline-end': 'e',
  'inline-start': 'w',
  'start-start': 'nw',
  'start-end': 'ne',
  'end-start': 'sw',
  'end-end': 'se',
};
const PHYSICAL: Record<string, DashboardResizeHandle> = {
  top: 'n',
  bottom: 's',
  right: 'e',
  left: 'w',
  'top-left': 'nw',
  'top-right': 'ne',
  'bottom-left': 'sw',
  'bottom-right': 'se',
};
const MIRROR: Record<DashboardResizeHandle, DashboardResizeHandle> = {
  n: 'n',
  s: 's',
  e: 'w',
  w: 'e',
  ne: 'nw',
  nw: 'ne',
  se: 'sw',
  sw: 'se',
};

/**
 * Handles named by logical sides as the element's own names, where `e` is the
 * end of the line. A physical name is mapped by `dir`, with a warning.
 */
export function getDashboardHandles(
  names: readonly string[],
  dir: 'ltr' | 'rtl' = 'ltr',
): DashboardResizeHandle[] {
  return names.map((name) => {
    const physical = PHYSICAL[name];
    if (!physical) return LOGICAL[name] ?? (name as DashboardResizeHandle);
    devWarn(
      'war-dashboard-layout',
      `Use a logical handle name, not "${name}".`,
    );
    return dir === 'rtl' ? MIRROR[physical] : physical;
  });
}

/** Converts panels saved by physical position to logical columns. */
export function parsePhysicalLayout(
  items: readonly DashboardPhysicalItem[],
  source: { dir: 'ltr' | 'rtl'; columns: number },
): DashboardItem[] {
  if (source?.dir !== 'ltr' && source?.dir !== 'rtl')
    throw new TypeError(
      'parsePhysicalLayout needs the direction the layout was in.',
    );
  return items.map(({ id, left, top, width, height }) => ({
    id,
    x: source.dir === 'rtl' ? source.columns - left - width : left,
    y: top,
    w: width,
    h: height,
  }));
}

/** The layout as data with nothing that depends on the direction. */
export function getLayoutDocument(
  layout: readonly DashboardItem[],
  columns: number,
): DashboardLayoutDocument {
  return {
    version: 1,
    columns,
    items: layout.map(({ id, x, y, w, h, resizeHandles }) => ({
      id,
      x,
      y,
      w,
      h,
      ...(resizeHandles ? { resizeHandles } : {}),
    })),
  };
}

const isPlaced = (item: unknown): item is DashboardItem => {
  const panel = item as DashboardItem;
  return (
    typeof panel?.id === 'string' &&
    [panel.x, panel.y, panel.w, panel.h].every(Number.isFinite)
  );
};

/** The usable panels of a stored document; a document that is not one gives none. */
function parseLayoutDocument(input: unknown): DashboardItem[] {
  try {
    const data = (
      typeof input === 'string' ? JSON.parse(input) : input
    ) as DashboardLayoutDocument;
    return data?.version === 1 && Array.isArray(data.items)
      ? data.items.filter(isPlaced)
      : [];
  } catch {
    return [];
  }
}

/** Lays the stored panels over the ones shown; returns how many it placed. */
export function applyLayoutDocument(
  host: WarDashboardLayout,
  input: unknown,
): number {
  const stored = new Map(parseLayoutDocument(input).map((p) => [p.id, p]));
  if (!stored.size) return 0;
  const layout = host.getLayout().map((p) => ({ ...p, ...stored.get(p.id) }));
  host.setLayout(layout);
  return layout.filter((p) => stored.has(p.id)).length;
}

/** Sets logical handle names on the dashboard, or on the panel `id`. */
export function applyResizeHandles(
  host: WarDashboardLayout,
  names: readonly string[],
  dir: 'ltr' | 'rtl',
  id?: string,
): void {
  const handles = getDashboardHandles(names, dir);
  if (id === undefined) host.resizeHandles = handles;
  else
    host.items = host.items.map((p: DashboardItem) =>
      p.id === id ? { ...p, resizeHandles: handles } : p,
    );
}
