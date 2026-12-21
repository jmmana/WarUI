import type { PivotAxisNode } from './pivot-engine.js';

export const SEP = '\u0001';

export const pathKey = (p: readonly string[]): string =>
  p.map((k) => `\u0000${k}`).join('');

export const splitKey = (k: string): [string[], string[]] => {
  const [r = '', c = ''] = k.split(SEP);
  return [r.split('\u0000').slice(1), c.split('\u0000').slice(1)];
};

export const num = (v: unknown): number | undefined =>
  typeof v === 'number' && Number.isFinite(v) ? v : undefined;

export const close = (a: number, b: number): boolean =>
  a === b || Math.abs(a - b) <= 1e-12 * Math.max(Math.abs(a), Math.abs(b));


export function index(tree: PivotAxisNode): Map<string, PivotAxisNode> {
  const m = new Map<string, PivotAxisNode>();
  const walk = (n: PivotAxisNode) => {
    m.set(pathKey(n.path), n);
    n.children.forEach(walk);
  };
  walk(tree);
  return m;
}


/** Every node of one level, in display (depth first) order. */
export function levelNodes(
  m: Map<string, PivotAxisNode>,
  level: string,
): PivotAxisNode[] {
  const list = [...m.values()].filter((n) => n.level === level);
  const order = new Map<PivotAxisNode, number>();
  let i = 0;
  const walk = (n: PivotAxisNode) => {
    order.set(n, i++);
    n.children.forEach(walk);
  };
  const root = m.get('');
  if (root) walk(root);
  return list.sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
}
