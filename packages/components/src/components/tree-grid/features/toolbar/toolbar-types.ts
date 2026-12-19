import type { TemplateResult } from 'lit';
import type { WarTreeGrid } from '../../war-tree-grid.js';

export interface ToolbarItem {
  id: string;
  type?: 'button' | 'toggle' | 'search' | 'custom';
  label?: string;
  icon?: string;
  command?: string;
  pressed?: (api: WarTreeGrid['api']) => boolean;
  render?: (api: WarTreeGrid['api']) => TemplateResult | HTMLElement | string;
}

export interface ToolbarConfig {
  items?: readonly (ToolbarItem | string)[];
  position?: 'top' | 'bottom';
  overflow?: 'menu' | 'none' | { maxVisible?: number };
  ariaLabel?: string;
}

export interface TreeToolbarProps {
  toolbar?: boolean | ToolbarConfig;
  toolbarRender?: (api: WarTreeGrid['api']) => TemplateResult | HTMLElement;
}

export const TREE_TOOLBAR_BUILTINS = [
  'quickFilter',
  'expandAll',
  'collapseAll',
  'density',
  'export',
] as const;
