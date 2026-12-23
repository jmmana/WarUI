import { listConverter } from './list-box-constants.js';
import { defaultTrueConverter } from '../../base/converters.js';
import { type WarListBoxInput, type WarListBoxItem } from './list-box-model.js';
import { type WarListBoxRule, type WarListBoxItemTemplate } from './list-box-types.js';
import { type PropertyDeclarations } from 'lit';
import { ListBoxBaseBehavior4 } from './list-box-base-behavior-4.js';

/** Reactive properties group 1 of the list-box. */
export class ListBoxProperties1 extends ListBoxBaseBehavior4 {
  static override properties: PropertyDeclarations = {
    items: { type: Array },
    valueField: { attribute: 'value-field' },
    textField: { attribute: 'text-field' },
    value: { converter: listConverter },
    multiple: { type: Boolean, reflect: true },
    allowDeselect: { type: Boolean, attribute: 'allow-deselect' },
    maxSelected: { type: Number, attribute: 'max-selected' },
    minSelected: { type: Number, attribute: 'min-selected' },
    selectionRule: { attribute: false },
    checkboxes: { type: Boolean },
    selectAllControl: { type: Boolean, attribute: 'select-all' },
    rangeSelect: {
      attribute: 'range-select',
      converter: defaultTrueConverter,
    },
    keymap: { type: Object },
    wrap: { type: Boolean },
    typeahead: { converter: defaultTrueConverter },
    typeaheadDelay: { type: Number, attribute: 'typeahead-delay' },
    activateOn: { attribute: 'activate-on' },
    hoverActivates: { type: Boolean, attribute: 'hover-activates' },
    showSummary: { type: Boolean, attribute: 'summary' },
    summaryTemplate: { attribute: false },
    groupField: { attribute: 'group-field' },
    groupTemplate: { attribute: false },
    itemTemplate: { attribute: false },
    highlight: {},
    matchStyle: { attribute: 'match-style' },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabled: { type: Boolean, reflect: true },
    disabledReason: { attribute: 'disabled-reason' },
    loading: { type: Boolean },
    error: {},
    emptyContent: { attribute: 'empty-content' },
    density: { reflect: true },
    size: { reflect: true },
    indicator: {},
  };

  declare items: readonly WarListBoxInput[];

  declare valueField: string;

  declare textField: string;

  declare value: string[];

  declare multiple: boolean;

  declare allowDeselect: boolean;

  declare maxSelected: number | null;

  declare minSelected: number;

  declare selectionRule: WarListBoxRule | null;

  declare checkboxes: boolean;

  declare selectAllControl: boolean;

  declare rangeSelect: boolean;

  declare keymap: Record<string, string> | null;

  declare wrap: boolean;

  declare typeahead: boolean;

  declare typeaheadDelay: number;

  declare activateOn: 'click' | 'dblclick';

  declare hoverActivates: boolean;

  declare showSummary: boolean;

  declare summaryTemplate:
    ((items: readonly WarListBoxItem[]) => string) | null;

  declare groupField: string;

  declare groupTemplate: ((name: string, count: number) => string) | null;

  declare itemTemplate: WarListBoxItemTemplate | null;

  declare highlight: string;

  declare matchStyle: 'mark' | 'bold' | 'underline';

  declare readOnly: boolean;

  declare disabled: boolean;

  declare disabledReason: string;

  declare loading: boolean;

  declare error: string;

  declare emptyContent: string;

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare size: 'sm' | 'md' | 'lg';

  declare indicator: 'check' | 'checkbox' | 'highlight';

  constructor() {
    super();
    this.items = [];
    this.valueField = 'value';
    this.textField = 'text';
    this.value = [];
    this.multiple = this.allowDeselect = false;
    this.maxSelected = null;
    this.minSelected = 0;
    this.selectionRule = null;
    this.checkboxes = this.selectAllControl = false;
    this.rangeSelect = true;
    this.keymap = null;
    this.wrap = false;
    this.typeahead = true;
    this.typeaheadDelay = 500;
    this.activateOn = 'dblclick';
    this.hoverActivates = this.showSummary = false;
    this.summaryTemplate = this.groupTemplate = null;
    this.groupField = this.highlight = '';
    this.itemTemplate = null;
    this.matchStyle = 'mark';
    this.readOnly = this.disabled = this.loading = false;
    this.disabledReason = this.error = this.emptyContent = '';
    this.density = 'comfortable';
    this.size = 'md';
    this.indicator = 'check';
  }
}
