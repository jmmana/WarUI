import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseLifecycle } from './autocomplete-base-lifecycle.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { getEffectiveLoadMode,loadNearEnd,renderLabel,renderOption } from './autocomplete-load-render.js';

export class AutocompleteBaseLoadRender extends AutocompleteBaseLifecycle {
  /** `scroll`, or `button` once `auto-load-page-limit` pages were loaded by scrolling. */
  private get effectiveLoadMode(): 'scroll' | 'button' { return getEffectiveLoadMode(getAutocompleteHost(this)); }

  /** Loads the next page when the list is scrolled within `loadThreshold` of its end. */
  private loadNearEnd(list: HTMLElement): void { loadNearEnd(getAutocompleteHost(this), list); }

  protected renderLabel(option: OptionItem<unknown>): unknown { return renderLabel(getAutocompleteHost(this), option); }

  protected renderOption(option: OptionItem<unknown>, results: readonly OptionItem<unknown>[], active: OptionItem<unknown> | undefined, position?: { index: number; total: number; height?: number },) { return renderOption(getAutocompleteHost(this), option, results, active, position); }
}
