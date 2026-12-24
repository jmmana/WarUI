import { featureModule, loadFeature } from '../../base/features.js';
import { WarSelectRequestCache, type LoadHooks, type LoadSettings } from './select-load-cache.js';
import type * as Loader from './features/loader.js';

export interface QueueHooks extends LoadHooks {
  /** A request waits for its code. */
  wait(): void;
}

/** Hands option requests to their code, keeping only the newest one until it has loaded. */
export class SelectRequestQueue {
  private engine: Loader.SelectRequests | undefined;
  private next: [string, LoadSettings, number] | undefined;

  constructor(
    private readonly host: HTMLElement & { requestUpdate(): void },
    private readonly hooks: QueueHooks,
  ) {}

  /** Returns the loaded request code of this select, if it has arrived. */
  private getEngine(): Loader.SelectRequests | undefined {
    const loaded = featureModule<typeof Loader>(this.host, 'loader');
    if (loaded) this.engine ??= new loaded.SelectRequests(this.hooks, new WarSelectRequestCache());
    return this.engine;
  }

  request(query: string, settings: LoadSettings, wait = 0): void {
    const engine = this.getEngine();
    if (engine) return engine.request(query, settings, wait);
    this.next = [query, settings, wait];
    this.hooks.wait();
    void loadFeature<typeof Loader>(this.host, 'loader').then(() => {
      const next = this.next;
      this.next = undefined;
      if (!next) return;
      const ready = this.getEngine();
      if (ready) ready.request(...next);
      else this.hooks.fail(next[0], new Error('The loading code could not be fetched.'));
    });
  }

  cancel(): void {
    this.next = undefined;
    this.engine?.cancel();
  }

  clear(): void {
    this.next = undefined;
    this.engine?.clear();
  }
}
