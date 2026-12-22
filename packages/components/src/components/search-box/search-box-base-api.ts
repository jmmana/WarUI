import { SearchBoxBaseLifecycle } from './search-box-base-lifecycle.js';
import { RecentStore } from './history.js';
import { parseOperators } from './query.js';
import type { WarSearchBoxCondition } from './builder.js';
import { type WarSearchBoxDateRange } from './extras.js';
import type { Suggestion } from './suggest.js';
import type { WarSearchBoxState, Entry } from './search-box-types.js';
import { getSearchBoxHost } from './search-box-host.js';
import { normalizedValue, terms, input, recentStore, savedStore, clear, setQuery, handleSubmit, setPage, refinements, applyClearedRefinements, conditions, dateRange, clearHistory, pause, resume, getState, eventLog, diagnostics, exportTokens, destroy, focus, select } from './search-box-api.js';
import { setValue } from './search-box-query.js';
import { items, getMenuEntries, ghost } from './search-box-suggestions.js';
import { applyImageAttachment, applyClearedImage } from './search-box-media.js';
import { loadFeature } from '../../base/features.js';
import type * as Media from './features/media.js';
import { tool } from './search-box-render-tools.js';
import { stateName } from './search-box-meta.js';

/** API pública de búsqueda, paginación, historial, voz, imagen y estado de `WarSearchBox`. */
export class SearchBoxBaseApi extends SearchBoxBaseLifecycle {
  /** The query after the `normalize` steps. */
  get normalizedValue(): string { return normalizedValue(getSearchBoxHost(this)); }

  /** The query split into terms; quoted phrases stay together. */
  get terms(): string[] { return terms(getSearchBoxHost(this)); }

  private get input(): HTMLInputElement | null { return input(getSearchBoxHost(this)); }

  private get recentStore(): RecentStore | undefined { return recentStore(getSearchBoxHost(this)); }

  private get savedStore(): RecentStore | undefined { return savedStore(getSearchBoxHost(this)); }

  /** Empties the query, notifies listeners and keeps focus in the field. */
  clear(): void { clear(getSearchBoxHost(this)); }

  /** Sets the query, as typing would, without running a search. */
  setQuery(value: string): void { setQuery(getSearchBoxHost(this), value); }

  /** Runs a search now; returns false when the query is too short. */
  submit(): boolean { return handleSubmit(getSearchBoxHost(this)); }

  /** Goes to a result page of the current query. */
  setPage(page: number): void { setPage(getSearchBoxHost(this), page); }

  /** Earlier steps of a refined search, oldest first. */
  get refinements(): string[] { return refinements(getSearchBoxHost(this)); }

  /** Removes a refinement step and every step after it. */
  clearRefinements(from = 0): void { applyClearedRefinements(getSearchBoxHost(this), from); }

  /** Conditions of the current query, as plain data. */
  get conditions(): ReturnType<typeof parseOperators> { return conditions(getSearchBoxHost(this)); }

  /** The chosen date range, or the one named in the query. */
  get dateRange(): WarSearchBoxDateRange | undefined { return dateRange(getSearchBoxHost(this)); }

  /** Forgets recent searches, the session history and cached answers. */
  clearHistory(): void { clearHistory(getSearchBoxHost(this)); }

  /** Stops applying new suggestions until `resume()`. */
  pause(): void { pause(getSearchBoxHost(this)); }

  resume(): void { resume(getSearchBoxHost(this)); }

  /** Snapshot of what the box is doing, for tests and debugging. */
  getState(): WarSearchBoxState { return getState(getSearchBoxHost(this)); }

  /** The last 50 events the box sent, newest last. Kept in memory only. */
  get eventLog(): readonly { type: string; detail: unknown; at: number }[] { return eventLog(getSearchBoxHost(this)); }

  /** Configuration problems in plain language; empty when healthy. */
  diagnostics(): string[] { return diagnostics(getSearchBoxHost(this)); }

  /** The design tokens in use here, as CSS text. */
  exportTokens(): string { return exportTokens(getSearchBoxHost(this)); }

  /** Removes the box and releases listeners, timers and object URLs. */
  destroy(): void { destroy(getSearchBoxHost(this)); }

  /** Moves focus into the field. */
  override focus(options?: FocusOptions): void { focus(getSearchBoxHost(this), options); }

  /** Selects the query text. */
  select(): void { select(getSearchBoxHost(this)); }

  private setValue(value: string, notify: boolean, programmatic = false): void { setValue(getSearchBoxHost(this), value, notify, programmatic); }

  private get items(): Suggestion[] { return items(getSearchBoxHost(this)); }

  private get entries(): Entry[] { return getMenuEntries(getSearchBoxHost(this)); }

  private get ghost(): string { return ghost(getSearchBoxHost(this)); }

  private toggleVoice(): void { this.feature<typeof Media>('media')?.toggleVoice(getSearchBoxHost(this)); }

  private closeVoice(): void { this.feature<typeof Media>('media')?.closeVoice(getSearchBoxHost(this)); }

  /** Attaches a picture and hands it to the host through `war-image`. */
  attachImage(file: File): boolean { return applyImageAttachment(getSearchBoxHost(this), file); }

  clearImage(): void { applyClearedImage(getSearchBoxHost(this)); }

  /** Reads a barcode from a picture where `BarcodeDetector` exists. */
  async scanImage(source: ImageBitmapSource): Promise<string | undefined> { return loadFeature<typeof Media>(this, 'media').then((media) => media?.handleImageScan(getSearchBoxHost(this), source)); }

  private async toggleBuilder(): Promise<void> { return this.feature<typeof Media>('media')?.toggleBuilder(getSearchBoxHost(this)); }

  private builderQuery: (rows: readonly WarSearchBoxCondition[]) => string =
    () => getSearchBoxHost(this).value;

  private tool(part: string, label: string, symbol: string, run: () => void, pressed?: boolean,) { return tool(getSearchBoxHost(this), part, label, symbol, run, pressed); }

  /** `idle`, `loading`, `error`, `empty` or `open`, for styling and tests. */
  get stateName(): string { return stateName(getSearchBoxHost(this)); }

}
