import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseModelAsync } from './autocomplete-base-model-async.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { canAcceptGhostKey,applyPartStyles,isCoarsePointer,applyDropTag,getEffectiveAutofill,getA11yState,getResolvedLocale,isGroupingReady,isBrowserAutofill,isRtl,applyJumpTo,applyMultiChoose,applyResetQuery,setOverflowPopup } from './autocomplete-multi-overflow.js';

export class AutocompleteBaseMultiOverflow extends AutocompleteBaseModelAsync {
  private applyResetQuery(): void { applyResetQuery(getAutocompleteHost(this)); }

  private applyMultiChoose(option: OptionItem<unknown>): void { applyMultiChoose(getAutocompleteHost(this), option); }

  /** Whether grouping may run; a subclass loading it lazily returns false until then. */
  protected groupingReady(): boolean { return isGroupingReady(); }

  private applyJumpTo(char: string): void { applyJumpTo(getAutocompleteHost(this), char); }

  /**
   * The combobox's ARIA wiring as it is now, plus a list of audit failures
   * (missing name, dangling `aria-controls` / `aria-activedescendant`, rows without a role).
   */
  getA11yState(): { role: string | null; expanded: string | null; controls: string | null; activeDescendant: string | null; autocomplete: string | null; name: string; issues: { rule: string; message: string }[]; } { return getA11yState(getAutocompleteHost(this)); }

  private applyPartStyles(): void { applyPartStyles(getAutocompleteHost(this)); }

  /** The locale the field resolved to, after fallback to a supported one. */
  getResolvedLocale(): string { return getResolvedLocale(getAutocompleteHost(this)); }

  /** Browser autofill fires `input` without a typing `inputType`. */
  private isBrowserAutofill(event: InputEvent): boolean { return isBrowserAutofill(getAutocompleteHost(this), event); }

  /** Whether the primary pointer is coarse (touch). */
  protected get coarsePointer(): boolean { return isCoarsePointer(); }

  /** The autofill mode in effect, after `touch-autofill` on touch devices. */
  protected get effectiveAutofill(): 'none' | 'inline' | 'ghost' { return getEffectiveAutofill(getAutocompleteHost(this)); }

  /** Whether text is laid out right to left. */
  protected get isRtl(): boolean { return isRtl(getAutocompleteHost(this)); }

  /** Whether a key accepts the ghost: `ArrowRight` follows the text direction. */
  private canAcceptGhostKey(key: string): boolean { return canAcceptGhostKey(getAutocompleteHost(this), key); }

  private applyDropTag(to: number): void { applyDropTag(getAutocompleteHost(this), to); }

  /** Opens or closes the list of hidden tags; fires `overflow-popup-open` / `overflow-popup-close`. */
  setOverflowPopup(open: boolean): void { setOverflowPopup(getAutocompleteHost(this), open); }
}
