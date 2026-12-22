import { type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarAutocomplete } from '../autocomplete/war-autocomplete.js';
import { comboBoxStyles } from './combo-box-styles.js';
import { layered } from './combo-class-names.js';
import { defineFeatures } from '../../base/features.js';
import type { WarComboBoxColumn, WarComboBoxFilterMode, WarComboBoxPredicate, WarComboBoxRow, WarComboBoxSourceOptions } from './combo-box-types.js';
import { ComboBoxLifecycleMethods } from './combo-box-base-lifecycle-methods.js';

/**
 * Editable field with a drop-down button: type to filter the list, or open it and pick.
 * It shares the properties, events and form behaviour of `war-autocomplete`.
 * @tag war-combo-box
 * @attr {string} value - Committed value (the option value, as a string).
 * @attr {string} default-value - Initial value, restored by a form reset. Read once.
 * @attr {string} filter-mode - contains, startsWith, wordStart, fuzzy or none.
 * @attr {boolean} case-sensitive - Match upper and lower case exactly (contains and startsWith).
 * @attr {number} max-results - Show at most this many options; 0 shows all.
 * @attr {boolean} open-on-focus - Open the list when the field receives focus.
 * @attr {string} toggle-label - Accessible name of the drop-down button.
 * @attr {boolean} multiple - Select several values, shown as removable chips.
 * @attr {boolean} creatable - Offer to create a value from the typed text.
 * @attr {string} delimiters - Characters that split typed or pasted text into several values.
 * @attr {number} max-selected - Most values that can be selected; 0 means no limit.
 * @attr {number} min-selected - Fewest values for the field to be valid.
 * @attr {string} chip-layout - wrap, single-line or summary.
 * @attr {number} max-chips - Chips shown before the "+N more" button; 0 shows all.
 * @attr {boolean} collapse-on-blur - Show the summary while the field is not focused.
 * @attr {string} summary-text - Summary template; `{count}` is replaced.
 * @attr {boolean} reorderable - Reorder chips by dragging or with Alt and the arrow keys.
 * @attr {string} backspace - remove, highlight or none: Backspace on an empty input.
 * @attr {boolean} checkboxes - Show a check box on each option of a multiple selection.
 * @attr {boolean} select-all - Add a "Select all" row to a multiple selection.
 * @attr {string} close-on-select - "true" or "false"; single selection closes by default.
 * @attr {string} blur-behavior - revert, keep, commit or clear uncommitted text.
 * @attr {string} escape-behavior - close-only, revert or clear on a second Escape.
 * @attr {boolean} commit-on-tab - Tab selects the highlighted option.
 * @attr {boolean} no-wrap - Arrow keys stop at both ends of the list.
 * @attr {boolean} select-only - The text cannot be edited; typing jumps to a matching option.
 * @attr {boolean} inline-complete - Complete the text with the first option that starts with it.
 * @attr {boolean} show-label - Show the label above the field, with the required mark.
 * @attr {string} helper-text - Help shown below the field.
 * @attr {string} error-message - Error set by the application.
 * @attr {string} validate-on - change, blur or submit: when errors become visible.
 * @attr {string} serialize-mode - multiple, delimited or json: how several values are submitted.
 * @attr {boolean} strict - Typed text that matches no option makes the field invalid.
 * @attr {boolean} loading - Mark the options as loading.
 * @fires {CustomEvent<{value: unknown, reason: string}>} war-change - The committed value changed.
 * @fires {CustomEvent<{text: string, reason: string}>} war-input - The text changed.
 * @fires {CustomEvent<{query: string, count: number}>} war-filter-change - The typed text filtered the list.
 * @fires {CustomEvent<void>} war-open - The list opened.
 * @fires {CustomEvent<void>} war-close - The list closed.
 * @fires {CustomEvent<{kind: string, limit: number}>} war-limit - A selection limit blocked a change.
 * @fires {CustomEvent<{text: string, message: string}>} war-reject - A new value was refused.
 * @fires {CustomEvent<{dirty: boolean, touched: boolean}>} war-state-change - Dirty or touched changed.
 * @attr {string} placement - bottom or top side of the list.
 * @attr {string} align - start or end edge alignment.
 * @attr {number} offset - Gap between field and list, in pixels.
 * @attr {boolean} no-flip - Keep the side even without room.
 * @attr {boolean} no-shift - Do not slide the list back into the boundary.
 * @attr {boolean} close-when-hidden - Close when the field scrolls out of the boundary.
 * @attr {string} popup-width - `anchor`, `auto` or any CSS width.
 * @attr {number} popup-max-height - Tallest list, in pixels.
 * @attr {string} strategy - `inline`, `fixed` or `top-layer`.
 * @attr {boolean} animated - Fade and slide the list in and out.
 * @attr {string} mobile-mode - popup, fullscreen or sheet on narrow screens.
 * @attr {number} mobile-breakpoint - Viewport width under which mobile-mode applies.
 * @attr {string} icon-field - Option field with a leading icon.
 * @attr {string} avatar-field - Option field with initials or an emoji avatar.
 * @attr {string} badge-field - Option field with a status badge.
 * @attr {string} separator-field - Option field that draws a line above the row.
 * @attr {string} readonly-field - Option field that locks a row.
 * @attr {boolean} sticky-groups - Keep the group header visible while scrolling.
 * @attr {boolean} collapsible-groups - Let groups fold.
 * @attr {boolean} selectable-groups - Select a whole group at once.
 * @attr {boolean} infinite-scroll - Load the next page near the end of the list.
 * @attr {string} load-more-text - Text of the row that loads the next page.
 * @fires {CustomEvent<void>} war-before-open - Cancelable, before the list opens.
 * @fires {CustomEvent<void>} war-before-close - Cancelable, before the list closes.
 * @fires {CustomEvent<{open: boolean}>} war-open-request - A controlled field asks to open or close.
 * @fires {CustomEvent<{query: string}>} war-filtering - Cancelable, before local filtering.
 * @fires {CustomEvent<{value: unknown}>} war-selecting - Cancelable, before an option is selected.
 * @fires {CustomEvent<{value: unknown}>} war-created - A new value was created.
 * @fires {CustomEvent<{value: unknown}>} war-removed - A value was removed.
 * @attr {string} locale - Locale tag for messages, sorting, case folding and word breaking.
 * @attr {boolean} pseudo - Pseudo-localize built-in texts.
 * @attr {string} sort - asc, desc or relevance.
 * @attr {string} size - sm, md or lg.
 * @attr {string} variant - outlined, filled, underlined or borderless.
 * @attr {string} density - compact, default or comfortable.
 * @attr {string} status - success, warning or danger.
 * @attr {string} status-message - Text shown with the status.
 * @attr {boolean} floating-label - Label that rests inside the empty field.
 * @attr {boolean} unstyled - Drop the visual styling and keep the behaviour.
 * @attr {string} clear-icon - Mark of the clear button.
 * @attr {string} toggle-icon - Mark of the drop-down button.
 * @attr {string} check-icons - Checked and unchecked marks, separated by a space.
 * @attr {boolean} lazy - Render the options only while the list is open.
 * @attr {boolean} restore-scroll - Reopen at the same scroll position.
 * @attr {boolean} keep-filter - Reopen with the last typed filter.
 * @attr {string} test-id - Prefix of a data-testid on every part.
 * @attr {boolean} test-mode - No debounce and no animation.
 * @attr {boolean} dev-warnings - Report misconfiguration.
 * @attr {string} suppress-warnings - Warning codes to ignore, separated by spaces.
 * @fires {CustomEvent<{code: string, message: string}>} war-warning - A development warning.
 * @slot toggle-icon - Content of the drop-down button.
 * @slot loading - Loading indicator.
 * @csspart status-message - Text of the status.
 * @slot header - Content at the top of the list.
 * @slot footer - Content at the bottom of the list.
 * @slot empty - Shown when nothing matches.
 * @slot prefix - Content before the input.
 * @slot suffix - Content after the input.
 * @csspart label - Visible label.
 * @csspart chips - List of selected values.
 * @csspart chip - One selected value.
 * @csspart chip-remove - Remove button of a chip.
 * @csspart more - The "+N more" button.
 * @csspart helper - Help text.
 * @csspart error - Error text.
 * @csspart base - Wrapper of the field.
 * @csspart input - Native input.
 * @csspart toggle - Drop-down button.
 * @csspart listbox - The popup list.
 * @csspart option - One option.
 */
export class WarComboBox extends ComboBoxLifecycleMethods {
  /** Loaded when `popupType` is set; `full` loads all. */
  static override features = defineFeatures({
    ...WarAutocomplete.features,
    async: {
      props: { dataSource: undefined, adapter: undefined },
      load: () => import('./features/async.js'),
    },
    groups: {
      props: { groupBy: undefined, virtualScroll: false },
      load: () => import('./features/groups.js'),
    },
    multiple: {
      props: { multiple: false },
      load: () => import('./features/multiple.js'),
    },
    tree: {
      props: { popupType: 'listbox' },
      load: () => import('./features/tree.js'),
    },
    grid: {
      props: { popupType: 'listbox', columns: undefined },
      load: () => import('./features/grid.js'),
    },
    fastFilter: {
      props: {
        memoizeFilter: false,
        incrementalRendering: false,
        filterWorker: false,
      },
      load: () => import('./features/fast-filter.js'),
    },
  });

  /** All default styles sit in the `war-components` layer, so utility CSS wins. */
  static override styles: CSSResultGroup = layered([
    WarAutocomplete.styles,
    comboBoxStyles,
  ]);

  constructor() {
    super();
    this.addEventListener('focusin', () => this.source?.focus());
    const baseKeydown = this.onKeydown;
    this.onKeydown = (event) => {
      if (!this.handleKey(event)) baseKeydown(event);
    };
    const baseFocusout = this.onFocusout;
    this.onFocusout = (event) => {
      if (this.renderRoot.contains(event.relatedTarget as Node | null)) return;
      this.focused = false;
      this.expanded = false;
      this.touchedFlag = true;
      if (this.multiple && this.blurBehavior === 'commit' && this.creatable)
        this.createFrom(this.model.inputValue);
      baseFocusout(event);
      if (this.validateOn === 'blur') this.showErrors = true;
      this.requestUpdate();
    };
    this.addEventListener('invalid', () => {
      this.showErrors = true;
    });
    this.addEventListener('paste', (event) => this.handlePaste(event));
    this.addEventListener('focusin', () => {
      this.focused = true;
      if (this.openOnFocus) this.setOpen(true);
    });
    this.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowUp' && event.altKey) this.setOpen(false);
    });
  }
}

defineWarElement('combo-box', WarComboBox);

export type {
  WarComboBoxColumn,
  WarComboBoxFilterMode,
  WarComboBoxPredicate,
  WarComboBoxRow,
  WarComboBoxSourceOptions,
};
