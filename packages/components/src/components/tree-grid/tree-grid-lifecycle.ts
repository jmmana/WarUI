import type { PropertyValues } from 'lit';
import { OPTION_KEYS } from './tree-grid-options.js';
import { devWarn } from '../../base/dev-warn.js';
import type { DataSourceLike } from './tree-grid-types.js';
import { TreeGridControllers } from './tree-grid-controllers.js';

/** Lifecycle, data source subscription and server side refresh. */
export abstract class TreeGridLifecycle extends TreeGridControllers {
  // ------------------------------------------------------------ lifecycle

  protected override willUpdate(changed: PropertyValues): void {
    this.platform.gate();
    const optionChanged = OPTION_KEYS.some((key) => changed.has(key));
    this.ensureRenderers();
    this.colsUi.sync(changed);
    this.expansion.sync(changed);
    this.query.sync(changed);
    this.selection.sync(changed);
    this.edit.sync(changed);
    this.dnd.sync(changed);
    this.rowx.sync(changed);
    this.scale.sync(changed);
    this.server.sync(changed);
    this.viewState.sync(changed);
    this.a11y.sync(changed);
    this.intl.sync(changed);
    this.apiState.sync(changed);
    this.commandRegistry.sync(changed as Map<string, unknown>);
    this.toolbarUi?.sync(changed);
    this.pluginHost.sync(changed);
    this.menu.sync();
    if (changed.has('dataSource')) this.subscribeSource();
    const serverMode = this.rowModel === 'server';
    if (serverMode) {
      this.serverSync(changed);
      return;
    }
    const dataChanged =
      this.data !== this.lastData ||
      (optionChanged && this.structuralChange(changed));
    if (dataChanged && !(this.dataSource && this.data === undefined)) {
      this.lastData = this.data;
      this.bindNow();
    }
  }

  protected structuralChange(changed: PropertyValues): boolean {
    return [
      'dataMode',
      'childrenField',
      'getChildren',
      'hasChildren',
      'hasChildrenField',
      'isLeaf',
      'emptyChildrenAsLeaf',
      'idField',
      'parentIdField',
      'rootParentValue',
      'siblingOrder',
      'idNormalization',
      'pathField',
      'pathSeparator',
      'getDataPath',
      'caseSensitivePaths',
      'getRowId',
      'orphanPolicy',
      'cyclePolicy',
    ].some((k) => changed.has(k));
  }

  /** Binds `data` now. A policy error keeps the previous data. */
  bindNow(): void {
    try {
      this.model.bind(this.data ?? []);
      this.lastKey = '';
    } catch (error) {
      this.emit('data-error', { error });
      devWarn('war-tree-grid', `bind rejected: ${String(error)}`, true);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.rowx.dispose();
    this.scale.dispose();
    this.server.dispose();
    this.io.dispose();
    this.a11y.dispose();
    this.apiState.dispose();
    this.menu.dispose();
    this.toolbarUi?.dispose();
    this.statusUi?.dispose();
    this.pluginHost.dispose();
    this.platform.dispose();
    this.renderers?.dispose();
    this.viewState.dispose();
    this.sourceCancelled = true;
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.expansion.dispose();
    this.colsUi.dispose();
    this.query.dispose();
    this.selection.dispose();
    this.edit.dispose();
    this.dnd.dispose();
    this.queryUi.dispose();
    this.model.destroy();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.sourceCancelled = false;
    if (this.dataSource && this.hasUpdated && !this.unsubscribe)
      this.subscribeSource();
  }

  // ------------------------------------------------------- observable source

  protected subscribeSource(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.sourceCancelled = false;
    const source = this.dataSource as DataSourceLike | undefined;
    if (!source) return;
    const push = (rows: unknown) => this.pushSourceRows(rows);
    if (typeof source.subscribe === 'function')
      this.subscribeObservable(source, push);
    else if (typeof source[Symbol.asyncIterator] === 'function')
      this.consumeIterator(source, push);
  }

  /** Queues pushed rows and applies the latest ones on the next frame. */
  protected pushSourceRows(rows: unknown): void {
    this.pendingData = Array.isArray(rows) ? (rows as unknown[]) : [];
    if (this.pendingFrame !== undefined) return;
    const run = () => {
      this.pendingFrame = undefined;
      if (this.sourceCancelled || !this.pendingData) return;
      this.data = this.pendingData;
      this.pendingData = undefined;
    };
    this.pendingFrame =
      typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame(run)
        : setTimeout(run, 16);
  }

  /** Subscribes to an observable-like source and remembers how to stop it. */
  protected subscribeObservable(
    source: DataSourceLike,
    push: (rows: unknown) => void,
  ): void {
    let done = false;
    const result = source.subscribe!({
      next: push,
      error: (error: unknown) => {
        this.emit('source-error', { error });
      },
      complete: () => this.emit('source-complete', {}),
    });
    this.unsubscribe = () => {
      if (done) return;
      done = true;
      if (typeof result === 'function') (result as () => void)();
      else
        (result as { unsubscribe?: () => void } | undefined)?.unsubscribe?.();
    };
  }

  /** Reads an async iterable source until it ends or is cancelled. */
  protected consumeIterator(
    source: DataSourceLike,
    push: (rows: unknown) => void,
  ): void {
    const iterator = source[Symbol.asyncIterator]!();
    this.unsubscribe = () => {
      this.sourceCancelled = true;
      void iterator.return?.();
    };
    void (async () => {
      try {
        for (;;) {
          const step = await iterator.next();
          if (this.sourceCancelled) return;
          if (step.done) break;
          push(step.value);
        }
        if (!this.sourceCancelled) this.emit('source-complete', {});
      } catch (error) {
        if (!this.sourceCancelled) this.emit('source-error', { error });
      }
    })();
  }

  // -------------------------------------------------------------- server mode

  protected serverKey = '';

  protected serverSync(changed: PropertyValues): void {
    const o = this.model.opt;
    if (!o.serverDataSource) return;
    o.loadChildren = (node, ctx) =>
      this.fetchLevel(
        [...node.path, node.id],
        ctx.cursor as number | undefined,
      );
    const key = JSON.stringify([this.sortModel, this.filterModel]);
    if (
      !changed.has('rowModel') &&
      !changed.has('serverDataSource') &&
      key === this.serverKey
    )
      return;
    const first = this.serverKey === '' && !this.model.roots.length;
    this.serverKey = key;
    if (first) void this.refreshServerSide({ route: [] });
    else void this.refreshServerSide({ route: [], purge: true });
  }

  protected async fetchLevel(route: string[], start = 0) {
    const size = this.model.opt.childPageSize ?? 1000;
    const res = await this.model.opt.serverDataSource!.getRows({
      parentRoute: route,
      sortModel: this.sortModel,
      filterModel: this.filterModel,
      startRow: start,
      endRow: start + size,
    });
    return { rows: res.rows, totalCount: res.lastRow };
  }

  /** Reloads one level from the server; with `purge` the loaded levels below go too. */
  async refreshServerSide(
    args: { route?: string[]; purge?: boolean } = {},
  ): Promise<void> {
    const route = args.route ?? [];
    if (!route.length) {
      const expandedBefore = [...this.model.expanded];
      const res = await this.fetchLevel([]);
      this.model.bind(res.rows);
      const lazy = expandedBefore.filter((id) => this.model.nodes.has(id));
      for (const id of lazy) this.model.expanded.add(id);
      // Levels load top-down so a child exists before its own children.
      const load = async (ids: string[]) => {
        for (const id of ids.sort(
          (a, b) =>
            (this.model.nodes.get(a)?.level ?? 0) -
            (this.model.nodes.get(b)?.level ?? 0),
        )) {
          const node = this.model.getNode(id);
          if (node && this.model.isLazy(node))
            await this.model.loadNode(node, { force: true });
        }
      };
      await load(expandedBefore);
      this.requestUpdate();
      return;
    }
    const id = route[route.length - 1]!;
    if (args.purge) this.model.invalidateNode(id);
    await this.model.refreshNode(id);
  }
}
