/** Reports one fault of a layout. */
export type Add = (code: string, path: string, message: string) => void;

export type Node = Record<string, unknown> & { children?: Node[] };

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

/** A value as text, a BigInt included. */
export function formatValue(value: unknown): string {
  return typeof value === 'bigint' ? `${value}n` : JSON.stringify(value);
}

/** The items of a list that are objects; every other one is reported. */
function getObjects(
  value: unknown,
  path: string,
  add: Add,
): Record<string, unknown>[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) {
    add('invalid-list', path, 'Must be a list');
    return undefined;
  }
  return value.flatMap((item: unknown, i) => {
    if (isObject(item)) return [item];
    add('invalid-item', `${path}[${i}]`, 'Must be an object');
    return [];
  });
}

/** The sizes of a split, or nothing when one cannot be a share. */
function getSizeList(
  value: unknown,
  path: string,
  add: Add,
): number[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) {
    add('invalid-list', path, 'Must be a list');
    return undefined;
  }
  let isUsable = true;
  value.forEach((size: unknown, i) => {
    if (typeof size === 'number' && Number.isFinite(size) && size >= 0) return;
    isUsable = false;
    const text = `${formatValue(size)} is not a share of zero or more`;
    add('invalid-size', `${path}[${i}]`, text);
  });
  return isUsable ? (value as number[]) : undefined;
}

/**
 * A copy of a node that is safe to walk: what has the wrong shape is reported
 * and left out, so the other checks can go on. Never throws.
 */
export function parseShape(value: unknown, path: string, add: Add): Node {
  if (!isObject(value)) {
    add('invalid-node', path, 'Node must be an object');
    return { type: 'tabs', panes: [] };
  }
  const node: Record<string, unknown> = { ...value };
  const { children, panes, splitters, sizes } = value;
  if (children !== undefined) {
    if (Array.isArray(children))
      node['children'] = children.map((child: unknown, i) =>
        parseShape(child, `${path}.children[${i}]`, add),
      );
    else {
      add('invalid-list', `${path}.children`, 'Must be a list');
      delete node['children'];
    }
  }
  const list = getObjects(panes, `${path}.panes`, add);
  if (list) node['panes'] = list;
  else delete node['panes'];
  if (list && list.length !== (panes as unknown[]).length)
    delete node['activePaneId'];
  if (sizes !== undefined) {
    const kept = getSizeList(sizes, `${path}.sizes`, add);
    if (kept) node['sizes'] = kept;
    else delete node['sizes'];
  }
  // A splitter without options may be left empty.
  if (splitters !== undefined && !Array.isArray(splitters))
    add('invalid-list', `${path}.splitters`, 'Must be a list');
  else
    (splitters as unknown[] | undefined)?.forEach((item, i) => {
      if (item === null || item === undefined || isObject(item)) return;
      add('invalid-item', `${path}.splitters[${i}]`, 'Must be an object');
    });
  return node as Node;
}
