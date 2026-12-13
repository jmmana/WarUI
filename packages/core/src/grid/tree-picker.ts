export interface TreePickerNode {
  readonly id: string;
  readonly name: string;
  readonly children?: readonly TreePickerNode[];
  /** Lazy node: children load on first expand. */
  readonly lazy?: boolean;
}

export interface TreePickerOptions {
  readonly treeData: readonly TreePickerNode[];
  readonly selectableNodes?: 'leaf' | 'any';
  readonly multiple?: boolean;
  readonly pathDisplay?: boolean;
  readonly loadChildren?: (
    node: TreePickerNode,
  ) => Promise<readonly TreePickerNode[]>;
}

export interface TreePicker {
  /** Visible node ids for a search. Ancestors of matches stay visible and expanded. */
  search(text: string): {
    visible: readonly string[];
    expanded: readonly string[];
  };
  pick(id: string): { ok: boolean; reason?: 'not-selectable' | 'missing' };
  expand(id: string): Promise<{ ok: boolean; error?: string }>;
  display(id: string): string;
  readonly value: () => readonly string[];
}

export function createTreePicker(options: TreePickerOptions): TreePicker {
  const selectable = options.selectableNodes ?? 'leaf';
  const nodes = new Map<
    string,
    {
      node: TreePickerNode;
      parent: string | null;
      children: readonly TreePickerNode[];
    }
  >();
  const index = (list: readonly TreePickerNode[], parent: string | null) => {
    for (const n of list) {
      nodes.set(n.id, { node: n, parent, children: n.children ?? [] });
      index(n.children ?? [], n.id);
    }
  };
  index(options.treeData, null);
  let value: string[] = [];
  const path = (id: string): string[] => {
    const e = nodes.get(id);
    return e ? [...(e.parent ? path(e.parent) : []), e.node.name] : [];
  };
  const hasChildren = (id: string) =>
    (nodes.get(id)?.children.length ?? 0) > 0 || !!nodes.get(id)?.node.lazy;
  return {
    value: () => value.filter((id) => nodes.has(id)),
    search(text) {
      const needle = text.trim().toLowerCase();
      if (needle === '') return { visible: [...nodes.keys()], expanded: [] };
      const visible = new Set<string>();
      const expanded = new Set<string>();
      for (const [id, e] of nodes) {
        if (!e.node.name.toLowerCase().includes(needle)) continue;
        visible.add(id);
        for (let p = e.parent; p; p = nodes.get(p)!.parent) {
          visible.add(p);
          expanded.add(p);
        }
      }
      return {
        visible: [...nodes.keys()].filter((id) => visible.has(id)),
        expanded: [...expanded],
      };
    },
    pick(id) {
      if (!nodes.has(id)) return { ok: false, reason: 'missing' };
      if (selectable === 'leaf' && hasChildren(id))
        return { ok: false, reason: 'not-selectable' };
      if (options.multiple) {
        // A parent and its child are never both selected.
        const related = (a: string, b: string): boolean => {
          for (let p = nodes.get(a)?.parent; p; p = nodes.get(p)!.parent)
            if (p === b) return true;
          return false;
        };
        value = value.filter(
          (v) => v !== id && !related(v, id) && !related(id, v),
        );
        value.push(id);
      } else value = [id];
      return { ok: true };
    },
    async expand(id) {
      const e = nodes.get(id);
      if (!e) return { ok: false, error: 'missing' };
      if (e.node.lazy && e.children.length === 0 && options.loadChildren) {
        try {
          const kids = await options.loadChildren(e.node);
          nodes.set(id, { ...e, children: kids });
          index(kids, id);
        } catch (error) {
          return {
            ok: false,
            error: error instanceof Error ? error.message : 'load failed',
          };
        }
      }
      return { ok: true };
    },
    display(id) {
      return options.pathDisplay
        ? path(id).join(' / ')
        : (nodes.get(id)?.node.name ?? id);
    },
  };
}
