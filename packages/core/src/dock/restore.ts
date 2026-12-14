/** Missing content, pane state, bounds reconciliation (DOCK-A01-F19..F21, #288). */
import type { DockPane } from './document-area.js';
import type { FloatBounds, FloatingWindow } from './floating.js';
import { getFloating } from './floating.js';
import type { DockLayout } from './layout.js';
import { allRoots, clone, visit } from './tree.js';

export type MissingStrategy = 'placeholder' | 'remove' | 'callback';

export interface MissingReport {
  paneId: string;
  contentKey: string;
  action: 'kept' | 'placeholder' | 'removed' | 'replaced';
}

export function handleMissingContent(
  layout: DockLayout,
  contentAvailable: (key: string) => boolean,
  options: {
    missingContent?: MissingStrategy;
    resolveMissing?: (pane: DockPane) => DockPane | null;
  } = {},
): { layout: DockLayout; report: MissingReport[] } {
  const out = clone(layout);
  const report: MissingReport[] = [];
  const strategy = options.missingContent ?? 'placeholder';
  for (const root of allRoots(out)) {
    visit(root, (n) => {
      if (!n.panes) return;
      const next: DockPane[] = [];
      for (const pane of n.panes) {
        const key = pane['contentKey'];
        if (typeof key !== 'string' || contentAvailable(key)) {
          next.push(pane);
          continue;
        }
        if (strategy === 'remove')
          report.push({ paneId: pane.id, contentKey: key, action: 'removed' });
        else if (strategy === 'callback') {
          const replacement = options.resolveMissing?.(pane) ?? null;
          if (replacement) {
            next.push(replacement);
            report.push({
              paneId: pane.id,
              contentKey: key,
              action: 'replaced',
            });
          } else
            report.push({
              paneId: pane.id,
              contentKey: key,
              action: 'removed',
            });
        } else {
          next.push({ ...pane, placeholder: true });
          report.push({
            paneId: pane.id,
            contentKey: key,
            action: 'placeholder',
          });
        }
      }
      n.panes = next;
      if (!next.some((p) => p.id === n.activePaneId))
        n.activePaneId = next[0]?.id ?? null;
    });
  }
  return { layout: out, report };
}

export function updatePaneState(
  layout: DockLayout,
  paneId: string,
  state: unknown,
  maxBytes = Infinity,
): DockLayout {
  const size = new TextEncoder().encode(JSON.stringify(state)).length;
  if (size > maxBytes)
    throw new RangeError(`Pane state is ${size} bytes, limit ${maxBytes}`);
  const out = clone(layout);
  let found = false;
  for (const r of allRoots(out)) {
    visit(r, (n) =>
      n.panes?.forEach((p) => {
        if (p.id === paneId) {
          p['paneState'] = state;
          found = true;
        }
      }),
    );
  }
  if (!found) throw new Error(`Unknown pane: ${paneId}`);
  return out;
}

export type BoundsStrategy = 'clamp' | 'scale' | 'cascade' | 'none';

export function reconcileBounds(
  layout: DockLayout,
  viewport: { width: number; height: number },
  options: {
    boundsStrategy?: BoundsStrategy;
    minVisiblePx?: number;
    savedViewport?: { width: number; height: number };
  } = {},
): { layout: DockLayout; adjusted: string[] } {
  const strategy = options.boundsStrategy ?? 'clamp';
  const min = options.minVisiblePx ?? 40;
  const out = clone(layout);
  const adjusted: string[] = [];
  if (strategy === 'none') return { layout: out, adjusted };
  const list = getFloating(out);
  list.forEach((w: FloatingWindow, i) => {
    const before: FloatBounds = { ...w.bounds };
    const b = w.bounds;
    if (strategy === 'scale' && options.savedViewport) {
      const fx = viewport.width / options.savedViewport.width;
      const fy = viewport.height / options.savedViewport.height;
      b.x *= fx;
      b.width *= fx;
      b.y *= fy;
      b.height *= fy;
    }
    if (strategy === 'cascade') {
      b.x = 24 * (i + 1);
      b.y = 24 * (i + 1);
    }
    b.width = Math.min(b.width, viewport.width);
    b.height = Math.min(b.height, viewport.height);
    b.x = Math.min(Math.max(b.x, min - b.width), viewport.width - min);
    b.y = Math.min(Math.max(b.y, 0), viewport.height - min);
    b.x = Math.round(b.x);
    b.y = Math.round(b.y);
    b.width = Math.round(b.width);
    b.height = Math.round(b.height);
    if (JSON.stringify(before) !== JSON.stringify(b)) adjusted.push(w.id);
  });
  return { layout: out, adjusted };
}
