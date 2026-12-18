import { type PanelRecord, type LayoutDocument, stringifyLayout, type DocumentError } from './layout-document-serialize.js';
import { diffLayouts } from './layout-document-diff.js';
import { restoreLayout } from './layout-document-restore.js';

export type ChangeReason = 'drag' | 'resize' | 'add' | 'remove' | 'api' | 'preset' | 'reset' | 'migration' | 'sync' | 'panelState';

export type ChangePhase = 'preview' | 'commit' | 'cancel';


export interface ChangeMeta {
  reason: ChangeReason;
  phase: ChangePhase;
  panelIds: string[];
}


/** Ids whose geometry changed, including panels displaced by compaction (F05). */
export function changedIds(before: readonly PanelRecord[], after: readonly PanelRecord[]): string[] {
  const d = diffLayouts(before, after);
  return [...new Set([...d.added, ...d.removed, ...d.moved.map((m) => m.id), ...d.resized.map((r) => r.id)])].sort();
}


export interface LayoutStore {
  getLayout(): PanelRecord[];
  /** Controlled mode ignores internal updates until the host passes a new layout. */
  setLayout(next: readonly PanelRecord[], reason: ChangeReason, phase?: ChangePhase): void;
  reset(): void;
  controlled(): boolean;
}


/**
 * Controlled and uncontrolled state (F03, F04, F05, F06). Uncontrolled:
 * `defaultLayout` is read once; later changes to the prop are ignored.
 * Controlled: `layout` is the single source of truth; `setLayout` only calls
 * `onLayoutChange(next, meta)` and the host decides. Preview events are only
 * emitted for drag and resize reasons.
 */
export function createLayoutStore(options: {
  defaultLayout?: readonly PanelRecord[];
  layout?: readonly PanelRecord[];
  onLayoutChange?: (next: PanelRecord[], meta: ChangeMeta) => void;
}): LayoutStore {
  const initial = (options.layout ?? options.defaultLayout ?? []).map((p) => ({ ...p }));
  let state = initial.map((p) => ({ ...p }));
  const isControlled = options.layout !== undefined;
  const defaults = (options.defaultLayout ?? initial).map((p) => ({ ...p }));
  return {
    getLayout: () => (isControlled ? (options.layout as PanelRecord[]).map((p) => ({ ...p })) : state.map((p) => ({ ...p }))),
    setLayout(next, reason, phase = 'commit') {
      if (phase === 'preview' && reason !== 'drag' && reason !== 'resize') return;
      const before = isControlled ? (options.layout as PanelRecord[]) : state;
      const meta: ChangeMeta = { reason, phase, panelIds: changedIds(before, next) };
      if (phase === 'cancel') return void options.onLayoutChange?.(before.map((p) => ({ ...p })), meta);
      if (!isControlled && phase === 'commit') state = next.map((p) => ({ ...p }));
      options.onLayoutChange?.(next.map((p) => ({ ...p })), meta);
    },
    reset() {
      this.setLayout(defaults, 'reset');
    },
    controlled: () => isControlled,
  };
}


/** Per-breakpoint document (F24): only edited breakpoints are stored. */
export function setBreakpointLayout(doc: LayoutDocument, breakpoint: string, panels: readonly PanelRecord[]): LayoutDocument {
  return { ...doc, breakpoints: { ...doc.breakpoints, [breakpoint]: panels.map((p) => ({ ...p })) } };
}


export function resetBreakpointLayout(doc: LayoutDocument, breakpoint?: string): LayoutDocument {
  if (!breakpoint) return { ...doc, breakpoints: undefined };
  const { [breakpoint]: _removed, ...rest } = doc.breakpoints ?? {};
  void _removed;
  return { ...doc, breakpoints: rest };
}


export interface PresetStore {
  list(): { id: string; name: string; builtin: boolean }[];
  get(id: string): PanelRecord[] | undefined;
  save(name: string, panels: readonly PanelRecord[]): string;
  rename(id: string, name: string): boolean;
  remove(id: string): boolean;
}


/** Built-in and user presets (F18, F19). Built-ins cannot be renamed or removed. */
export function createPresetStore(builtins: Record<string, { name: string; panels: readonly PanelRecord[] }>): PresetStore {
  const user = new Map<string, { name: string; panels: PanelRecord[] }>();
  let counter = 0;
  return {
    list: () => [
      ...Object.entries(builtins).map(([id, p]) => ({ id, name: p.name, builtin: true })),
      ...[...user].map(([id, p]) => ({ id, name: p.name, builtin: false })),
    ],
    get: (id) => (builtins[id]?.panels ?? user.get(id)?.panels)?.map((p) => ({ ...p })),
    save(name, panels) {
      const id = `user-${++counter}`;
      user.set(id, { name, panels: panels.map((p) => ({ ...p })) });
      return id;
    },
    rename(id, name) {
      const p = user.get(id);
      if (!p || name.trim() === '') return false;
      p.name = name;
      return true;
    },
    remove: (id) => user.delete(id),
  };
}


/** File export/import (F20). Import validates and never throws. */
export function exportLayoutFile(doc: LayoutDocument): { filename: string; mime: string; content: string } {
  return { filename: 'dashboard-layout.json', mime: 'application/json', content: stringifyLayout(doc, true) };
}


export function importLayoutFile(content: string): { document?: LayoutDocument; errors: DocumentError[] } {
  const r = restoreLayout(content, { fallback: 'default' });
  if (r.source !== 'document') return { errors: r.errors.length ? r.errors : [{ path: '', code: 'not-object' }] };
  return { document: JSON.parse(content) as LayoutDocument, errors: [] };
}
