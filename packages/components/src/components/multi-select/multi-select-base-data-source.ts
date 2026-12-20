import type { MultiSelectUnresolvedReason } from './ms-resolve.js';
import { MultiSelectPageCache } from './ms-large.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { ensureLoaded, prepareOptions } from './multi-select-data-source.js';
import { retryLoadChildren } from './multi-select-data-source.js';
import { resolveVariant, refreshOptions, appendOptions, pageCache } from './multi-select-data-source.js';
import { checkLoadMore, retryLoad, whenReady } from './multi-select-data-source.js';
import { refresh } from './multi-select-data-source.js';
import { loadModule } from './multi-select-data-source.js';
import { cleanOptions } from './multi-select-data-source.js';
import { retryResolve, runAsync } from './multi-select-data-source.js';
import { setupSource, teardownSource } from './multi-select-data-source.js';
import { MultiSelectBaseCreation } from './multi-select-base-creation.js';

export class MultiSelectBaseDataSource extends MultiSelectBaseCreation {
  /** Runs a deferred options factory (loadOn) once. */
  private ensureLoaded(trigger: 'open' | 'focus'): void { ensureLoaded(getMultiSelectHost(this), trigger); }

  private prepareOptions(raw: readonly unknown[]): readonly unknown[] { return prepareOptions(getMultiSelectHost(this), raw); }

  /** Tries the child load of a failed node again. */
  retryLoadChildren(id: unknown): Promise<boolean> { return retryLoadChildren(getMultiSelectHost(this), id); }

  private resolveVariant(): void { resolveVariant(getMultiSelectHost(this)); }

  /** Re-derives options after an in-place mutation of the array (F14). */
  refreshOptions(): void { refreshOptions(getMultiSelectHost(this)); }

  /** Merges a page into the options by optionKey / valueField / identity (F22). */
  appendOptions(page: readonly unknown[]): void { appendOptions(getMultiSelectHost(this), page); }

  /** Page cache with per-page state for remote lists (A11-F11). */
  get pageCache(): MultiSelectPageCache { return pageCache(getMultiSelectHost(this)); }

  /** Announces that the user is near the loaded end (A11-F10); returns whether it fired. */
  checkLoadMore(lastVisible: number): boolean { return checkLoadMore(getMultiSelectHost(this), lastVisible); }

  /** Asks the host to retry the failed remote load, keeping the scroll position (A11-F17). */
  retryLoad(): void { retryLoad(getMultiSelectHost(this)); }

  /** Resolves once the field has rendered with its initial options (A19-F23). */
  whenReady(): Promise<void> { return whenReady(getMultiSelectHost(this)); }

  /** Reloads remote data; stale selected values follow staleSelection (A20-F12). */
  refresh(options: { keepScroll?: boolean } = {},): Promise<readonly unknown[]> { return refresh(getMultiSelectHost(this), options); }

  /** Loads an optional module once and reports progress through events (A22-F05). */
  loadModule(name: string): Promise<unknown> { return loadModule(getMultiSelectHost(this), name); }

  /** Repairs any options input, reporting what changed through war-data-warning (A24-F09). */
  cleanOptions(raw: unknown): unknown[] { return cleanOptions(getMultiSelectHost(this), raw); }

  /** Resolves selected values missing from the options through resolveValues (A10-F20). */
  retryResolve(): Promise< ReadonlyMap<unknown, MultiSelectUnresolvedReason> > { return retryResolve(getMultiSelectHost(this)); }

  private runAsync(): void { runAsync(getMultiSelectHost(this)); }

  private setupSource(): void { setupSource(getMultiSelectHost(this)); }

  private teardownSource(): void { teardownSource(getMultiSelectHost(this)); }
}
