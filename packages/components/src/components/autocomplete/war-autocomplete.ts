import { applyResetAutocompleteSerial } from './autocomplete-ids.js';
import { type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { prefixed } from './autocomplete-constants.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { loadNeededFeatures } from './autocomplete-load-features.js';
import { renderLoadFailure } from './autocomplete-load-failure.js';
import { AutocompletePropsFieldAdornments } from './autocomplete-props-field-adornments.js';
import { AutocompletePropsFilterVirtualLoading } from './autocomplete-props-filter-virtual-loading.js';
import { AutocompletePropsKeyboardCreateMulti } from './autocomplete-props-keyboard-create-multi.js';
import { AutocompletePropsModelThemeTemplates } from './autocomplete-props-model-theme-templates.js';
import { AutocompletePropsOptionsCacheGroups } from './autocomplete-props-options-cache-groups.js';
import { AutocompletePropsPasteTreeScopes } from './autocomplete-props-paste-tree-scopes.js';
import { AutocompletePropsRuntimeState } from './autocomplete-props-runtime-state.js';
import { AutocompletePropsSheetPresentation } from './autocomplete-props-sheet-presentation.js';
import { AutocompletePropsValidationPagingPlacement } from './autocomplete-props-validation-paging-placement.js';
import { AUTOCOMPLETE_CORE_STYLES } from './autocomplete-styles-core.js';
import { AUTOCOMPLETE_LAYOUT_STYLES } from './autocomplete-styles-layout.js';
import { AUTOCOMPLETE_STATES_STYLES } from './autocomplete-styles-states.js';


/**
 * Text field with a filtered list of suggestions (WAI-ARIA combobox with a listbox popup).
 * @tag war-autocomplete
 * @attr {string} value - Committed value (the option value, as a string).
 * @attr {string} placeholder - Placeholder text of the input.
 * @attr {string} label - Accessible name of the input.
 * @attr {string} name - Form field name.
 * @attr {boolean} disabled - Disable the control.
 * @attr {boolean} readonly - Show the value but block changes.
 * @attr {boolean} required - The control needs a value to be valid.
 * @attr {boolean} clearable - Show a clear button when there is a value.
 * @attr {boolean} allow-custom - Accept text that is not an option.
 * @attr {string} escape-behavior - What Escape does once the list is closed: close-only, revert (restore the committed text) or clear.
 * @attr {string} blur-behavior - What leaving the field does with uncommitted text: revert, keep, commit (needs allow-custom) or clear.
 * @attr {string} text-field - Field of an option object used as its label.
 * @attr {string} value-field - Field of an option object used as its value.
 * @attr {string} description-field - Field used as secondary text.
 * @attr {string} disabled-field - Field that disables an option.
 * @attr {number} min-length - Characters needed before the list opens while typing.
 * @attr {string} match - Matching strategy: substring, tokens, wordStart or fuzzy.
 * @attr {boolean} ignore-diacritics - Match "cafe" with "café".
 * @attr {boolean} auto-highlight - Highlight the first option when the list opens.
 * @attr {string} no-results-text - Text shown when nothing matches.

 * @attr {string} group-by - Option field (or function) that names each option's group. Headers are not focusable.
 * @attr {boolean} virtual-scroll - Render only the visible options (fixed height rows) so very long lists stay fast.
 * @attr {number} item-height - Height in pixels of each option when `virtual-scroll` is set. Default 32.
 * @attr {number} list-height - Height in pixels of the list when `virtual-scroll` is set. Default 320.
 * @attr {number} overscan - Extra options rendered above and below the visible ones. Default 5.
 * @fires {CustomEvent<{startIndex: number, endIndex: number}>} war-virtual-range - The rendered window changed (end is exclusive).
 * @attr {string} match-mode - Where the typed text may match: contains (default) or startsWith.
 * @attr {boolean} case-sensitive - Match upper and lower case as different letters.
 * @attr {boolean} ignore-width - Match full-width and half-width forms of the same character.
 * @attr {boolean} collapse-whitespace - Treat runs of spaces as one space. Default true.
 * @attr {boolean} no-trim-query - Keep leading and trailing spaces of the typed text.
 * @attr {string} locale - Locale used for case folding, for example `tr`.
 * @attr {number} fuzzy-threshold - Fuzzy matching: minimum score (0-100) to keep a match.
 * @attr {number} fuzzy-max-distance - Fuzzy matching: most typos tolerated.
 * @attr {number} max-results - Most options shown; the rest stay hidden (see `totalMatches`).
 * @attr {boolean} highlight - Wrap the matched part of each label in a `mark` element.
 * @attr {string} input-value - Text currently in the input. Setting it replaces the text silently (no `war-input`).
 * @attr {number} debounce - Milliseconds to wait after typing before calling `dataSource`.
 * @attr {string} loading-text - Text shown while `dataSource` is loading.
 * @attr {string} error-text - Text shown when `dataSource` fails.
 * @attr {number} loading-delay - Milliseconds a request must take before the loading row shows (avoids flicker).
 * @attr {string} input-rate-mode - How typing is rate limited: debounce (default) or throttle.
 * @attr {string} throttle-edges - Throttle only: both, leading or trailing.
 * @attr {string} retry-text - Label of the retry button shown after a failed request.
 * @attr {number} retry-attempts - Automatic retries after a failed request, with exponential backoff.
 * @attr {number} retry-base-ms - Delay before the first automatic retry.
 * @attr {number} timeout-ms - Fail a request that takes longer than this (0 = no timeout).
 * @attr {boolean} cancel-on-close - Abort the pending request when the list closes.
 * @attr {number} page-size - Items per page; passed to `dataSource` as `pageSize`. Enables paging.
 * @attr {string} load-mode - How more pages load: scroll (near the end of the list) or button.
 * @attr {number} load-threshold - Pixels from the end of the list at which the next page loads.
 * @attr {string} load-more-text - Label of the load-more button.
 * @attr {string} loading-more-text - Text of the row shown while a next page loads.
 * @attr {string} end-text - Text shown after the last page (empty = hidden).
 * @attr {boolean} show-total - Show "Showing N of T" when the source reports a total.
 * @attr {boolean} open-on-focus - Open the list when the field gets focus.
 * @attr {boolean} click-toggle - Clicking the field while the list is open closes it.
 * @attr {boolean} select-on-tab - Tab commits the highlighted option before focus moves on.
 * @attr {string} icon-field - Option field with a leading icon (text or emoji).
 * @attr {string} meta-field - Option field shown as trailing text (a badge or shortcut).
 * @attr {boolean} dividers - Draw a line between options.
 * @attr {string} header-text - Fixed text row above the options.
 * @attr {string} footer-text - Fixed text row below the options.
 * @attr {string} disabled-reason-field - Option field explaining why an option is disabled.
 * @attr {boolean} truncate - Cut long labels with an ellipsis and show the full text as a tooltip.
 * @attr {string} popup-placement - Where the list opens: bottom (default) or top.
 * @attr {number} list-max-height - Height in pixels of the list before it scrolls.
 * @attr {number} popup-gap - Pixels between the field and the list.
 * @attr {string} list-width - List width: match (the field, default), auto (content) or min (at least the field).
 * @csspart header - Fixed header row of the list.
 * @csspart footer-text - Fixed footer row of the list.
 * @csspart icon - Leading icon of an option.
 * @csspart meta - Trailing text of an option.
 * @csspart reason - Why an option is disabled.
 * @cssprop --war-autocomplete-gap - Space between the field and the list.
 * @fires {CustomEvent<{scope: string}>} war-scope-change - A scope chip was chosen.
 * @fires {CustomEvent<{key: string}>} war-node-expand - A tree branch expanded.
 * @fires {CustomEvent<{key: string}>} war-node-collapse - A tree branch collapsed.
 * @fires {CustomEvent<{key: string, error: unknown}>} war-child-load-error - `loadNodeChildren` failed.
 * @fires {CustomEvent<{key: string, selected: boolean, count: number}>} war-group-selection-change - A group was selected or cleared as a whole.
 * @fires {CustomEvent<{oldIndex: number, newIndex: number}>} war-tag-reorder - A tag was dragged to a new place.
 * @fires {CustomEvent<{hidden: number}>} war-overflow-change - Auto overflow hid or showed tags.
 * @fires {CustomEvent<Record<string, never>>} war-overflow-popup-open - The hidden-tag list opened.
 * @fires {CustomEvent<Record<string, never>>} war-overflow-popup-close - The hidden-tag list closed.
 * @fires {CustomEvent<{values: unknown[], resolved: unknown[]}>} war-values-resolved - `resolveValues` settled.
 * @fires {CustomEvent<{text: string}>} war-token-recall - Backspace moved a token back into the input.
 * @fires {CustomEvent<{text: string}>} war-tokenize-undo - The last tokenization was undone.
 * @fires {CustomEvent<{from: string, to: string}>} war-token-edit - A token was edited in place.
 * @fires {CustomEvent<{rows: {text: string, status: string, selected: boolean}[]}>} war-paste-preview - A large paste awaits confirmation.
 * @fires {CustomEvent<{buffer: string, index: number}>} war-type-to-jump - A key press moved the active option in a select-only field.
 * @fires {CustomEvent<{presentation: string}>} war-presentation-change - The list switched between dropdown, sheet and fullscreen.
 * @fires {CustomEvent<{inset: number}>} war-viewport-change - The on-screen keyboard height changed (`keyboard-aware`).
 * @fires {CustomEvent<{presentation: string}>} war-sheet-opened - The sheet opened.
 * @fires {CustomEvent<{reason: string}>} war-sheet-closed - The sheet closed, with the reason.
 * @fires {CustomEvent<{zone: string}>} war-swipe-start - A swipe on the sheet began.
 * @fires {CustomEvent<{distance: number, velocity: number, dismissed: boolean}>} war-swipe-end - A swipe ended.
 * @fires {CustomEvent<{index: number, height: number}>} war-detent-change - The sheet moved to another detent.
 * @fires {CustomEvent<Record<string, never>>} war-keyboard-hidden - Scrolling the results hid the keyboard.
 * @fires {CustomEvent<{value: string}>} war-autofill - The browser filled the field.
 * @fires {CustomEvent<{scrolling: boolean}>} war-scroll-state-change - The list started or stopped scrolling (`placeholder-while-scrolling`).
 * @fires {CustomEvent<{value: string, resolved: boolean}>} war-hydrated - `resolveValue` settled for a preset value.
 * @fires {CustomEvent<{count: number}>} war-page-evicted - Old items were dropped to stay within `max-loaded-items`.
 * @fires {CustomEvent<{type: string, text?: string}>} war-recent-add - An entry was added to the recent list.
 * @fires {CustomEvent<{type: string, text?: string}>} war-recent-remove - An entry was removed from the recent list.
 * @fires {CustomEvent<{type: string}>} war-recent-sync - Another tab changed the history.
 * @fires {CustomEvent<{type: string, error: unknown}>} war-recent-error - The history could not be stored.
 * @fires {CustomEvent<{id: string, error: unknown}>} war-provider-error - A suggestion provider failed.
 * @fires {CustomEvent<{seed?: string}>} war-edit-start - `startEdit()` opened the field as a grid cell editor.
 * @fires {CustomEvent<{value: string}>} war-history-step - `undo()` or `redo()` changed the value.
 * @fires {CustomEvent<{loading: boolean}>} war-loading-change - A request started or settled.
 * @fires {CustomEvent<{phase: string, query: string, ok?: boolean}>} war-request - A request started, ended or failed.
 * @fires {CustomEvent<{value: unknown, reason: string}>} war-change - The committed value changed.
 * @fires {CustomEvent<{text: string, reason: string}>} war-input - The text changed.
 * @fires {CustomEvent<void>} war-open - The list opened.
 * @fires {CustomEvent<void>} war-close - The list closed.
 * @csspart base - Wrapper of the field.
 * @csspart input - Native input.
 * @csspart clear - Clear button.
 * @csspart listbox - The popup list.
 * @csspart option - One option.
 * @csspart option-active - The highlighted option.
 * @csspart description - Secondary text of an option.
 * @csspart empty - The no-results row.
 * @csspart scopes - The row of scope chips.
 * @csspart scope - One scope chip (`scope-active` when chosen).
 * @csspart scope-count - The match count on a chip.
 * @csspart node-toggle - The expand/collapse arrow of a tree branch.
 * @csspart node-indent - The depth indentation of a tree node.
 * @csspart node-path - The ancestor path under a flat tree match.
 * @csspart group-select - The tri-state checkbox in a group header (`group-select-all`).
 * @csspart overflow-popup - The list of hidden tags (`overflow-popup`).
 * @csspart overflow-item - One hidden tag in that list.
 * @csspart tag-edit - The input of a token being edited.
 * @csspart paste-preview - The paste review list.
 * @csspart sheet-header - The header row of the sheet (title, done, close).
 * @csspart sheet-title - The sheet title.
 * @csspart sheet-close - The sheet close button.
 * @csspart sheet-done - The sheet done button (multiple mode).
 * @csspart sheet-handle - The drag handle at the top of the sheet.
 * @csspart debug-overlay - The counts and timings panel (`debug-overlay`).
 * @csspart placeholder - A row placeholder shown while scrolling.
 * @csspart match - The highlighted part of an option label.
 * @csspart group - Wrapper of one group of options.
 * @csspart group-label - Heading of a group.
 * @csspart status - Visually hidden live region.
 * @cssprop --war-autocomplete-max-height - Height of the popup before it scrolls.
 */
export class WarAutocomplete extends AutocompletePropsRuntimeState {
  static readonly formAssociated = true;

  static override properties = {
    ...AutocompletePropsOptionsCacheGroups.properties,
    ...AutocompletePropsFieldAdornments.properties,
    ...AutocompletePropsValidationPagingPlacement.properties,
    ...AutocompletePropsKeyboardCreateMulti.properties,
    ...AutocompletePropsModelThemeTemplates.properties,
    ...AutocompletePropsSheetPresentation.properties,
    ...AutocompletePropsPasteTreeScopes.properties,
    ...AutocompletePropsFilterVirtualLoading.properties,
    ...AutocompletePropsRuntimeState.properties,
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    AUTOCOMPLETE_CORE_STYLES,
    AUTOCOMPLETE_LAYOUT_STYLES,
    AUTOCOMPLETE_STATES_STYLES,
  ];

  constructor() {
    super();
    this.model.subscribe(() => {
      getAutocompleteHost(this).tick++;
      this.syncForm();
    });
  }

  /** Holds the draw until the code of the features in use has arrived. */
  protected override scheduleUpdate(): void | Promise<unknown> {
    // A subclass with a `features` table (the combo box) loads its own.
    const loading = (this.constructor as typeof WarElement).features
      ? undefined
      : loadNeededFeatures(this);
    if (!loading) return super.scheduleUpdate();
    return loading.then((isLoaded) => {
      if (isLoaded) return super.scheduleUpdate();
      renderLoadFailure(this, () => void this.scheduleUpdate());
      return undefined;
    });
  }
}

export type { AutoCompleteAdornmentContext,WarAutocompleteFilterFn,WarAutocompleteHistoryConfig } from './autocomplete-types.js';

/** Applies reset autocomplete ids for the autocomplete. */
export function applyResetAutocompleteIds(): void {
  applyResetAutocompleteSerial();
  prefixed.clear();
}

defineWarElement('autocomplete', WarAutocomplete);

export function defineWarAutocomplete(
  options: { prefix?: string; registry?: CustomElementRegistry } = {},
): string {
  if (options.prefix === undefined && options.registry === undefined)
    return 'war-autocomplete';
  return defineWarElement(
    'autocomplete',
    class extends WarAutocomplete {},
    options,
  );
}

// Names published in 2.0.0.
export { applyResetAutocompleteIds as resetAutocompleteIds };
