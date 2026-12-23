import type { DiagramLayoutOptions } from '@warlockcode/warui-core/diagram/layout';
import { WarElement } from '../../base/war-element.js';
import { can, copySelection, getLayout, updateInvertSelection, resolveZOrder, updateNudge, applyPaste, selectAll, setNodeLockFlags } from './diagram-connect-effects.js';
import { getDiagramHost } from './diagram-host.js';

export class DiagramBaseConnectEffects extends WarElement {

  /**
   * Per-element permission: `data.permissions[action] === false` denies it, a
   * locked node denies everything but `select` (A07-F17).
   */
  can(id: string, action: 'select' | 'move' | 'resize' | 'delete' | 'edit' | 'connect'): boolean { return can(getDiagramHost(this), id, action); }

  /** Locks single actions of nodes, e.g. `{ move: true }`; false clears them (A11-F14). */
  setNodeLockFlags(ids: readonly string[], flags: Partial<Record<'move' | 'resize' | 'delete' | 'edit' | 'connect', boolean>>): void { setNodeLockFlags(getDiagramHost(this), ids, flags); }

  /** Rewrites the node order so it matches the drawn order: layers first (A11-F27). Returns whether it changed. */
  normalizeZOrder(): boolean { return resolveZOrder(getDiagramHost(this)); }

  /** Selects what is not selected and deselects the rest (A07-F04). */
  invertSelection(): void { updateInvertSelection(getDiagramHost(this)); }

  /** Moves the selected nodes by a distance; locked or protected nodes stay (A07-F10). */
  nudge(dx: number, dy: number, ids: readonly string[] = getDiagramHost(this).selectedIds): number { return updateNudge(getDiagramHost(this), dx, dy, ids); }

  /** Selects every table. */
  selectAll(): void { selectAll(getDiagramHost(this)); }

  /** Copies the selected tables and the relationships between them. */
  copySelection(): boolean { return copySelection(getDiagramHost(this)); }

  /** Pastes the copied tables, offset so they do not cover the originals; returns the new ids. */
  paste(offset = 32): string[] { return applyPaste(getDiagramHost(this), offset); }

  /** The layout settings in effect. */
  getLayout(): DiagramLayoutOptions { return getLayout(getDiagramHost(this)); }
}
