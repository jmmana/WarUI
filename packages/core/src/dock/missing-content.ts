/**
 * Unknown or missing content handling on restore (DOCK-A01-F19, issue #288).
 *
 * Framework-free and DOM-free. A pane references its content through the
 * optional `contentKey` property. When a layout is loaded, panes whose key is
 * not available follow a policy:
 *
 * - 'placeholder': the layout is left untouched; the pane is reported as a
 *   placeholder so the renderer can show an accessible message. Its id,
 *   contentKey and params are never changed, so saving the layout keeps them.
 * - 'remove': the panes are removed and containers that became empty are
 *   normalized away (the root is always kept).
 * - 'callback': `resolveMissing` is called once per missing pane and may return
 *   a substitute contentKey. The layout still keeps the original contentKey;
 *   the substitute is only reported as `renderKey`. A substitute that is also
 *   unavailable (or a throwing callback) results in a placeholder, with no
 *   further calls, so there is no loop.
 *
 * Panes without a string `contentKey` are never considered missing.
 */
import { getPanes, type DockNode, type DockPane } from './document-area.js';
import { normalizeLayout, normalizeSizes, type DockLayout } from './layout.js';

export type MissingContentPolicy = 'placeholder' | 'remove' | 'callback';
export type MissingOutcome = 'placeholder' | 'removed' | 'substituted';

export interface DockPlaceholderAction {
  id: string;
  label: string;
}

export interface DockPlaceholderView {
  /** Accessible message explaining why the content is unavailable. */
  message: string;
  /** Keyboard reachable actions, e.g. { id: 'close', label: 'Close pane' }. */
  actions: DockPlaceholderAction[];
}

export type DockPlaceholderRenderer = (pane: DockPane) => DockPlaceholderView;

export interface MissingContentOptions {
  /** Tells whether content is registered for a contentKey. */
  isAvailable: (contentKey: string) => boolean;
  /** Default: 'placeholder'. */
  missingContent?: MissingContentPolicy;
  /** Used by the 'callback' policy. Returns a substitute contentKey. */
  resolveMissing?: (pane: DockPane) => string | null | undefined;
  /** Replaces the default placeholder message and actions. */
  placeholderRenderer?: DockPlaceholderRenderer;
}

export interface MissingPane {
  paneId: string;
  contentKey: string;
  outcome: MissingOutcome;
  /** Substitute contentKey to render, for outcome 'substituted'. */
  renderKey?: string | undefined;
  /** Placeholder content, for outcome 'placeholder'. */
  view?: DockPlaceholderView | undefined;
}

export interface MissingContentEvent {
  policy: MissingContentPolicy;
  /** Every affected pane id, once per load. */
  paneIds: string[];
  panes: MissingPane[];
}

export interface MissingContentLoad {
  /** Normalized layout to render and save. */
  layout: DockLayout;
  missing: MissingPane[];
}

export interface MissingContentHandler {
  /** Resolves missing content for a layout. Resets earlier pending state. */
  load(layout: DockLayout): MissingContentLoad;
  /**
   * Call when content for `key` became available. Returns the ids of the
   * placeholder or substituted panes that must now be hydrated in place.
   */
  contentAvailable(key: string): string[];
  /** Panes still showing a placeholder or a substitute. */
  getPending(): MissingPane[];
  on(
    type: 'missingContent',
    listener: (event: MissingContentEvent) => void,
  ): () => void;
}

export function defaultPlaceholder(pane: DockPane): DockPlaceholderView {
  const key = typeof pane.contentKey === 'string' ? pane.contentKey : pane.id;
  return {
    message: `"${pane.title ?? pane.id}" is unavailable because its content "${key}" is not registered.`,
    actions: [{ id: 'close', label: 'Close pane' }],
  };
}

function prune(
  node: DockNode,
  ids: ReadonlySet<string>,
  isRoot: boolean,
): DockNode | undefined {
  const out: DockNode = { ...node };
  let touched = false;
  if (Array.isArray(node.panes)) {
    const kept = node.panes.filter((pane) => !ids.has(pane.id));
    touched = kept.length !== node.panes.length;
    if (touched) {
      out.panes = kept;
      out.activePaneId = kept.some((pane) => pane.id === node.activePaneId)
        ? node.activePaneId
        : (kept[0]?.id ?? null);
    }
  }
  if (Array.isArray(node.children)) {
    const sizes = Array.isArray(node.sizes) ? (node.sizes as number[]) : [];
    const children: DockNode[] = [];
    const keptSizes: number[] = [];
    for (const [index, child] of node.children.entries()) {
      const next = prune(child, ids, false);
      if (next) {
        children.push(next);
        keptSizes.push(sizes[index] ?? 0);
      } else {
        touched = true;
      }
    }
    out.children = children;
    if (touched && node.type === 'split') {
      out.sizes = normalizeSizes(keptSizes, children.length).sizes;
    }
  }
  const empty =
    (out.panes?.length ?? 0) === 0 && (out.children?.length ?? 0) === 0;
  return touched && empty && !isRoot ? undefined : out;
}

export function createMissingContentHandler(
  options: MissingContentOptions,
): MissingContentHandler {
  const policy = options.missingContent ?? 'placeholder';
  const renderPlaceholder = options.placeholderRenderer ?? defaultPlaceholder;
  const pending = new Map<string, MissingPane>();
  const listeners = new Set<(event: MissingContentEvent) => void>();

  const missingKey = (pane: DockPane): string | undefined => {
    const key = pane.contentKey;
    return typeof key === 'string' && !options.isAvailable(key) ? key : undefined;
  };

  const substitute = (pane: DockPane): string | undefined => {
    if (!options.resolveMissing) return undefined;
    try {
      const key = options.resolveMissing(pane);
      return typeof key === 'string' && options.isAvailable(key) ? key : undefined;
    } catch {
      return undefined;
    }
  };

  return {
    load(input) {
      const normalized = normalizeLayout(input).layout;
      pending.clear();

      const found = new Map<string, { pane: DockPane; key: string }>();
      for (const pane of getPanes(normalized.root)) {
        const key = missingKey(pane);
        if (key !== undefined && !found.has(pane.id)) {
          found.set(pane.id, { pane, key });
        }
      }

      const missing: MissingPane[] = [];
      for (const { pane, key } of found.values()) {
        if (policy === 'remove') {
          missing.push({ paneId: pane.id, contentKey: key, outcome: 'removed' });
          continue;
        }
        if (policy === 'callback') {
          const renderKey = substitute(pane);
          if (renderKey !== undefined) {
            const entry: MissingPane = {
              paneId: pane.id,
              contentKey: key,
              outcome: 'substituted',
              renderKey,
            };
            missing.push(entry);
            pending.set(pane.id, entry);
            continue;
          }
        }
        const entry: MissingPane = {
          paneId: pane.id,
          contentKey: key,
          outcome: 'placeholder',
          view: renderPlaceholder(pane),
        };
        missing.push(entry);
        pending.set(pane.id, entry);
      }

      const layout: DockLayout =
        policy === 'remove' && found.size > 0
          ? {
              ...normalized,
              root:
                prune(normalized.root, new Set(found.keys()), true) ??
                normalized.root,
            }
          : normalized;

      if (missing.length > 0) {
        const event: MissingContentEvent = {
          policy,
          paneIds: missing.map((m) => m.paneId),
          panes: missing.map((m) => ({ ...m })),
        };
        for (const listener of [...listeners]) listener(event);
      }
      return { layout, missing: missing.map((m) => ({ ...m })) };
    },

    contentAvailable(key) {
      const ids: string[] = [];
      for (const [id, entry] of pending) {
        if (entry.contentKey === key) {
          ids.push(id);
          pending.delete(id);
        }
      }
      return ids;
    },

    getPending: () => [...pending.values()].map((m) => ({ ...m })),

    on(_type, listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}