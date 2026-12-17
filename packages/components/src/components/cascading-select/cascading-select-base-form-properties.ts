import { type CascadingNode, type CascadingSearchOptions } from './cascading-model.js';
import { type PropertyDeclarations } from 'lit';
import { CascadingSelectModelPropertiesBase } from './cascading-select-base-model-properties.js';

/** Declares the value, form and search properties of the cascading select. */
export class CascadingSelectFormPropertiesBase extends CascadingSelectModelPropertiesBase {
  static override properties: PropertyDeclarations = {
    separator: {},
    clearable: { type: Boolean },
    required: { type: Boolean, reflect: true },
    validators: { attribute: false },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    placeholder: {},
    label: {},
    size: { reflect: true },
    variant: { reflect: true },
    block: { type: Boolean, reflect: true },
    status: { reflect: true },
    statusMessage: { attribute: 'status-message' },
    showPath: {
      attribute: 'show-path',
      converter: (v: string | null) => v !== 'false',
    },
    displayMode: { attribute: 'display-mode' },
    displayRender: { attribute: false },
    formatPath: { attribute: false },
    levelFormat: { attribute: false },
    tagMode: { attribute: 'tag-mode' },
    maxTagCount: { attribute: 'max-tag-count' },
    truncate: { type: Boolean },
    wrap: { type: Boolean, reflect: true },
    maxLines: { type: Number, attribute: 'max-lines' },
    showSearch: { type: Boolean, attribute: 'show-search' },
    highlight: { type: Boolean },
    ignoreCase: {
      attribute: 'ignore-case',
      converter: (v: string | null) => v !== 'false',
    },
    ignoreAccents: {
      attribute: 'ignore-accents',
      converter: (v: string | null) => v !== 'false',
    },
    resultPath: {
      attribute: 'result-path',
      converter: (v: string | null) => v !== 'false',
    },
    resultSeparator: { attribute: 'result-separator' },
    filter: { attribute: false },
    fuzzy: { type: Boolean },
    searchFields: { attribute: false },
    searchLeavesOnly: { type: Boolean, attribute: 'search-leaves-only' },
    resultLimit: { type: Number, attribute: 'result-limit' },
    sortResults: { type: Boolean, attribute: 'sort-results' },
    typeAhead: {
      attribute: 'type-ahead',
      converter: (v: string | null) => v !== 'false',
    },
    typeAheadDelay: { type: Number, attribute: 'type-ahead-delay' },
    pageSize: { type: Number, attribute: 'page-size' },
    keepSearch: { type: Boolean, attribute: 'keep-search' },
    selectAllMatches: { type: Boolean, attribute: 'select-all-matches' },
    escapeBehavior: { attribute: 'escape-behavior' },
    enterBehavior: { attribute: 'enter-behavior' },
    keymap: { attribute: false },
    focusModel: { attribute: 'focus-model' },
    focusOnOpen: { attribute: 'focus-on-open' },
    returnFocus: { type: Boolean, attribute: 'return-focus' },
  };

  declare separator: string;

  declare clearable: boolean;

  declare required: boolean;

  declare validators:
    readonly ((value: unknown) => string | null | undefined)[] | undefined;

  declare name: string;

  declare disabled: boolean;

  declare readOnly: boolean;

  declare placeholder: string | undefined;

  declare label: string;

  declare size: string;

  declare variant: string;

  declare block: boolean;

  declare status: string;

  declare statusMessage: string;

  declare showPath: boolean;

  declare displayMode: 'path' | 'leaf';

  declare displayRender:
    ((labels: string[], nodes: CascadingNode[]) => string) | undefined;

  declare formatPath: ((labels: string[]) => string) | undefined;

  declare levelFormat: ((label: string, level: number) => string) | undefined;

  declare tagMode: 'path' | 'leaf' | 'text';

  declare maxTagCount: number | string | undefined;

  declare truncate: boolean;

  declare wrap: boolean;

  declare maxLines: number | undefined;

  declare showSearch: boolean;

  declare highlight: boolean;

  declare ignoreCase: boolean;

  declare ignoreAccents: boolean;

  declare resultPath: boolean;

  declare resultSeparator: string;

  declare filter: CascadingSearchOptions['filter'];

  declare fuzzy: boolean;

  declare searchFields: CascadingSearchOptions['fields'];

  declare searchLeavesOnly: boolean;

  declare resultLimit: number | undefined;

  declare sortResults: boolean;

  declare typeAhead: boolean;

  declare typeAheadDelay: number;

  declare pageSize: number;

  declare keepSearch: boolean;

  declare selectAllMatches: boolean;

  declare escapeBehavior: 'close' | 'back';

  declare enterBehavior: 'select' | 'expand';

  declare keymap: Record<string, string> | undefined;

  declare focusModel: 'descendant' | 'roving';

  declare focusOnOpen: 'search' | 'list' | 'field';

  declare returnFocus: boolean;

  constructor() {
    super();
    this.separator = '/';
    this.name = '';
    this.label = '';
    this.size = 'md';
    this.variant = 'outlined';
    this.status = '';
    this.statusMessage = '';
    this.showPath = true;
    this.displayMode = 'path';
    this.tagMode = 'path';
    this.ignoreCase = true;
    this.ignoreAccents = true;
    this.resultPath = true;
    this.resultSeparator = ' / ';
    this.typeAhead = true;
    this.typeAheadDelay = 600;
    this.pageSize = 10;
    this.escapeBehavior = 'close';
    this.enterBehavior = 'select';
    this.focusModel = 'descendant';
    this.focusOnOpen = 'list';
    this.returnFocus = true;
  }
}
