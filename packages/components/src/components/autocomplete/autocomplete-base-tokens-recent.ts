import { AutocompleteBaseTagsValues } from './autocomplete-base-tags-values.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { applyAddRecent,applyClearRecent,computeExportRecent,getRecent,getThemeTokens,applyImportRecent,handleSheetPointerDown,applyPinRecent,emitRecent,applyRedo,applyRemoveRecent,applyReplay,setConsent,setRecent,setTokens,applyStartEdit,applyUndo,updateCompletion } from './autocomplete-tokens-recent.js';

export class AutocompleteBaseTokensRecent extends AutocompleteBaseTagsValues {
  private readonly handleSheetPointerDown = (event: PointerEvent): void => handleSheetPointerDown(getAutocompleteHost(this), event);

  /** Computes the inline/ghost completion for the text just typed. */
  private updateCompletion(text: string, event: InputEvent): void { updateCompletion(getAutocompleteHost(this), text, event); }

  /** Sets design tokens (CSS custom properties) on this field only; fires `war-theme-change`. */
  setTokens(tokens: Readonly<Record<string, string>>): void { setTokens(getAutocompleteHost(this), tokens); }

  getThemeTokens(): Readonly<Record<string, string>> { return getThemeTokens(getAutocompleteHost(this)); }

  /** The remembered recent searches, newest first. */
  getRecent(): readonly string[] { return getRecent(getAutocompleteHost(this)); }

  removeRecent(text: string): boolean { return applyRemoveRecent(getAutocompleteHost(this), text); }

  /** Records an entry as if it had been searched; returns whether it was stored. */
  addRecent(text: string): boolean { return applyAddRecent(getAutocompleteHost(this), text); }

  /** Replaces the recent list with these texts (newest first). */
  setRecent(list: readonly string[]): void { setRecent(getAutocompleteHost(this), list); }

  /** The history as JSON text, to save or move. */
  exportRecent(): string { return computeExportRecent(getAutocompleteHost(this)); }

  /** Loads a history from `exportRecent()`; `merge` (default) keeps what is there. */
  importRecent(json: string, options: { mode?: 'replace' | 'merge' } = {},): boolean { return applyImportRecent(getAutocompleteHost(this), json, options); }

  /** Starts an edit from a grid cell: opens the list and optionally seeds the input with the key that began the edit. */
  startEdit(seed?: string): void { applyStartEdit(getAutocompleteHost(this), seed); }

  /** Steps the value back to the one before the last change; returns whether it moved. */
  undo(): boolean { return applyUndo(getAutocompleteHost(this)); }

  /** Re-applies a value that `undo()` stepped back from. */
  redo(): boolean { return applyRedo(getAutocompleteHost(this)); }

  private applyReplay(value: string): boolean { return applyReplay(getAutocompleteHost(this), value); }

  /** Allows or blocks writing the history to persistent storage (memory is always kept). */
  setConsent(granted: boolean): void { setConsent(getAutocompleteHost(this), granted); }

  clearRecent(options: { includePins?: boolean } = {}): void { applyClearRecent(getAutocompleteHost(this), options); }

  pinRecent(text: string, pinned = true): boolean { return applyPinRecent(getAutocompleteHost(this), text, pinned); }

  /** Records a search in the history (used on select / Enter / blur). */
  recordRecent(text: string, trigger: 'select' | 'enter' | 'blur' | 'create' = 'select',): void { emitRecent(getAutocompleteHost(this), text, trigger); }
}
