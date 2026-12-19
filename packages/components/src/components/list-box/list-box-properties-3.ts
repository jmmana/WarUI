import { type WarListBoxInput } from './list-box-model.js';
import { type WarListBoxAction, type WarListBoxRule, type WarListBoxPreset, type WarListBoxNumberFormat, type WarListBoxDateFormat } from './list-box-types.js';
import { type PropertyDeclarations } from 'lit';
import { ListBoxProperties2 } from './list-box-properties-2.js';

/** Reactive properties group 3 of the list-box. */
export class ListBoxProperties3 extends ListBoxProperties2 {
  static override properties: PropertyDeclarations = {
    cascade: { type: Boolean },
    pageSize: { type: Number, attribute: 'page-size' },
    totalCount: { type: Number, attribute: 'total-count' },
    loadMore: { attribute: false },
    clipboard: { type: Boolean },
    pasteFormat: { attribute: 'paste-format' },
    actions: { type: Array },
    height: {},
    visibleRows: { type: Number, attribute: 'visible-rows' },
    scrollToSelected: { type: Boolean, attribute: 'scroll-to-selected' },
    virtual: { type: Boolean },
    itemHeight: { type: Number, attribute: 'item-height' },
    buffer: { type: Number },
    name: {},
    required: { type: Boolean },
    invalid: { type: Boolean, reflect: true },
    validate: { attribute: false },
    controlled: { type: Boolean },
    label: {},
    hint: {},
    mobile: {},
    mode: { reflect: true },
    preset: { reflect: true },
    avatarField: { attribute: 'avatar-field' },
    colorField: { attribute: 'color-field' },
    creatable: { type: Boolean },
    timeZone: { attribute: 'time-zone' },
    locale: {},
    messages: { type: Object },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    calendar: {},
    numberingSystem: { attribute: 'numbering-system' },
    currency: {},
    unit: {},
  };

  declare cascade: boolean;

  declare pageSize: number;

  declare totalCount: number | null;

  declare loadMore:
    ((offset: number) => Promise<readonly WarListBoxInput[]>) | null;

  declare clipboard: boolean;

  declare pasteFormat: 'text' | 'value';

  declare actions: readonly WarListBoxAction[] | null;

  declare height: string;

  declare visibleRows: number | null;

  declare scrollToSelected: boolean;

  declare virtual: boolean;

  declare itemHeight: number;

  declare buffer: number;

  declare name: string;

  declare required: boolean;

  declare invalid: boolean;

  declare validate: WarListBoxRule | null;

  declare controlled: boolean;

  declare label: string;

  declare hint: string;

  declare mobile: 'auto' | 'native' | 'list';

  declare mode: 'select' | 'navigate' | 'menu';

  declare preset: WarListBoxPreset;

  declare avatarField: string;

  declare colorField: string;

  declare creatable: boolean;

  declare timeZone: string;

  declare locale: string;

  declare messages: Record<string, string> | null;

  declare numberFormat: WarListBoxNumberFormat | null;

  declare dateFormat: WarListBoxDateFormat | null;

  declare calendar: string;

  declare numberingSystem: string;

  declare currency: string;

  declare unit: string;

  constructor() {
    super();
    this.cascade = false;
    this.pageSize = 0;
    this.totalCount = null;
    this.loadMore = null;
    this.clipboard = false;
    this.pasteFormat = 'text';
    this.actions = null;
    this.height = '';
    this.visibleRows = null;
    this.scrollToSelected = this.virtual = false;
    this.itemHeight = 36;
    this.buffer = 5;
    this.name = this.label = this.hint = '';
    this.required = this.invalid = this.controlled = false;
    this.validate = null;
    this.mobile = 'list';
    this.mode = 'select';
    this.preset = '';
    this.avatarField = 'avatar';
    this.colorField = 'color';
    this.creatable = false;
    this.timeZone = this.locale = this.calendar = '';
    this.messages = this.numberFormat = this.dateFormat = null;
    this.numberingSystem = this.currency = this.unit = '';
  }
}
