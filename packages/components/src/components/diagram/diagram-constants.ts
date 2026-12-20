import { themes } from '@warlockcode/warui-themes';
import type { DiagramNode } from '@warlockcode/warui-core/diagram/model';
import type { DiagramNodeStyle } from '@warlockcode/warui-core/diagram/style';
import type { DiagramLayoutType } from '@warlockcode/warui-core/diagram/layout';

/** Built-in state styles; shape, class and node styles can override them. */
export const NODE_THEME: DiagramNodeStyle = {
  states: {
    highlighted: {
      stroke: 'var(--war-diagram-highlight, var(--war-color-focus-ring))',
      strokeWidth: 4,
    },
    selected: {
      stroke: 'var(--war-diagram-selection, var(--war-color-focus-ring))',
      strokeWidth: 3,
    },
    disabled: { opacity: 0.5 },
  },
};

export function badgeWidth(text: string): number {
  return 10 + text.length * 6;
}

export function badgeOffset(tags: readonly string[], index: number): number {
  return tags.slice(0, index).reduce((sum, t) => sum + badgeWidth(t) + 3, 0);
}

/** Shared tokens a diagram pinned to `light` or `dark` overrides on itself. */
export const PALETTE_TOKENS = [
  'surface', 'on-surface', 'primary', 'on-primary', 'primary-container',
  'on-primary-container', 'border', 'border-subtle', 'focus-ring',
  'danger', 'success',
] as const;

export const palette = (name: 'light' | 'dark') =>
  PALETTE_TOKENS.map((n) => `--war-color-${n}:${themes[name][n]};`).join('');

export const CHANGE_EVENTS = new Set([
  'node-add',
  'node-move',
  'node-resize',
  'transform-resize',
  'transform-rotate',
  'port-connect',
  'reconnect',
  'port-add',
  'port-update',
  'port-remove',
  'shape-change',
  'connector-add',
  'connector-remove',
  'table-add',
  'relationship-create',
  'relationship-change',
  'relationship-remove',
  'group-collapse',
  'group-expand',
  'group-parent-change',
]);

export const LAYOUT_PRESETS = new Set<DiagramLayoutType>(['hierarchical', 'tree', 'radial', 'force', 'circular', 'grid', 'orgchart', 'mindmap', 'flowchart']);

export function nodeLabel(node: DiagramNode): string {
  const label = node.data?.label;
  return typeof label === 'string' ? label : node.id;
}
