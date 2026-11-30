/**
 * Document area vs tool panes (DOCK-A01-F04, issue #288).
 *
 * Pure, framework-free helpers over the plain JSON layout tree. The tree is
 * never mutated: every operation returns a new root, or the same root
 * reference when nothing changed.
 */

export type PaneKind = 'document' | 'tool';

export interface DockPane {
  id: string;
  kind: PaneKind;
  title?: string;
  /** Unknown properties are preserved. */
  [property: string]: unknown;
}

export interface DockNode {
  type: string;
  id?: string;
  children?: DockNode[];
  panes?: DockPane[];
  activePaneId?: string | null;
  /** Unknown properties are preserved. */
  [property: string]: unknown;
}

export interface DocumentDescriptor {
  id: string;
  title?: string;
  /** Target document area; defaults to the first document area in the tree. */
  areaId?: string;
  [property: string]: unknown;
}

export class DockLayoutError extends Error {
  override name = 'DockLayoutError';
}

function walk(node: DockNode, visit: (node: DockNode) => void): void {
  visit(node);
  node.children?.forEach((child) => walk(child, visit));
}

function collect(root: DockNode, accept: (node: DockNode) => boolean) {
  const found: DockNode[] = [];
  walk(root, (node) => {
    if (accept(node)) found.push(node);
  });
  return found;
}

function rewrite(
  node: DockNode,
  replace: (original: DockNode, mapped: DockNode) => DockNode,
): DockNode {
  const mapped = node.children
    ? { ...node, children: node.children.map((c) => rewrite(c, replace)) }
    : node;
  return replace(node, mapped);
}

/** Returns all panes in document order, optionally filtered by kind. */
export function getPanes(root: DockNode, kind?: PaneKind): DockPane[] {
  return collect(root, (node) => Array.isArray(node.panes)).flatMap((node) =>
    (node.panes ?? []).filter((pane) => kind === undefined || pane.kind === kind),
  );
}

/** Returns the open documents in document order. Tool panes are excluded. */
export function getDocuments(root: DockNode): DockPane[] {
  return getPanes(root, 'document');
}

/**
 * Opens a document in a document area and activates it. Opening a document
 * that is already open activates it instead of duplicating it.
 */
export function openDocument(
  root: DockNode,
  descriptor: DocumentDescriptor,
): DockNode {
  const { areaId, ...rest } = descriptor;
  const pane: DockPane = {
    ...rest,
    title: descriptor.title ?? descriptor.id,
    kind: 'document',
  };
  const existing = getPanes(root).find((p) => p.id === pane.id);
  if (existing && existing.kind !== 'document') {
    throw new DockLayoutError(
      `Pane id "${pane.id}" is already used by a tool pane.`,
    );
  }
  const areas = collect(root, (node) => node.type === 'documentArea');
  const target = existing
    ? areas.find((a) => a.panes?.some((p) => p.id === pane.id))
    : areaId === undefined
      ? areas[0]
      : areas.find((a) => a.id === areaId);
  if (!target) {
    throw new DockLayoutError(
      `Cannot open document "${pane.id}": no matching document area.`,
    );
  }
  return rewrite(root, (original, mapped) =>
    original === target
      ? {
          ...mapped,
          panes: existing ? (target.panes ?? []) : [...(target.panes ?? []), pane],
          activePaneId: pane.id,
        }
      : mapped,
  );
}

/**
 * Closes a document. Tool panes are never closed by this function, and an
 * unknown id is a no-op; in both cases the same root is returned. If the
 * closed document was active, the next one is activated, or the previous one
 * if it was last, or null if the group is now empty.
 */
export function closeDocument(root: DockNode, paneId: string): DockNode {
  const holder = collect(root, (node) =>
    Boolean(node.panes?.some((p) => p.id === paneId && p.kind === 'document')),
  )[0];
  if (!holder) return root;
  const panes = holder.panes ?? [];
  const index = panes.findIndex((p) => p.id === paneId);
  const remaining = panes.filter((p) => p.id !== paneId);
  const activePaneId =
    holder.activePaneId === paneId
      ? ((remaining[index] ?? remaining[index - 1])?.id ?? null)
      : (holder.activePaneId ?? null);
  return rewrite(root, (original, mapped) =>
    original === holder ? { ...mapped, panes: remaining, activePaneId } : mapped,
  );
}