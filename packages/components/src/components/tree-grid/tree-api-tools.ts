import type { BatchOptions } from './tree-api-types.js';
import type { Plugin } from './tree-plugins.js';
import { TreeApiData } from './tree-api-data.js';

/** Menus, commands, state, batches, plugins, undo and editing of the handle. */
export abstract class TreeApiTools extends TreeApiData {
  // ---------------------------------------------------------------- editing
  /** Starts editing a cell; false when it is not editable. */
  showContextMenu(
    key: string,
    columnId?: string,
    point?: { x: number; y: number },
  ): Promise<boolean> {
    return this.live('showContextMenu')
      ? this.grid.menu.show(key, columnId, point)
      : Promise.resolve(false);
  }

  registerCommand(command: import('./tree-commands.js').Command): () => void {
    return this.grid.commandRegistry.register(command);
  }

  unregisterCommand(id: string): boolean {
    return this.grid.commandRegistry.unregister(id);
  }

  executeCommand(
    id: string,
    context?: Partial<import('./tree-commands.js').CommandContext>,
  ): Promise<unknown> {
    return this.grid.commandRegistry.execute(id, context);
  }

  canExecute(
    id: string,
    context?: Partial<import('./tree-commands.js').CommandContext>,
  ): boolean {
    return this.grid.commandRegistry.canExecute(id, context);
  }

  showColumnMenu(
    columnId: string,
    point?: { x: number; y: number },
  ): Promise<boolean> {
    return this.live('showColumnMenu')
      ? this.grid.menu.showColumn(columnId, point)
      : Promise.resolve(false);
  }

  hideColumnMenu(): void {
    if (this.grid.menu.open?.column) this.grid.menu.close();
  }

  getStatusPanel(
    id: string,
  ): { id: string; label: string; value: string } | undefined {
    return this.grid.statusUi?.getPanel(id);
  }

  getState(slices?: readonly import('./tree-state.js').GridStateSlice[]) {
    return this.grid.viewState.getState(slices);
  }

  setState(
    state: import('./tree-state.js').TreeGridState | string,
    options?: { slices?: readonly import('./tree-state.js').GridStateSlice[] },
  ) {
    return this.grid.viewState.setState(state, options);
  }

  clearPersistedState(): Promise<void> {
    return this.grid.viewState.clearPersistedState();
  }

  /** Groups API calls into one render and one coalesced event per name. */
  batch<T>(fn: () => T, options?: BatchOptions): T;

  batch<T>(fn: () => Promise<T>, options?: BatchOptions): Promise<T>;

  batch<T>(
    fn: () => T | Promise<T>,
    options: BatchOptions = {},
  ): T | Promise<T> {
    const st = this.state;
    st.beginBatch(options);
    let result: T | Promise<T>;
    try {
      result = fn();
    } catch (error) {
      st.endBatch(error);
      throw error;
    }
    if (result && typeof (result as Promise<T>).then === 'function') {
      const timeout = options.timeoutMs ?? 5000;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const limit = new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`batch timed out after ${timeout}ms`)),
          timeout,
        );
      });
      return Promise.race([result as Promise<T>, limit]).then(
        (v) => {
          clearTimeout(timer);
          st.endBatch();
          return v;
        },
        (error) => {
          clearTimeout(timer);
          st.endBatch(error);
          throw error;
        },
      );
    }
    st.endBatch();
    return result;
  }

  beginBatch(options?: BatchOptions): string {
    return this.state.beginBatch(options ?? {});
  }

  endBatch(): void {
    this.state.endBatch();
  }

  getPlugin(name: string) {
    return this.grid.pluginHost.get(name);
  }

  hasPlugin(name: string): boolean {
    return this.grid.pluginHost.has(name);
  }

  installPlugin(plugin: Plugin): boolean {
    return this.grid.pluginHost.install(plugin);
  }

  uninstallPlugin(name: string): boolean {
    return this.grid.pluginHost.uninstall(name);
  }

  /** Adds middleware; returns its disposer. */
  use(fn: import('./tree-middleware.js').Middleware): () => void {
    return this.grid.middlewareHost.use(fn);
  }

  undo(): boolean {
    return this.grid.middlewareHost.undo();
  }

  redo(): boolean {
    return this.grid.middlewareHost.redo();
  }

  canUndo(): boolean {
    return this.grid.middlewareHost.canUndo();
  }

  canRedo(): boolean {
    return this.grid.middlewareHost.canRedo();
  }

  hideContextMenu(): void {
    this.grid.menu.close();
  }

  isContextMenuOpen(): boolean {
    return this.grid.menu.isOpen;
  }

  startEdit(key: string, columnId: string, initial?: string): boolean {
    if (!this.live('startEdit')) return false;
    if (this.g.editSwitchBehavior === 'cancel' && this.grid.edit.cell)
      this.apiCall(() => this.grid.cancelCellEdit());
    return this.apiCall(() =>
      this.grid.editUi.startCell(key, columnId, initial),
    );
  }

  /** Commits the open editor; resolves false when validation keeps it open. */
  async stopEdit(): Promise<boolean> {
    if (!this.live('stopEdit')) return false;
    return this.apiCall(() => this.grid.stopCellEdit());
  }

  cancelEdit(): boolean {
    return (
      this.live('cancelEdit') && this.apiCall(() => this.grid.cancelCellEdit())
    );
  }

  getEditingCell(): { key: string; columnId: string } | null {
    const c = this.grid.edit.cell;
    return c ? { key: c.id, columnId: c.col } : null;
  }

  isEditing(key?: string, columnId?: string): boolean {
    const c = this.getEditingCell();
    return (
      !!c &&
      (key === undefined || c.key === key) &&
      (columnId === undefined || c.columnId === columnId)
    );
  }
}
