import { AutocompleteBaseModelAsync } from './autocomplete-base-model-async.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { isCoarsePointer, applyDropTag, getA11yState, getResolvedLocale, isGroupingReady, isRtl, applyResetQuery, setOverflowPopup } from './autocomplete-multi-overflow.js';

export class AutocompleteBaseMultiOverflow extends AutocompleteBaseModelAsync {
  private applyResetQuery(): void { applyResetQuery(getAutocompleteHost(this)); }

  /** Whether grouping may run; a subclass loading it lazily returns false until then. */
  protected groupingReady(): boolean { return isGroupingReady(); }

  /**
   * The combobox's ARIA wiring as it is now, plus a list of audit failures
   * (missing name, dangling `aria-controls` / `aria-activedescendant`, rows without a role).
   */
  getA11yState(): { role: string | null; expanded: string | null; controls: string | null; activeDescendant: string | null; autocomplete: string | null; name: string; issues: { rule: string; message: string }[]; } { return getA11yState(getAutocompleteHost(this)); }

  /** The locale the field resolved to, after fallback to a supported one. */
  getResolvedLocale(): string { return getResolvedLocale(getAutocompleteHost(this)); }

  /** Whether the primary pointer is coarse (touch). */
  protected get coarsePointer(): boolean { return isCoarsePointer(); }

  /** Whether text is laid out right to left. */
  protected get isRtl(): boolean { return isRtl(getAutocompleteHost(this)); }

  private applyDropTag(to: number): void { applyDropTag(getAutocompleteHost(this), to); }

  /** Opens or closes the list of hidden tags; fires `overflow-popup-open` / `overflow-popup-close`. */
  setOverflowPopup(open: boolean): void { setOverflowPopup(getAutocompleteHost(this), open); }
}
