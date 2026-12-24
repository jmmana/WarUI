import { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import type { MultiSelectOptionsInput } from './ms-options.js';
import { MultiSelectAsyncRunner, type MultiSelectAsyncValidator, type MultiSelectErrorDetail, type MultiSelectIssue, type MultiSelectValidateOn, type MultiSelectValidator } from './ms-validation.js';
import type { PropertyDeclarations } from 'lit';
import { defaultTrueConverter } from '../../base/converters.js';
import { MultiSelectBaseVirtualScroll } from './multi-select-base-virtual-scroll.js';

export class MultiSelectPropsValueValidation extends MultiSelectBaseVirtualScroll {
  static override properties: PropertyDeclarations = {
    options: { attribute: false },
    value: { attribute: false },
    placeholder: { reflect: true },
    label: { reflect: true },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    validateOn: { attribute: 'validate-on' },
    revalidateOn: { attribute: 'revalidate-on' },
    showErrors: { type: Boolean, attribute: 'show-errors' },
    errorPlacement: { attribute: 'error-placement' },
    errorTemplate: { attribute: false },
    maxBehavior: { attribute: 'max-behavior' },
    asyncDebounce: { type: Number, attribute: 'async-debounce' },
    serverErrorClearOn: { attribute: 'server-error-clear-on' },
    errorSummaryId: { attribute: 'error-summary-id' },
    scrollIntoViewOnInvalid: { attribute: 'scroll-into-view-on-invalid' },
    submitValue: { attribute: false },
    allowOrphans: { attribute: 'allow-orphans', converter: defaultTrueConverter },
    restoreState: { attribute: 'restore-state', converter: defaultTrueConverter },
    isFormDisabled: { state: true },
    errorMessages: { attribute: false },
    validators: { attribute: false },
    validateDeps: { attribute: false },
    siblings: { attribute: false },
    asyncValidators: { attribute: false },
    maxSelected: { type: Number, attribute: 'max-selected' },
    minSelected: { type: Number, attribute: 'min-selected' },
    textField: { attribute: 'text-field' },
    valueField: { attribute: 'value-field' },
    descriptionField: { attribute: 'description-field' },
    disabledField: { attribute: 'disabled-field' },
    match: { reflect: true },
    ignoreDiacritics: { type: Boolean, attribute: 'ignore-diacritics' },
    closeOnSelect: { type: Boolean, attribute: 'close-on-select' },
    hideSelected: { type: Boolean, attribute: 'hide-selected' },
    serializeMode: { attribute: 'serialize-mode' },
    delimiter: {},
    noResultsText: { attribute: 'no-results-text' },
    groupBy: { attribute: 'group-by' },
    highlight: { type: Boolean },
    virtualScroll: { type: Boolean, attribute: 'virtual-scroll' },
    itemHeight: { type: Number, attribute: 'item-height' },
    estimatedOptionHeight: {
      type: Number,
      attribute: 'estimated-option-height',
    },
    measureOptions: { type: Boolean, attribute: 'measure-options' },
    listHeight: { type: Number, attribute: 'list-height' },
  };

  declare options: readonly unknown[] | MultiSelectOptionsInput;

  /** Context handed to an options factory (F16). */
  optionsContext: Record<string, unknown> = {};

  declare value: readonly unknown[];

  declare placeholder: string;

  declare label: string;

  declare name: string;

  declare disabled: boolean;

  declare readonly: boolean;

  declare required: boolean;

  /** When errors first become visible: change, blur or submit. */
  declare validateOn: MultiSelectValidateOn;

  /** When errors update once shown. */
  declare revalidateOn: MultiSelectValidateOn;

  declare showErrors: boolean;

  declare errorPlacement: 'below' | 'tooltip' | 'none';

  /** Replaces the built-in error block, for example to add an icon. */
  declare errorTemplate:
    | ((issues: readonly MultiSelectIssue[], detail?: MultiSelectErrorDetail) => unknown)
    | undefined;

  /** At maxSelected: `block` disables the other options, `flag` accepts and reports. */
  declare maxBehavior: 'block' | 'flag' | undefined;

  /** Milliseconds to wait before the async validators run. */
  declare asyncDebounce: number;

  /** When server errors go away. */
  declare serverErrorClearOn: 'change' | 'submit' | 'manual';

  /** Element that receives focus on a failed submit, instead of the field. */
  declare errorSummaryId: string | undefined;

  /** Scroll behavior that brings the invalid field into view. */
  declare scrollIntoViewOnInvalid: ScrollBehavior | 'none' | undefined;

  /** Text submitted for one value; overrides valueField. */
  declare submitValue: ((item: unknown, value: unknown) => string) | undefined;

  /** When false, a value that is not among the options is an error. */
  declare allowOrphans: boolean;

  /** When false, the browser's form restoration is ignored. */
  declare restoreState: boolean;

  declare private isFormDisabled: boolean;

  /** Per-rule message overrides (required, min, max, orphan, or custom keys). */
  declare errorMessages: Record<string, string> | undefined;

  declare validators: MultiSelectValidator[];

  /** Outside values the validators read; a change re-runs them (A15-F15). */
  declare validateDeps: readonly unknown[] | undefined;

  /** Sibling form values handed to validators, merged over the form's own. */
  declare siblings: Readonly<Record<string, unknown>> | undefined;

  declare asyncValidators: MultiSelectAsyncValidator[];

  touched = false;

  private submitted = false;

  private shownError = false;

  private serverIssues: MultiSelectIssue[] = [];

  private asyncIssues: MultiSelectIssue[] = [];

  private readonly asyncRunner = new MultiSelectAsyncRunner();

  declare maxSelected: number | undefined;

  declare minSelected: number | undefined;

  declare textField: string | undefined;

  declare valueField: string | undefined;

  declare descriptionField: string | undefined;

  declare disabledField: string | undefined;

  declare match: import('@warlockcode/warui-core').SearchStrategy;

  declare ignoreDiacritics: boolean;

  declare closeOnSelect: boolean;

  declare hideSelected: boolean;

  declare serializeMode: import('@warlockcode/warui-core').MultiSerializeMode;

  declare delimiter: string;

  declare noResultsText: string;

  declare groupBy:
    string | ((item: unknown) => string | null | undefined) | undefined;

  declare highlight: boolean;

  declare virtualScroll: boolean;

  declare itemHeight: number;

  /** Row height assumed before a row is measured; defaults to itemHeight (A09-F25). */
  declare estimatedOptionHeight: number | undefined;

  /** Measure rendered rows so variable-height options virtualize without jumps. */
  declare measureOptions: boolean;

  private axisCache: { key: string; axis: VirtualAxis } | undefined;

  declare listHeight: number;

  constructor() {
    super();
    this.options = [];
    this.value = [];
    this.placeholder = '';
    this.label = '';
    this.name = '';
    this.disabled = false;
    this.readonly = false;
    this.required = false;
    this.validateOn = 'change';
    this.revalidateOn = 'change';
    this.showErrors = true;
    this.errorPlacement = 'below';
    this.errorTemplate = undefined;
    this.maxBehavior = undefined;
    this.asyncDebounce = 0;
    this.serverErrorClearOn = 'change';
    this.errorSummaryId = undefined;
    this.scrollIntoViewOnInvalid = undefined;
    this.submitValue = undefined;
    this.allowOrphans = true;
    this.restoreState = true;
    this.isFormDisabled = false;
    this.errorMessages = undefined;
    this.validators = [];
    this.validateDeps = undefined;
    this.siblings = undefined;
    this.asyncValidators = [];
    this.maxSelected = undefined;
    this.minSelected = undefined;
    this.match = 'substring';
    this.ignoreDiacritics = false;
    this.closeOnSelect = false;
    this.hideSelected = false;
    this.serializeMode = 'multiple';
    this.delimiter = ',';
    this.noResultsText = 'No results';
    this.groupBy = undefined;
    this.highlight = false;
    this.virtualScroll = false;
    this.itemHeight = 32;
    this.estimatedOptionHeight = undefined;
    this.measureOptions = false;
    this.listHeight = 320;
  }
}
