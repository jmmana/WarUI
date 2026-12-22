import { nothing, type TemplateResult } from 'lit';
import { featureModule, loadFeature } from '../../base/features.js';
import { TreeEditingUiDisplay } from './tree-editing-ui-display.js';
import { INPUT } from './tree-editing-ui-types.js';
import type { TreeEditingUi } from './tree-editing-ui.js';
import type { TreeLeaf } from './tree-columns.js';
import type { TreeNode } from './tree-model.js';

type EditingModule = typeof import('./features/editing.js');

/**
 * Draws the edit state and stands in for the editors until their code arrives:
 * an edit asked for meanwhile is queued, not lost.
 */
export class TreeEditingUiGate extends TreeEditingUiDisplay {
  /** Bumped by a cancel, so an edit still queued does not start later. */
  private generation = 0;

  /** The loaded editing UI, if its code has arrived. */
  private get loaded(): TreeEditingUi | undefined {
    return featureModule<EditingModule>(this.grid, 'editing')?.get(this.grid);
  }

  /** Runs an action once the editors are there, unless it was cancelled. */
  private applyWhenLoaded(action: (ui: TreeEditingUi) => unknown): void {
    const loaded = this.loaded;
    if (loaded) {
      action(loaded);
      return;
    }
    const generation = this.generation;
    void loadFeature<EditingModule>(this.grid, 'editing').then((module) => {
      if (module && generation === this.generation && this.grid.isConnected)
        action(module.get(this.grid));
    });
  }

  /** Starts a cell edit; true when the cell is editable and it will open. */
  startCell(id: string, col: string, initial?: string): boolean {
    if (this.loaded) return this.loaded.startCell(id, col, initial);
    if (this.ed.mode === 'none' || !this.ed.node(id) || !this.ed.leaf(col))
      return false;
    this.applyWhenLoaded((ui) => ui.startCell(id, col, initial));
    return this.ed.mode === 'row' || this.ed.editable(id, col);
  }

  /** Starts a row edit; true when the row exists and it will open. */
  startRow(id: string): boolean {
    if (this.loaded) return this.loaded.startRow(id);
    if (this.ed.mode === 'none' || !this.ed.node(id)) return false;
    this.applyWhenLoaded((ui) => ui.startRow(id));
    return true;
  }

  /** Commits the open cell editor; true when none is open. */
  commitCell(): boolean | Promise<boolean> {
    return this.loaded?.commitCell() ?? true;
  }

  /** Same as `commitCell`. */
  stopCell(): boolean | Promise<boolean> {
    return this.commitCell();
  }

  /** Commits a row edit; false when the row is not being edited. */
  commitRow(id: string): boolean | Promise<boolean> {
    return this.loaded?.commitRow(id) ?? false;
  }

  /** Cancels the cell edit, including one still waiting to open. */
  cancelCell(): boolean {
    this.generation++;
    return this.loaded?.cancelCell() ?? false;
  }

  /** Cancels a row edit, including one still waiting to open. */
  cancelRow(id: string): boolean {
    this.generation++;
    return this.loaded?.cancelRow(id) ?? false;
  }

  /** Saves the pending batch changes. */
  saveBatch(): boolean {
    if (this.loaded) return this.loaded.saveBatch();
    if (this.ed.mode !== 'batch' || this.ed.changes.size === 0) return false;
    this.applyWhenLoaded((ui) => ui.saveBatch());
    return true;
  }

  /** Discards the pending batch changes. */
  discardBatch(): boolean {
    if (this.loaded) return this.loaded.discardBatch();
    if (this.ed.changes.size === 0) return false;
    this.applyWhenLoaded((ui) => ui.discardBatch());
    return true;
  }

  /** Renders the editor of a cell; only an open edit, so loaded code, has one. */
  renderEditor(
    node: TreeNode,
    col: string,
    def: TreeLeaf['def'],
  ): TemplateResult | typeof nothing {
    return this.loaded?.renderEditor(node, col, def) ?? nothing;
  }

  /** Forwards a click, queueing the edit it asks for. */
  onClick(event: MouseEvent): boolean {
    if (this.loaded) return this.loaded.onClick(event);
    const target = event.target as HTMLElement;
    const hit = this.cellOf(event);
    if (!hit || target.closest(INPUT + ',[data-toggle]')) return false;
    if (target.closest('[data-checkbox-editor]')) {
      this.applyWhenLoaded((ui) => ui.toggleCheckbox(hit.id, hit.col));
      return true;
    }
    return this.triggers().includes('click') && this.startCell(hit.id, hit.col);
  }

  /** Forwards a double click, queueing the edit it asks for. */
  onDblClick(event: MouseEvent): boolean {
    if (this.loaded) return this.loaded.onDblClick(event);
    const target = event.target as HTMLElement;
    const hit = this.cellOf(event);
    if (!hit || target.closest(INPUT + ',[data-toggle]')) return false;
    return (
      this.triggers().includes('dblclick') && this.startCell(hit.id, hit.col)
    );
  }

  /** Forwards an edit key, queueing the edit it asks for. */
  onKeydown(event: KeyboardEvent): boolean {
    if (this.loaded) return this.loaded.onKeydown(event);
    const hit = this.cellOf(event);
    if (!hit || (event.target as HTMLElement).closest(INPUT)) return false;
    if (this.historyKey(event, event.ctrlKey || event.metaKey)) return true;
    const isTyped =
      !!this.g.startEditOnType &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      event.key.length === 1 &&
      event.key !== ' ';
    if (!isTyped && !this.isOpenTrigger(event)) return false;
    if (!this.startCell(hit.id, hit.col, isTyped ? event.key : undefined))
      return false;
    event.preventDefault();
    return true;
  }

  /** Commits on focus leaving an editor. */
  onFocusOut(event: FocusEvent): void {
    this.loaded?.onFocusOut(event);
  }

  /** Focuses the editor that was just opened. */
  afterUpdate(): void {
    this.loaded?.afterUpdate();
  }
}
