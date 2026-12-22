import type { WarSelectMessageOverrides } from './select-messages.js';
import type { PropertyDeclarations } from 'lit';
import { SelectElementState } from './select-element-state.js';


/** Variant, selection, tag, creation and virtual list properties of the select. */
export abstract class SelectElementSelection extends SelectElementState {
  static override properties: PropertyDeclarations = {
    messages: { attribute: false },
    variant: { reflect: true },
    status: { reflect: true },
    labelPosition: { attribute: 'label-position', reflect: true },
    fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
    floatingLabel: {
      type: Boolean,
      attribute: 'floating-label',
      reflect: true,
    },
    reserveMessage: {
      type: Boolean,
      attribute: 'reserve-message',
      reflect: true,
    },
    stickyGroups: { type: Boolean, attribute: 'sticky-groups', reflect: true },
    multiple: { type: Boolean, reflect: true },
    maxSelected: { type: Number, attribute: 'max-selected' },
    minSelected: { type: Number, attribute: 'min-selected' },
    selectAll: { type: Boolean, attribute: 'select-all' },
    groupSelect: { type: Boolean, attribute: 'group-select' },
    selectionBehavior: { attribute: 'selection-behavior' },
    optionLocked: { attribute: 'option-locked' },
    maxTags: { type: Number, attribute: 'max-tags' },
    overflowPopover: { type: Boolean, attribute: 'overflow-popover' },
    overflowOpen: { state: true },
    tagDisplay: { attribute: 'tag-display' },
    summaryThreshold: { type: Number, attribute: 'summary-threshold' },
    tagOrder: { attribute: 'tag-order' },
    tagLabel: { attribute: false },
    renderTag: { attribute: false },
    confirmSelection: { type: Boolean, attribute: 'confirm-selection' },
    creatable: { type: Boolean, reflect: true },
    freeText: { type: Boolean, attribute: 'free-text' },
    createdBadge: { attribute: 'created-badge' },
    createdGroup: { attribute: 'created-group' },
    createOnBlur: { type: Boolean, attribute: 'create-on-blur' },
    tokenSeparators: { attribute: 'token-separators' },
    canCreate: { attribute: false },
    createOption: { attribute: false },
    normalizeCreated: { attribute: false },
    validateCreated: { attribute: false },
    minCreateLength: { type: Number, attribute: 'min-create-length' },
    maxCreateLength: { type: Number, attribute: 'max-create-length' },
    virtual: { type: Boolean },
    virtualThreshold: { type: Number, attribute: 'virtual-threshold' },
    rowHeight: { type: Number, attribute: 'row-height' },
    overscan: { type: Number },
  };

  declare messages: WarSelectMessageOverrides;

  declare variant: 'outlined' | 'filled' | 'borderless';

  declare status: 'default' | 'warning' | 'success';

  declare labelPosition: 'top' | 'inline';

  declare fullWidth: boolean;

  /** The label sits in the field and floats up once there is a value or focus. */
  declare floatingLabel: boolean;

  /** Keeps room for the hint and error line so the layout does not jump. */
  declare reserveMessage: boolean;

  declare stickyGroups: boolean;

  /** Several values; `value` is then a list. */
  declare multiple: boolean;

  /** Most values that can be chosen; 0 means no limit. */
  declare maxSelected: number;

  /** Fewest values the user can keep. */
  declare minSelected: number;

  /** Shows a tri-state checkbox over the listed options. */
  declare selectAll: boolean;

  /** Group headings select their options. */
  declare groupSelect: boolean;

  /** With `replace`, a plain click keeps only that option and Ctrl or Cmd toggles. */
  declare selectionBehavior: 'toggle' | 'replace';

  /** Chosen options with this field cannot be removed. */
  declare optionLocked: string | ((option: unknown, index: number) => unknown);

  declare maxTags: number;

  /** `+N` opens a popover of the hidden chips instead of expanding. */
  declare overflowPopover: boolean;

  declare protected overflowOpen: boolean;

  declare tagDisplay: 'chips' | 'summary';

  /** Switches to the summary above this many values. */
  declare summaryThreshold: number;

  declare tagOrder:
    'selection' | 'list' | 'label' | ((a: unknown, b: unknown) => number);

  declare tagLabel: ((option: unknown, label: string) => string) | undefined;

  declare renderTag:
    | ((option: unknown, label: string, remove: () => void) => unknown)
    | undefined;

  /** Multiple choices apply with Done and are dropped by Cancel or Escape. */
  declare confirmSelection: boolean;

  declare creatable: boolean;

  /** The typed text becomes the value without being an option. */
  declare freeText: boolean;

  declare createOnBlur: boolean;

  /** Text shown beside options the user created. */
  declare createdBadge: string;

  /** Group heading that collects the options the user created. */
  declare createdGroup: string;

  /** Characters that end a new entry, for example `,;`. */
  declare tokenSeparators: string;

  declare canCreate: ((text: string) => boolean) | undefined;

  /** Builds the new option; may return a promise. */
  declare createOption: ((text: string) => unknown) | undefined;

  declare normalizeCreated: ((text: string) => string) | undefined;

  /** Returns an error message, possibly through a promise. */
  declare validateCreated:
    | ((
        text: string,
      ) => string | null | undefined | PromiseLike<string | null | undefined>)
    | undefined;

  declare minCreateLength: number;

  declare maxCreateLength: number;

  /** Renders only the visible rows of a list without groups. */
  declare virtual: boolean;

  /** Virtualises on its own above this many options. */
  declare virtualThreshold: number;

  declare rowHeight: number;

  declare overscan: number;

  /** Sets the appearance and message properties to their defaults. */
  constructor() {
    super();
    Object.assign(this, {
      messages: {},
      variant: 'outlined',
      status: 'default',
      labelPosition: 'top',
      fullWidth: false,
      floatingLabel: false,
      reserveMessage: false,
      stickyGroups: false,
      multiple: false,
      maxSelected: 0,
      minSelected: 0,
      selectAll: false,
      groupSelect: false,
      selectionBehavior: 'toggle',
      optionLocked: 'locked',
      maxTags: 0,
      overflowPopover: false,
      overflowOpen: false,
      tagDisplay: 'chips',
      summaryThreshold: 0,
      tagOrder: 'selection',
      confirmSelection: false,
      creatable: false,
      freeText: false,
      createOnBlur: false,
      createdBadge: '',
      createdGroup: '',
      tokenSeparators: '',
      minCreateLength: 0,
      maxCreateLength: 0,
      virtual: false,
      virtualThreshold: 0,
      rowHeight: 32,
      overscan: 4,
    });
  }
}
