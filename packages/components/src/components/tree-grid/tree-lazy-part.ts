import { html, nothing, type TemplateResult } from 'lit';
import { featureModule, loadFeature } from '../../base/features.js';
import type { WarTreeGrid } from './war-tree-grid.js';

/**
 * One on-demand part of a grid: keeps what was asked of it until its code
 * arrives, and offers a retry when the code cannot be loaded.
 */
export class TreeLazyPart<M> {
  private waiting: ((module: M) => void)[] = [];

  private isFailed = false;

  constructor(
    private readonly grid: WarTreeGrid,
    private readonly name: string,
  ) {}

  /** The loaded module, if the code has arrived. */
  get module(): M | undefined {
    return featureModule<M>(this.grid, this.name);
  }

  /** True after a load that failed and has not succeeded since. */
  get hasFailed(): boolean {
    return this.isFailed && !this.module;
  }

  /** Loads the code; the action runs now, or in order once it is there. */
  load(action?: (module: M) => void): void {
    if (action) this.waiting.push(action);
    if (this.module) {
      this.applyWaiting();
      return;
    }
    void loadFeature<M>(this.grid, this.name).then((module) => {
      if (!this.grid.isConnected) return;
      this.isFailed = !module;
      if (module) this.applyWaiting();
      this.grid.requestUpdate();
    });
  }

  /** Forgets the actions still waiting. */
  close(): void {
    this.waiting = [];
    this.isFailed = false;
  }

  /** Renders the load failure and its retry button, or nothing. */
  renderFailure(): TemplateResult | typeof nothing {
    if (this.module && this.waiting.length)
      queueMicrotask(() => this.applyWaiting());
    if (!this.hasFailed) return nothing;
    const intl = this.grid.intl;
    return html`<div class="notice-row" data-part-error=${this.name}>
      <span class="notice" role="alert"
        >${intl.getBuiltInText('ui.loadFailed', 'Could not load')}</span
      >
      <button
        type="button"
        class="retry"
        data-retry-part
        @click=${() => this.handleRetry()}
      >
        ${intl.getBuiltInText('ui.retry', 'Retry')}
      </button>
    </div>`;
  }

  private handleRetry(): void {
    this.isFailed = false;
    this.grid.requestUpdate();
    this.load();
  }

  private applyWaiting(): void {
    const module = this.module;
    if (module)
      for (const action of this.waiting.splice(0)) action(module);
  }
}
