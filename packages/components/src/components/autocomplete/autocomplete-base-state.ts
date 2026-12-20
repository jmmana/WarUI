import type { MultiBeforeChange,MultiChange,MultiValueModel } from '@warlockcode/warui-core/listbox/multi-value-model';
import type { SectionItem } from '@warlockcode/warui-core/listbox/suggestion-sections';
import { AutocompleteBaseSheetForm } from './autocomplete-base-sheet-form.js';
import { autoCompleteFeature } from './autocomplete-features.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { type AutoCompletePasteOptions } from './autocomplete-security.js';
import type { WarAutocomplete } from './war-autocomplete.js';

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
      onChange: (c: MultiChange<unknown>) => host.handleMultiChange(c),
      onLimitReached: ({ kind, limit }) => this.emit('limit', { kind, limit }),
    });
    return host.multiState;
  }

  /** Runs one entry through the pipeline (normalise, match, limits, duplicates, validation). */
  private addTag(raw: string): boolean {
    return autoCompleteFeature('tags').addTag(this as unknown as WarAutocomplete, raw);
  }

  private finishEntry(text: string, verdict: boolean | string): boolean {
    return autoCompleteFeature('tags').finishEntry(this as unknown as WarAutocomplete, text, verdict);
  }

  /** Adds the checked rows of the paste preview. */
  confirmPastePreview(): number {
    return autoCompleteFeature('tags').confirmPastePreview(this as unknown as WarAutocomplete);
  }

  /** Drops the paste preview without adding anything. */
  cancelPastePreview(): void {
    autoCompleteFeature('tags').cancelPastePreview(this as unknown as WarAutocomplete);
  }

  private tagEditable(value: unknown): boolean {
    return autoCompleteFeature('tags').tagEditable(this as unknown as WarAutocomplete, value);
  }

  private startTagEdit(index: number): void {
    autoCompleteFeature('tags').startTagEdit(this as unknown as WarAutocomplete, index);
  }

  private finishTagEdit(save: boolean, text: string): void {
    autoCompleteFeature('tags').finishTagEdit(this as unknown as WarAutocomplete, save, text);
  }

  private hydrate(
    value: string,
    resolver: (value: string) => Promise<unknown>,
  ): void {
    autoCompleteFeature('extras').hydrate(this as unknown as WarAutocomplete, value, resolver);
  }

  /** Moves the sheet to one of `sheet-detents` (fractions of the viewport height). */
  setDetent(index: number): void {
    autoCompleteFeature('sheet').setDetent(this as unknown as WarAutocomplete, index);
  }

  private ensureSections(): void {
    const host = getAutocompleteHost(this);
    if (!host.recentSearches && !host.emptyQuery && !host.suggestionProviders) {
      host.composer = undefined;
      return;
    }
    autoCompleteFeature('sections').ensureSections(this as unknown as WarAutocomplete);
  }

  private pickSectionItem(item: SectionItem): void {
    autoCompleteFeature('sections').pickSectionItem(this as unknown as WarAutocomplete, item);
  }

  /** Cleans pasted text; `null` means the paste was cancelled. */
  private cleanPaste(raw: string): string | null {
    const host = getAutocompleteHost(this);
    const opts: AutoCompletePasteOptions = {
      ...(host.maxQueryLength !== undefined
        ? { maxLength: host.maxQueryLength }
        : {}),
      ...host.sanitizePaste,
      singleLine: !host.multiple || host.sanitizePaste?.singleLine !== false,
    };
    const res = autoCompleteFeature('security').autoCompleteSanitizePaste(
      raw,
      opts,
    );
    if (res.notes.length > 0)
      this.emit('paste-sanitized', { notes: res.notes });
    return res.text;
  }

  /** Items the security audit would flag in the current configuration. */
  securityReport(): string[] {
    return autoCompleteFeature('extras').securityReport(this as unknown as WarAutocomplete);
  }

  private applyPreset(): void {
    autoCompleteFeature('extras').applyPreset(this as unknown as WarAutocomplete);
  }
}
