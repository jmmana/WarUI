import type { WarTreeGrid } from './war-tree-grid.js';
import type { Command } from './tree-commands.js';
import type { ContextMenuItem } from './tree-menu.js';
import type { ToolbarItem } from './features/toolbar.js';
import type { StatusPanel } from './features/status.js';
import type { TreeGridEvent } from './tree-api.js';

/** Extend through module augmentation: `interface TreeApiExtensions { myMethod(): void }`. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface TreeApiExtensions {}


export interface PluginStateSlice<T = unknown> {
  get(): T;
  set(value: T): void;
}


export interface PluginContext {
  api: WarTreeGrid['api'];
  registerCommand(command: Command): void;
  registerMenuItem(item: ContextMenuItem): void;
  registerColumnMenuItem(item: ContextMenuItem): void;
  registerToolbarItem(item: ToolbarItem): void;
  registerStatusPanel(panel: StatusPanel): void;
  registerStateSlice<T>(name: string, slice: PluginStateSlice<T>): void;
  extendApi(name: string, value: unknown): void;
  on(name: string, listener: (event: TreeGridEvent) => void): void;
}


export interface Plugin {
  name: string;
  version: string;
  /** Names, optionally with a version range: 'other', 'other@^1.2.0'. */
  dependsOn?: readonly string[];
  install(context: PluginContext): void | Promise<void>;
  ready?(context: PluginContext): void;
  destroy?(context: PluginContext): void;
}


export const definePlugin = <T extends Plugin>(plugin: T): T => plugin;


export interface PluginError {
  plugin: string;
  phase: 'install' | 'ready' | 'destroy' | 'dependency' | 'duplicate' | 'cycle';
  error: unknown;
}


export interface TreePluginProps {
  plugins?: readonly Plugin[];
  onPluginError?: (error: PluginError) => void;
}


export interface Installed {
  plugin: Plugin;
  disposers: (() => void)[];
  status: 'installed' | 'disabled';
  contributions: string[];
  ctx: PluginContext;
}


const parse = (v: string): number[] =>
  v
    .replace(/^[^\d]*/, '')
    .split('.')
    .map((n) => parseInt(n, 10) || 0);

const cmp = (a: number[], b: number[]): number => {
  for (let i = 0; i < 3; i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d) return d;
  }
  return 0;
};

export function treeSatisfies(version: string, range: string): boolean {
  if (!range) return true;
  const v = parse(version);
  const r = parse(range);
  if (range.startsWith('^')) return v[0] === r[0] && cmp(v, r) >= 0;
  if (range.startsWith('~'))
    return v[0] === r[0] && v[1] === r[1] && cmp(v, r) >= 0;
  if (range.startsWith('>=')) return cmp(v, r) >= 0;
  return cmp(v, r) === 0;
}
