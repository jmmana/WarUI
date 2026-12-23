import { type TreeRow, type TreeNode, nodeState } from './tree-model.js';

export const press = (event: KeyboardEvent): string => {
  const mods = [
    event.ctrlKey && 'Ctrl',
    event.altKey && 'Alt',
    event.metaKey && 'Meta',
    event.shiftKey && event.key.length > 1 && 'Shift',
  ].filter(Boolean);
  return [...mods, event.key].join('+');
};


/** Builds the error of a rejected reveal. */
export function revealError(code: string): Error {
  return Object.assign(new Error(code), { code });
}


/** Lists the nodes from the root down to the row. */
export function getNodeChain(row: TreeRow) {
  const chain: TreeNode[] = [];
  for (let n: TreeNode | undefined = row.node; n; n = nodeState(n).parent)
    chain.unshift(n);
  return chain;
}
