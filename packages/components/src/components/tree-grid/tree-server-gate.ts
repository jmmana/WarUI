import { html, nothing, type PropertyValues } from 'lit';
import { loadFeature } from '../../base/features.js';
import { TreeServerCore } from './tree-server-core.js';
import { TreeLazyPart } from './tree-lazy-part.js';
import type { TreeRow } from './tree-model.js';
import type { TreeServer } from './tree-server.js';

type ServerModule = typeof import('./features/server.js');

/**
 * Stands in for the server row models until their code arrives: shows that
 * rows are loading, or that they could not. The loaded controller takes over.
 */
export class TreeServerGate extends TreeServerCore {
  private readonly part = new TreeLazyPart<ServerModule>(this.grid, 'server');

  /** The full controller once its code is there. */
  getController(): TreeServer | TreeServerGate {
    const module = this.part.module;
    if (!module) return this;
    this.loading = false;
    this.loadError = undefined;
    return Object.assign(module.createServerController(this.grid), this);
  }

  /** True when the rows come from a server row model. */
  private isWanted(): boolean {
    const type = this.g.rowModelType;
    return type === 'serverPaged' || type === 'infinite';
  }

  sync(_changed: PropertyValues): void {
    if (!this.isWanted()) return;
    this.loading = !this.part.hasFailed;
    this.loadError = this.part.hasFailed ? 'unavailable' : undefined;
    if (this.loading) this.part.load();
  }

  /** The loading row, or the failed load with its retry. */
  renderStatus(): unknown {
    if (!this.isWanted()) return nothing;
    const content = this.part.hasFailed
      ? this.part.renderFailure()
      : (this.g.loadingRowRenderer?.() ??
        html`<span class="notice" role="status"
          >${this.grid.intl.getBuiltInText('loadingText', 'Loading')}</span
        >`);
    return html`<div class="row notice-row" role="row">
      <div role="gridcell" class="cell">${content}</div>
    </div>`;
  }

  /** No infinite rows before the code arrives. */
  infiniteRows(): TreeRow[] {
    return [];
  }

  /** No blocks to ask for before the code arrives. */
  requestWindow(_first: number, _last: number): void {}

  /** Reloads the server rows, once the code is there. */
  async refreshServerData(): Promise<void> {
    if (!this.isWanted()) return this.grid.model.invalidateAll();
    await (await this.getLoaded()).refreshServerData();
  }

  /** Clears the block cache, which is still empty without the code. */
  purgeInfiniteCache(): void {
    if (this.isWanted())
      this.part.load(() => this.grid.server.purgeInfiniteCache());
  }

  /** Runs a task in the worker, once the code is there. */
  async runTask<T>(
    ...args: Parameters<TreeServer['runTask']>
  ): Promise<T | undefined> {
    return (await this.getLoaded()).runTask(...args) as Promise<T | undefined>;
  }

  /** Runs a performance preset, once the code is there. */
  async runBenchmark(...args: Parameters<TreeServer['runBenchmark']>) {
    return (await this.getLoaded()).runBenchmark(...args);
  }

  /** The loaded controller; rejects when its code cannot be loaded. */
  private async getLoaded(): Promise<TreeServer> {
    await loadFeature(this.grid, 'server');
    const controller = this.grid.server;
    if (controller instanceof TreeServerGate)
      throw new Error('war-tree-grid: the server code could not be loaded');
    return controller;
  }
}
