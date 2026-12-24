import { MultiSelectPropsForms } from './multi-select-props-forms.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { defineFeatures } from '../../base/features.js';
import { MULTI_SELECT_CORE_STYLES } from './multi-select-styles-core.js';
import { MULTI_SELECT_LAYOUT_STYLES } from './multi-select-styles-layout.js';
import { MULTI_SELECT_STATES_STYLES } from './multi-select-styles-states.js';
import { MultiSelectPropsValueValidation } from './multi-select-props-value-validation.js';
import { MultiSelectPropsSourceTagsFilter } from './multi-select-props-source-tags-filter.js';
import { MultiSelectPropsCreateTouchPaging } from './multi-select-props-create-touch-paging.js';
import { MultiSelectPropsAppearanceMessagesPerf } from './multi-select-props-appearance-messages-perf.js';
import { MultiSelectPropsMobileSheet } from './multi-select-props-mobile-sheet.js';
import { MultiSelectPropsKeyboardLimits } from './multi-select-props-keyboard-limits.js';
import { MultiSelectPropsCreateGroupsTree } from './multi-select-props-create-groups-tree.js';
import { MultiSelectPropsTemplatesGestures } from './multi-select-props-templates-gestures.js';
import { MultiSelectPropsRuntimeState } from './multi-select-props-runtime-state.js';
import { ensureLoaded } from './multi-select-data-source.js';


/**
 * Select that holds several values, shown as removable chips, with a searchable listbox.
 * @tag war-multi-select
 * @attr {string} placeholder - Placeholder of the search input.
 * @attr {string} label - Accessible name of the control.
 * @attr {string} name - Form field name; one entry is submitted per value.
 * @attr {boolean} disabled - Disable the control.
 * @attr {boolean} readonly - Show the values but block changes.
 * @attr {boolean} required - At least one value is needed to be valid.
 * @attr {number} max-selected - Maximum number of values.
 * @attr {number} min-selected - Values the user cannot remove below.
 * @attr {string} text-field - Field of an option object used as its label.
 * @attr {string} value-field - Field of an option object used as its value.
 * @attr {string} description-field - Field used as secondary text.
 * @attr {string} disabled-field - Field that disables an option.
 * @attr {string} match - Matching strategy: substring, tokens, wordStart or fuzzy.
 * @attr {boolean} ignore-diacritics - Match "cafe" with "café".
 * @attr {boolean} close-on-select - Close the list after each choice.
 * @attr {boolean} hide-selected - Remove selected options from the list.
 * @attr {string} serialize-mode - Form encoding: multiple, delimited or json.
 * @attr {string} delimiter - Separator for the delimited encoding.
 * @attr {string} no-results-text - Text shown when nothing matches.
 * @attr {boolean} allow-create - Enter or comma turns the typed text into a new value.
 * @fires {CustomEvent<{value: string}>} war-create - A value was created from typed text.
 * @attr {boolean} select-all - Show a button that selects or clears every visible option.
 * @attr {string} select-all-text - Label of the select-all button.
 * @attr {string} clear-all-text - Label of the button when everything visible is selected.
 * @attr {string} group-by - Option field that names each option's group.
 * @attr {boolean} virtual-scroll - Render only the visible options (fixed height rows) so very long lists stay fast.
 * @attr {number} item-height - Height in pixels of each option when `virtual-scroll` is set. Default 32.
 * @attr {number} list-height - Height in pixels of the list when `virtual-scroll` is set. Default 320.
 * @attr {number} overscan - Extra options rendered above and below the visible ones. Default 5.
 * @fires {CustomEvent<{startIndex: number, endIndex: number}>} war-virtual-range - The rendered window changed (end is exclusive).
 * @attr {boolean} highlight - Mark the part of each option label that matches the typed text.
 * @attr {number} debounce - Milliseconds to wait after typing before calling `dataSource`.
 * @attr {string} loading-text - Text shown while `dataSource` is loading.
 * @attr {string} error-text - Text shown when `dataSource` fails.
 * @fires {CustomEvent<{value: unknown[], added: unknown[], removed: unknown[], reason: string}>} war-change - The selection changed.
 * @fires {CustomEvent<{text: string}>} war-input - The search text changed.
 * @fires {CustomEvent<{kind: string, limit: number}>} war-limit - A limit blocked a change.
 * @fires {CustomEvent<{value: unknown[]}>} war-validationstart - The async validators started.
 * @fires {CustomEvent<{value: unknown[], errors: unknown[]}>} war-validationend - The async validators answered.
 * @fires {CustomEvent<{action: string, key: string}>} war-before-key-action - A keyboard action is about to run; cancelable.
 * @fires {CustomEvent<{id: unknown, loading: boolean}>} war-node-loading - A lazy tree node started or finished loading its children.
 * @fires {CustomEvent<{id: unknown, error: unknown}>} war-load-error - Loading the children of a node failed.
 * @fires {CustomEvent<void>} war-open - The list opened.
 * @fires {CustomEvent<void>} war-close - The list closed.
 * @attr {number} max-tag-count - Show at most this many chips; the rest collapse into a "+n more" button.
 * @attr {string} overflow-text - Text of the overflow button; `{n}` is the hidden count. Default "+{n} more".
 * @attr {string} tag-overflow - Chip layout: wrap (default), scroll or collapse (fewer chips while unfocused).
 * @attr {string} tag-variant - Chip look: filled, outlined or soft.
 * @attr {string} tag-size - Chip size: sm, md or lg.
 * @attr {string} tag-shape - Chip shape: rounded, pill or square.
 * @attr {string} tag-color - Chip colour: primary, success, warning, danger or info.
 * @attr {string} display-mode - How the selection shows: tags, text or count.
 * @attr {string} count-text - Text of the count mode; `{n}` is the number selected. Default "{n} selected".
 * @attr {string} locked-field - Option field that makes a value impossible to remove.
 * @attr {boolean} clearable - Show a button that clears every removable chip.
 * @attr {boolean} reorderable - Chips can be dragged to change their order.
 * @attr {boolean} collapsible-groups - Group headers fold their options.
 * @attr {boolean} group-count - Show "selected/total" in each group header.
 * @fires {CustomEvent<{value: unknown, index: number}>} war-tag-remove - A chip is about to be removed; cancelable.
 * @fires {CustomEvent<{value: unknown, index: number}>} war-tag-click - A chip was clicked.
 * @fires {CustomEvent<{value: unknown[]}>} war-clear - The clear button was used.
 * @fires {CustomEvent<{from: number, to: number}>} war-reorder - A chip moved.
 * @csspart overflow - The "+n more" button.
 * @csspart summary - Text or count shown in the text and count modes.
 * @csspart clear - The clear button.
 * @csspart group-toggle - Button that folds a group.
 * @csspart group-badge - Selected count of a group.
 * @csspart base - Wrapper of chips and input.
 * @csspart chip - One selected value.
 * @csspart chip-label - Text of a chip.
 * @csspart chip-remove - Button that removes a chip.
 * @csspart input - Search input.
 * @csspart listbox - The popup list.
 * @csspart option - One option.
 * @csspart option-active - The highlighted option.
 * @csspart description - Secondary text of an option.
 * @csspart empty - The no-results row.
 * @csspart bulk - The select-all / clear-all button.
 * @csspart match - The highlighted part of an option label.
 * @csspart group - Wrapper of one group of options.
 * @csspart group-label - Heading of a group.
 * @csspart pending - The "Checking…" text while async validators run.
 * @csspart limit-hint - The "2 of 2 selected" text under `max-behavior="block"`.
 * @csspart status - Visually hidden live region.
 * @cssprop --war-multi-select-max-height - Height of the popup before it scrolls.
 */
export class WarMultiSelect extends MultiSelectPropsForms {
  static readonly formAssociated = true;

  static override properties = {
    ...MultiSelectPropsValueValidation.properties,
    ...MultiSelectPropsSourceTagsFilter.properties,
    ...MultiSelectPropsCreateTouchPaging.properties,
    ...MultiSelectPropsAppearanceMessagesPerf.properties,
    ...MultiSelectPropsMobileSheet.properties,
    ...MultiSelectPropsKeyboardLimits.properties,
    ...MultiSelectPropsCreateGroupsTree.properties,
    ...MultiSelectPropsTemplatesGestures.properties,
    ...MultiSelectPropsRuntimeState.properties,
  };

  /** Loaded when one of their properties is set; `multi-select/full` loads all. */
  static override features = defineFeatures({
    toolbar: {
      props: { toolbar: false },
      load: () => import('./features/toolbar.js'),
    },
    columns: {
      props: { panelLayout: 'list' },
      load: () => import('./features/columns.js'),
    },
    chips: {
      props: {
        reorderable: false,
        tagMenu: false,
        maxTagCount: undefined,
        tagOverflow: 'wrap',
        clearable: false,
        displayMode: 'tags',
      },
      load: () => import('./features/chips.js'),
    },
    errors: {
      props: {
        errorTemplate: undefined,
        errorPlacement: 'below',
        maxBehavior: undefined,
        showAllErrors: undefined,
        showCounter: undefined,
        allowOrphans: true,
      },
      load: () => import('./features/errors.js'),
    },
    forms: {
      props: { schemaAdapter: undefined, valueField: undefined, validateDeps: undefined },
      load: () => import('./features/forms.js'),
    },
    source: { props: {}, load: () => import('./features/source.js') },
    groupBy: {
      props: { groupBy: undefined },
      load: () => import('./features/group-by.js'),
    },
  });

  static override styles: CSSResultGroup = [
    WarElement.styles,
    MULTI_SELECT_CORE_STYLES,
    MULTI_SELECT_LAYOUT_STYLES,
    MULTI_SELECT_STATES_STYLES,
  ];

  /** Snapshot schema this build writes (A20-F17). */
  static readonly schemaVersion = 2;

  constructor() {
    super();
    this.addEventListener('focusin', () => ensureLoaded(getMultiSelectHost(this), 'focus'));
  }
}

export type { MultiSelectGroupHeaderContext, MultiSelectOptionContext } from './multi-select-types.js';

defineWarElement('multi-select', WarMultiSelect);
