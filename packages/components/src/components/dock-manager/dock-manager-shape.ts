/** True when every node and pane of a tree is an object in a list. */
export function parseIsDrawable(node: unknown): boolean {
  if (!node || typeof node !== 'object') return false;
  const { children, panes } = node as { children?: unknown; panes?: unknown };
  const isList = (value: unknown, test: (item: unknown) => boolean): boolean =>
    value === undefined || (Array.isArray(value) && value.every(test));
  return (
    isList(children, parseIsDrawable) &&
    isList(panes, (pane) => !!pane && typeof pane === 'object')
  );
}
