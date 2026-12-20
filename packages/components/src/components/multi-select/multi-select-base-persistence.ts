import { type MultiSelectUrlCodec } from './ms-api.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { restoreSelection } from './multi-select-persistence.js';
import { persistNow, restorePersisted, clearPersisted } from './multi-select-persistence.js';
import { toUrlParam, fromUrlParam } from './multi-select-persistence.js';
import { permalink, applyPermalink } from './multi-select-persistence.js';
import { persist } from './multi-select-persistence.js';
import { MultiSelectBasePerformance } from './multi-select-base-performance.js';

export class MultiSelectBasePersistence extends MultiSelectBasePerformance {
  /** Restores a saved selection; returns its descriptor or undefined on bad input. */
  restoreSelection(text: string): Record<string, unknown> | undefined | false { return restoreSelection(getMultiSelectHost(this), text); }

  /** Saves the chosen fields through the persist adapter (A20-F19). */
  persistNow(): boolean { return persistNow(getMultiSelectHost(this)); }

  /** Restores the persisted state; false when nothing usable is stored (A20-F19). */
  restorePersisted(): boolean { return restorePersisted(getMultiSelectHost(this)); }

  clearPersisted(): void { clearPersisted(getMultiSelectHost(this)); }

  /** Value as a url parameter text (A20-F20). */
  toUrlParam(codec: MultiSelectUrlCodec = 'csv'): string { return toUrlParam(getMultiSelectHost(this), codec); }

  /** Applies a url parameter text to the value (A20-F20). */
  fromUrlParam(text: string, codec: MultiSelectUrlCodec = 'csv'): void { fromUrlParam(getMultiSelectHost(this), text, codec); }

  /** Playground state as a shareable text (A26-F21). */
  permalink(): string { return permalink(getMultiSelectHost(this)); }

  /** Applies a permalink; unknown or old text changes nothing (A26-F21). */
  applyPermalink(text: string): boolean { return applyPermalink(getMultiSelectHost(this), text); }

  private persist(value: unknown, label: string): void { persist(getMultiSelectHost(this), value, label); }
}
