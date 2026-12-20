import { AutocompleteBaseDataSource } from './autocomplete-base-data-source.js';
import { autoCompleteFeature } from './autocomplete-features.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export class AutocompleteBaseDiagnostics extends AutocompleteBaseDataSource {
  /** Splits text on the separators and adds every part; returns how many were added. */
  tokenize(text: string): number {
    return autoCompleteFeature('tags').parseTokens(this as unknown as WarAutocomplete, text);
  }

  private computeCommitTokens(text: string, parts: readonly string[]): number {
    return autoCompleteFeature('tags').computeCommitTokens(this as unknown as WarAutocomplete, text, parts);
  }

  /** Applies a named theme to this field (`data-war-theme`) and tells listeners. */
  setTheme(name: string): void {
    this.setAttribute('data-war-theme', name);
    const tokens = autoCompleteFeature('theme').autoCompleteResolveTheme(name);
    if (tokens) getAutocompleteHost(this).setTokens(tokens);
    this.emit('theme-change', { theme: name });
  }

  /** The tokens set on this field as `json`, `css` or a `defineTheme` snippet. */
  exportTokens(format: 'css' | 'json' | 'snippet' = 'json'): string {
    return autoCompleteFeature('theme').autoCompleteExportTokens(
      getAutocompleteHost(this).themeTokens,
      format,
    );
  }

  /** Applies tokens from `exportTokens('json')`; returns whether the data was valid. */
  importTokens(json: string): boolean {
    const tokens = autoCompleteFeature('theme').autoCompleteImportTokens(json);
    if (!tokens) return false;
    getAutocompleteHost(this).setTokens(tokens);
    return true;
  }
}
