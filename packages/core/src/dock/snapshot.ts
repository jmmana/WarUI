/** Save/restore, versioned schema, reset (DOCK-A01-F09, F10, F11, F14; #288). */
import type { DockNode } from './document-area.js';
import type { DockLayout } from './layout.js';
import { allRoots, clone, visit } from './tree.js';
import { createDockModel } from './layout.js';

export const SCHEMA_VERSION = 1;

export interface LayoutSnapshot extends DockLayout {
  schemaVersion: number;
  appVersion?: string;
}

export interface SaveOptions {
  includeFloating?: boolean;
  includeHidden?: boolean;
  includePaneState?: boolean;
  appVersion?: string;
}

export function saveLayout(
  layout: DockLayout,
  options: SaveOptions = {},
): LayoutSnapshot {
  const {
    includeFloating = true,
    includeHidden = true,
    includePaneState = true,
  } = options;
  const snap = clone(layout) as LayoutSnapshot;
  if (!includeFloating) delete snap['floating'];
  for (const root of allRoots(snap)) {
    visit(root, (n) => {
      if (!n.panes) return;
      if (!includeHidden) {
        n.panes = n.panes.filter((p) => p['hidden'] !== true);
        if (!n.panes.some((p) => p.id === n.activePaneId)) {
          n.activePaneId = n.panes[0]?.id ?? null;
        }
      }
      if (!includePaneState) n.panes.forEach((p) => void delete p['paneState']);
    });
  }
  snap.schemaVersion = SCHEMA_VERSION;
  if (options.appVersion !== undefined) snap.appVersion = options.appVersion;
  return snap;
}

export interface LoadOptions {
  onError?: 'throw' | 'fallback' | 'keep';
  fallback?: DockLayout;
  current?: DockLayout;
}

export interface LoadResult {
  layout: DockLayout;
  ok: boolean;
  error?: Error;
}

export function loadLayout(
  snapshot: unknown,
  options: LoadOptions = {},
): LoadResult {
  try {
    const model = createDockModel(clone(snapshot) as DockLayout);
    return { layout: model.getLayout(), ok: true };
  } catch (cause) {
    const error = cause instanceof Error ? cause : new Error(String(cause));
    const mode = options.onError ?? 'throw';
    if (mode === 'throw') throw error;
    const layout = mode === 'fallback' ? options.fallback : options.current;
    if (!layout) throw error;
    return { layout: clone(layout), ok: false, error };
  }
}

export function getVersionInfo(snapshot: Record<string, unknown>) {
  const v = snapshot['schemaVersion'];
  const schemaVersion = typeof v === 'number' ? v : 0;
  return {
    schemaVersion,
    appVersion:
      typeof snapshot['appVersion'] === 'string'
        ? snapshot['appVersion']
        : undefined,
    current: schemaVersion === SCHEMA_VERSION,
    newer: schemaVersion > SCHEMA_VERSION,
  };
}

export interface ResetOptions {
  scope?: string;
  keepDocuments?: boolean;
}

/** Resets to the default layout; optionally keeps open documents or one subtree. */
export function resetLayout(
  current: DockLayout,
  defaults: DockLayout,
  options: ResetOptions = {},
): DockLayout {
  const { scope = 'all', keepDocuments = false } = options;
  const next = clone(defaults);
  if (scope !== 'all' && scope !== 'tools') {
    const out = clone(current);
    let fresh: DockNode | undefined;
    for (const r of allRoots(next)) {
      visit(r, (m) => {
        if (m.id === scope) fresh = m;
      });
    }
    if (!fresh) return out;
    for (const r of allRoots(out)) {
      visit(r, (n, parent) => {
        if (n.id === scope && parent?.children && fresh) {
          parent.children[parent.children.indexOf(n)] = fresh;
        }
      });
    }
    return out;
  }
  if (keepDocuments || scope === 'tools') {
    const docs = new Map<string, unknown[]>();
    for (const r of allRoots(current)) {
      visit(r, (n) => {
        if (n.type === 'documentArea' && n.id) {
          docs.set(
            n.id,
            (n.panes ?? []).filter((p) => p.kind === 'document'),
          );
        }
      });
    }
    for (const r of allRoots(next)) {
      visit(r, (n) => {
        const kept = n.id ? docs.get(n.id) : undefined;
        if (n.type === 'documentArea' && kept && kept.length > 0) {
          n.panes = kept as typeof n.panes;
          n.activePaneId = (kept[0] as { id: string }).id;
        }
      });
    }
  }
  return next;
}
