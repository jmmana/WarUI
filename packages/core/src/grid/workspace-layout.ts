export type WarGridLayoutNode =
  | { readonly type: 'panel'; readonly id: string }
  | {
      readonly type: 'split';
      readonly direction: 'row' | 'column';
      readonly sizes: readonly number[];
      readonly children: readonly WarGridLayoutNode[];
    }
  | {
      readonly type: 'tabs';
      readonly active: number;
      readonly children: readonly WarGridLayoutNode[];
    };

/** Lists panel ids in a layout tree. */
export function getGridWorkspacePanels(node: WarGridLayoutNode): string[] {
  return node.type === 'panel'
    ? [node.id]
    : node.children.flatMap(getGridWorkspacePanels);
}

/** Validates a layout: split sizes sum to 100, unique panel ids and tab index in range. */
export function validateGridWorkspace(node: WarGridLayoutNode): string[] {
  const errors: string[] = [];
  const ids = getGridWorkspacePanels(node);
  for (const id of ids.filter((x, i) => ids.indexOf(x) !== i))
    errors.push(`Duplicate panel ${id}`);
  const walk = (n: WarGridLayoutNode) => {
    if (
      n.type === 'split' &&
      Math.round(n.sizes.reduce((a, b) => a + b, 0)) !== 100
    )
      errors.push('Split sizes must sum to 100');
    if (n.type === 'tabs' && (n.active < 0 || n.active >= n.children.length))
      errors.push('Active tab is out of range');
    if (n.type !== 'panel') n.children.forEach(walk);
  };
  walk(node);
  return errors;
}

/** Round-trips a workspace through JSON, rejecting invalid layouts. */
export function restoreGridWorkspace(json: string): WarGridLayoutNode {
  const node = JSON.parse(json) as WarGridLayoutNode;
  const errors = validateGridWorkspace(node);
  if (errors.length) throw new Error(errors.join('; '));
  return node;
}
