import type { MultiBeforeChange,MultiChange,MultiValueModel } from '@warlockcode/warui-core/listbox/multi-value-model';
import type { SectionItem } from '@warlockcode/warui-core/listbox/suggestion-sections';
import { AutocompleteBaseSheetForm } from './autocomplete-base-sheet-form.js';
import { autoCompleteFeature } from './autocomplete-features.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { type AutoCompletePasteOptions } from './autocomplete-security.js';
import type { WarAutocomplete } from './war-autocomplete.js';
import { handleMultiChange } from './autocomplete-values-validation.js';

export class AutocompleteBaseState extends AutocompleteBaseSheetForm {
  /** The multiple-mode value model (created on demand). */
  protected get multiModel(): MultiValueModel<unknown> {
    const host = getAutocompleteHost(this);
    host.multiState ??= new (autoCompleteFeature(
      'multi',
    ).MultiValueModel)<unknown>({
      defaultValue: host.selection,
      ...(host.maxSelected !== undefined
        ? { maxSelected: host.maxSelected }
        : {}),
      ...(host.minSelected !== undefined
        ? { minSelected: host.minSelected }
        : {}),
      reorderable: host.reorderable,
      serializeMode: host.serializeMode,
      locked: (v: unknown) => host.isTagLocked(v),
      beforeChange: (change: MultiBeforeChange<unknown>) => {
        const hook =
          change.added.length > 0
            ? host.beforeTagAdd
            : change.removed.length > 0
              ? host.beforeTagRemove
              : undefined;
        if (!hook) return;
        const target = change.added[0] ?? change.removed[0];
        return hook(target) === false ? false : undefined;
      },
      onChange: (c: MultiChange<unknown>) => handleMultiChange(host, c),
      onLimitReached: ({ kind, limit }) => this.emit('limit', { kind, limit }),
    });
    return host.multiState;
  }

  /** Runs one entry through the pipeline (normalise, match, limits, duplicates, validation). */
  private applyAddTag(raw: string): boolean {
    return autoCompleteFeature('tags').applyAddTag(this as unknown as WarAutocomplete, raw);
  }

  private applyFinishEntry(text: string, verdict: boolean | string): boolean {
    return autoCompleteFeature('tags').applyFinishEntry(this as unknown as WarAutocomplete, text, verdict);
  }

  /** Adds the checked rows of the paste preview. */
  confirmPastePreview(): number {
    return autoCompleteFeature('tags').computeConfirmPastePreview(this as unknown as WarAutocomplete);
  }

  /** Drops the paste preview without adding anything. */
  cancelPastePreview(): void {
    autoCompleteFeature('tags').applyCancelPastePreview(this as unknown as WarAutocomplete);
  }

  private isTagEditable(value: unknown): boolean {
    return autoCompleteFeature('tags').isTagEditable(this as unknown as WarAutocomplete, value);
  }

  private applyStartTagEdit(index: number): void {
    autoCompleteFeature('tags').applyStartTagEdit(this as unknown as WarAutocomplete, index);
  }

  private applyFinishTagEdit(save: boolean, text: string): void {
    autoCompleteFeature('tags').applyFinishTagEdit(this as unknown as WarAutocomplete, save, text);
  }

  private applyHydration(
    value: string,
    resolver: (value: string) => Promise<unknown>,
  ): void {
    autoCompleteFeature('extras').applyHydration(this as unknown as WarAutocomplete, value, resolver);
  }

  /** Moves the sheet to one of `sheet-detents` (fractions of the viewport height). */
  setDetent(index: number): void {
    autoCompleteFeature('sheet').setDetent(this as unknown as WarAutocomplete, index);
  }

  private applyEnsureSections(): void {
    const host = getAutocompleteHost(this);
    if (!host.recentSearches && !host.emptyQuery && !host.suggestionProviders) {
      host.composer = undefined;
      return;
    }
    autoCompleteFeature('sections').applyEnsureSections(this as unknown as WarAutocomplete);
  }

  private applyPickSectionItem(item: SectionItem): void {
    autoCompleteFeature('sections').applySectionItemPick(this as unknown as WarAutocomplete, item);
  }

  /** Cleans pasted text; `null` means the paste was cancelled. */
  private computeCleanPaste(raw: string): string | null {
    const host = getAutocompleteHost(this);
    const opts: AutoCompletePasteOptions = {
      ...(host.maxQueryLength !== undefined
        ? { maxLength: host.maxQueryLength }
        : {}),
      ...host.sanitizePaste,
      singleLine: !host.multiple || host.sanitizePaste?.singleLine !== false,
    };
    const res = autoCompleteFeature('security').getAutoCompleteSanitizePaste(
      raw,
      opts,
    );
    if (res.notes.length > 0)
      this.emit('paste-sanitized', { notes: res.notes });
    return res.text;
  }

  /** Items the security audit would flag in the current configuration. */
  securityReport(): string[] {
    return autoCompleteFeature('extras').getSecurityReport(this as unknown as WarAutocomplete);
  }

  private applyPreset(): void {
    autoCompleteFeature('extras').applyPreset(this as unknown as WarAutocomplete);
  }
}
