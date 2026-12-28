import type { DockNode } from '@warlockcode/warui-core/dock/document-area';

/** The options a child of a split may set, all optional. */
export interface SplitChild {
  size?: number | string;
  minSize?: number | string;
  maxSize?: number | string;
  fixed?: boolean;
  resizable?: boolean;
  resizePriority?: number;
  collapsible?: boolean;
  collapsedSize?: number;
  collapseThreshold?: number;
  collapsed?: boolean;
}

/** The options of a child of a split. */
export function getChild(node: DockNode, index: number): SplitChild {
  return (node.children?.[index] ?? {}) as unknown as SplitChild;
}

/** The pixels of a `'240px'` value, or null for any other. */
export function parsePixels(value: unknown): number | null {
  const match = /^\s*(\d+(?:\.\d+)?)px\s*$/.exec(String(value));
  return typeof value === 'string' && match ? Number(match[1]) : null;
}

/** The share of a `'30%'` value, or null for any other. */
export function parsePercent(value: unknown): number | null {
  const match = /^\s*(\d+(?:\.\d+)?)%\s*$/.exec(String(value));
  return typeof value === 'string' && match ? Number(match[1]) / 100 : null;
}
