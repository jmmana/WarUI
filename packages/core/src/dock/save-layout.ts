/**
 * Save full layout (DOCK-A01-F09, issue #288).
 *
 * Framework-free and DOM-free. `saveLayout()` returns a synchronous, deep
 * copy of the workspace as a JSON-serializable snapshot:
 * `{ schemaVersion, root, floating?, meta?, ...unknown properties }`.
 *
 * Conventions understood by the save options:
 * - floating windows live in the layout's `floating` array; each entry may
 *   hold its own `root` node;
 * - a hidden pane has `hidden: true`; excluding hidden panes also moves the
 *   active pane of a group to its first remaining pane (or null);
 * - per-pane UI state lives in the pane's `state` property.
 *
 * All three options default to true (a complete snapshot). The snapshot is
 * built from the committed model, so saving during a drag reflects the state
 * before the drag. `beforeSave` listeners may only add serializable metadata
 * under `meta`; they never see or change the structure.
 */
import { DockLayoutError, type DockNode } from './document-area.js';
import { findNonSerializable } from './content-binding.js';
import type { DockLayout } from './layout.js';

export const LAYOUT_SCHEMA_VERSION = 1;

export interface SaveLayoutOptions {
  includeFloating?: boolean;
  includeHidden?: boolean;
  includePaneState?: boolean;
}

export interface FloatingWindowSnapshot {
  id?: string;
  root?: DockNode;
  [property: string]: unknown;
}

export interface LayoutSnapshot {
  schemaVersion: number;
  root: DockNode;
  floating?: FloatingWindowSnapshot[] | undefined;
  meta?: Record<string, unknown> | undefined;
  [property: string]: unknown;
}

export interface BeforeSaveEvent {
  /** Mutable metadata; saved under the reserved `meta` key. */
  meta: Record<string, unknown>;
  readonly options: Readonly<Required<SaveLayoutOptions>>;
}

export interface LayoutSource {
  getLayout(): DockLayout;
}

export interface LayoutSaver {
  saveLayout(options?: SaveLayoutOptions): LayoutSnapshot;
  on(type: 'beforeSave', listener: (event: BeforeSaveEvent) => void): () => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function prune(node: DockNode, options: Required<SaveLayoutOptions>): void {
  if (Array.isArray(node.panes)) {
    if (!options.includeHidden) {
      const visible = node.panes.filter((pane) => pane.hidden !== true);
      if (visible.length !== node.panes.length) {
        node.panes = visible;
        if (!visible.some((pane) => pane.id === node.activePaneId)) {
          node.activePaneId = visible[0]?.id ?? null;
        }
      }
    }
    if (!options.includePaneState) {
      for (const pane of node.panes) delete pane.state;
    }
  }
  node.children?.forEach((child) => prune(child, options));
}

export function createLayoutSaver(source: LayoutSource): LayoutSaver {
  const listeners = new Set<(event: BeforeSaveEvent) => void>();

  return {
    saveLayout(options = {}) {
      const resolved: Required<SaveLayoutOptions> = {
        includeFloating: options.includeFloating ?? true,
        includeHidden: options.includeHidden ?? true,
        includePaneState: options.includePaneState ?? true,
      };
      // getLayout() returns a deep copy, so the live layout is never touched.
      const snapshot = Object.assign(
        { schemaVersion: LAYOUT_SCHEMA_VERSION },
        source.getLayout(),
        { schemaVersion: LAYOUT_SCHEMA_VERSION },
      ) as LayoutSnapshot;

      if (!resolved.includeFloating) delete snapshot.floating;
      prune(snapshot.root, resolved);
      if (Array.isArray(snapshot.floating)) {
        for (const window of snapshot.floating) {
          if (isRecord(window) && isRecord(window.root)) {
            prune(window.root as DockNode, resolved);
          }
        }
      }

      const hadMeta = isRecord(snapshot.meta);
      const meta: Record<string, unknown> = isRecord(snapshot.meta) ? snapshot.meta : {};
      const event: BeforeSaveEvent = { meta, options: Object.freeze({ ...resolved }) };
      for (const listener of [...listeners]) listener(event);
      const bad = findNonSerializable(meta, 'meta');
      if (bad !== undefined) {
        throw new DockLayoutError(`Snapshot metadata is not serializable at "${bad}".`);
      }
      if (hadMeta || Object.keys(meta).length > 0) {
        snapshot.meta = JSON.parse(JSON.stringify(meta)) as Record<string, unknown>;
      }
      return snapshot;
    },

    on(_type, listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}