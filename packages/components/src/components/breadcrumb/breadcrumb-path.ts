import type { WarBreadcrumbItem } from './war-breadcrumb.js';

export type WarBreadcrumbNode = Readonly<Record<string, unknown>>;

function decode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function urlTrail(
  address: string,
  labels: Readonly<Record<string, string>>,
  format?: (segment: string, index: number) => string,
): WarBreadcrumbItem[] {
  let pathname: string;
  try {
    const url = new URL(address, 'https://breadcrumb.invalid/');
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return [];
    pathname = url.pathname;
  } catch {
    return [];
  }
  let path = '';
  return pathname
    .split('/')
    .filter(Boolean)
    .map((segment, index) => {
      path += '/' + segment;
      const value = decode(segment);
      return {
        href: path,
        label: Object.hasOwn(labels, value)
          ? labels[value]!
          : (format?.(value, index) ?? value.replace(/[-_]+/g, ' ')),
      };
    });
}

export function hierarchyTrail(
  tree: readonly WarBreadcrumbNode[],
  currentId: string | number,
  idField: string,
  parentField: string,
): { items: WarBreadcrumbItem[]; cycle: boolean } {
  const byId = new Map(tree.map((node) => [node[idField], node]));
  const items: WarBreadcrumbItem[] = [];
  const visited = new Set<unknown>();
  let id: unknown = currentId;
  while (id !== null && id !== undefined) {
    if (visited.has(id)) return { items: [], cycle: true };
    const node = byId.get(id);
    if (!node) break;
    visited.add(id);
    items.push({
      label:
        typeof node.label === 'string'
          ? node.label
          : typeof id === 'string' || typeof id === 'number'
            ? String(id)
            : '',
      ...(typeof node.href === 'string' ? { href: node.href } : {}),
      ...(typeof id === 'string' || typeof id === 'number'
        ? { id: String(id) }
        : {}),
    });
    id = node[parentField];
  }
  return { items: items.reverse(), cycle: false };
}
