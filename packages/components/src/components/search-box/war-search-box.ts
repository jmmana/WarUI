import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import type { WarSearchBoxCondition } from './builder.js';
import { type WarSearchBoxClock, type WarSearchBoxDateFormat, type WarSearchBoxDateRange, type WarSearchBoxUnitSystem } from './extras.js';
import { searchBoxStyles } from './styles.js';
import type { Suggestion } from './suggest.js';
import { en as searchBoxEnglish } from '@warlockcode/warui-core/i18n/messages/search-box';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarSearchBoxSuggestion, WarSearchBoxPlace, WarSearchBoxRecognizer, WarSearchBoxState } from './search-box-types.js';
import { clear } from './search-box-api.js';
import { choose } from './search-box-suggestions.js';
import type { PropertyDeclarations } from 'lit';
import { SearchBoxBaseSearchProperties } from './search-box-base-search-properties.js';
import { SearchBoxBaseOptionsProperties } from './search-box-base-options-properties.js';

export type { WarSearchBoxSuggestion, WarSearchBoxPlace, WarSearchBoxRecognizer, WarSearchBoxState } from './search-box-types.js';

registerMessages('search-box', 'en', searchBoxEnglish);

export type { Suggestion } from './suggest.js';

export type { WarSearchBoxCondition } from './builder.js';

export type {
  WarSearchBoxClock,
  WarSearchBoxDateFormat,
  WarSearchBoxDateRange,
  WarSearchBoxUnitSystem,
} from './extras.js';

/**
 * A search field with suggestions, history, filters and in-page search.
 * @tag war-search-box
 * @fires war-input - The query changed. Detail: `{ value }`, plus `programmatic: true` when set from code.
 * @fires war-search - A search was requested (Enter, button, debounce or a chosen suggestion). Detail: `{ value, normalized, terms, parsed, scope, source }`.
 * @fires war-select - A suggestion was chosen. Detail: `{ label, kind, suggestion }`.
 * @fires war-scope - The scope changed. Detail: `{ scope }`.
 * @fires war-sort - The sort changed. Detail: `{ sort }`.
 * @fires war-filter-remove - A filter chip was removed. Detail: `{ filter }`.
 * @fires war-open - The suggestion list opened or closed. Detail: `{ open }`.
 * @csspart label - Field label.
 * @csspart input - Native search field.
 * @csspart clear-button - Clear control.
 * @csspart submit-button - Search button.
 * @csspart popup - Suggestion list.
 * @csspart option - One suggestion.
 * @csspart group - Group heading.
 * @csspart chip - Active filter chip.
 * @csspart summary - Result summary.
 * @csspart hint - Minimum length hint.
 * @csspart sort - Sort selector.
 * @csspart scope - Scope selector.
 * @csspart find - In-page match counter.
 * @csspart trigger - Button that opens an overlay or collapsed box.
 * @csspart panel - Box around the field.
 * @csspart save-button - Saves the query.
 * @csspart voice-button - Starts and stops dictation.
 * @csspart image-button - Chooses a picture to search with.
 * @csspart image-preview - The chosen picture.
 * @csspart scan-button - Reads a code from a photo.
 * @csspart builder-button - Opens the query builder.
 * @csspart builder - Query builder panel.
 * @csspart follow-button - Follows the current search.
 * @csspart badge - Count of new results.
 * @csspart pager - Previous and next page controls.
 * @csspart chain - Refinement steps.
 * @csspart dates - Date quick choices.
 * @csspart tooltip - Tooltip of a tool button.
 * @csspart debug - State dump shown with `debug`.
 * @fires war-composition - Text composition started or ended. Detail: `{ active }`.
 * @fires war-page - The result page changed. Detail: `{ page }`.
 * @fires war-refine - The refinement chain changed. Detail: `{ chain }`.
 * @fires war-follow - A search was followed or unfollowed. Detail: `{ followed, query }`.
 * @fires war-manual - The typed address was used as it is. Detail: `{ value }`.
 * @fires war-date-range - The date range changed. Detail: `{ range }`.
 * @fires war-voice - Dictation started, ended or failed. Detail: `{ state, error }`.
 * @fires war-image - A picture was attached or cleared. Detail: `{ file }`.
 * @fires war-localechange - The language changed while shown. Detail: `{ locale, direction }`.
 * @fires war-keydown - A key of the key map was handled. Detail: `{ key, action }`.
 * @slot prefix - Content before the field, such as an icon.
 * @slot suffix - Content after the field.
 */
export class WarSearchBox extends SearchBoxBaseOptionsProperties {
  static override properties: PropertyDeclarations = {
    ...SearchBoxBaseSearchProperties.properties,
    ...SearchBoxBaseOptionsProperties.properties,
  };

  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    finder: {
      props: { findIn: '' },
      load: () => import('./features/finder.js'),
    },
    dates: {
      props: { dateParsing: false },
      load: () => import('./features/dates.js'),
    },
  });

  static override shadowRootOptions: ShadowRootInit = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static get formAssociated(): boolean {
    return true;
  }

  static override styles = searchBoxStyles;

  /** Every key the box answers to, for help screens. */
  static readonly keymap: readonly { key: string; action: string }[] = [
    { key: 'Enter', action: 'Search, or choose the active suggestion' },
    { key: 'Shift+Enter', action: 'Previous match when searching a region' },
    { key: 'ArrowDown', action: 'Open the list or move to the next item' },
    { key: 'ArrowUp', action: 'Move to the previous item' },
    { key: 'Alt+ArrowUp', action: 'Previous query from history' },
    { key: 'Alt+ArrowDown', action: 'Next query from history' },
    { key: 'Home', action: 'First suggestion, while one is active' },
    { key: 'End', action: 'Last suggestion, while one is active' },
    { key: 'Escape', action: 'Close the list, then clear, then close' },
    { key: 'Tab', action: 'Accept the inline completion' },
  ];
}

defineWarElement('search-box', WarSearchBox);
