import type { WarInPlaceEditorType, WarInPlaceEditorOption } from './in-place-editor-model.js';
import { InPlaceEditorBaseFieldProperties } from './in-place-editor-base-field-properties.js';

/** Value, mode, key and permission properties of the in-place editor. */
export abstract class InPlaceEditorBaseValueProperties extends InPlaceEditorBaseFieldProperties {
  static override properties = {
    ...InPlaceEditorBaseFieldProperties.properties,
    value: {},

    type: { reflect: true },

    editing: { type: Boolean, reflect: true },

    defaultEditing: { type: Boolean, attribute: 'default-editing' },

    trigger: { reflect: true },

    onBlur: { attribute: 'on-blur' },

    saveKeys: { attribute: false },

    cancelKeys: { attribute: false },

    readOnly: { type: Boolean, attribute: 'read-only', reflect: true },

    disabled: { type: Boolean, reflect: true },

    disabledReason: { attribute: 'disabled-reason' },

    permissions: { attribute: false },

    canEdit: { attribute: false },

    group: {},

    exclusive: { type: Boolean },

    animation: {},

    duration: { type: Number },

    selectOnStart: { attribute: 'select-on-start' },

    hint: {},

    showIcon: { type: Boolean, attribute: 'show-icon' },

    emptyText: { attribute: 'empty-text' },

    placeholder: {},

    options: { attribute: false },

    multiple: { type: Boolean },

    maxLength: { type: Number, attribute: 'max-length' },

    minLength: { type: Number, attribute: 'min-length' },

    trim: { type: Boolean },

    rows: { type: Number },

    autosize: { type: Boolean },

    min: { type: Number },

    max: { type: Number },

    step: { type: Number },

    required: { type: Boolean },

    pattern: {},

    name: {},

    form: {},
  };



  declare value: unknown;

  declare type: WarInPlaceEditorType;

  declare editing: boolean;

  declare defaultEditing: boolean;

  declare trigger: 'click' | 'dblclick' | 'focus' | 'hover' | 'icon' | 'manual';

  declare onBlur: 'save' | 'cancel' | 'ignore';

  declare saveKeys: string[];

  declare cancelKeys: string[];

  declare readOnly: boolean;

  declare disabled: boolean;

  declare disabledReason: string;

  declare permissions: string[] | null;

  declare canEdit: ((value: unknown) => boolean) | null;

  declare group: string;

  declare exclusive: boolean;

  declare animation: 'none' | 'fade';

  declare duration: number;

  declare selectOnStart: 'all' | 'end' | 'start' | 'none';

  declare hint: string;

  declare showIcon: boolean;

  declare emptyText: string;

  declare placeholder: string;

  declare options: WarInPlaceEditorOption[];

  declare multiple: boolean;

  declare maxLength: number | undefined;

  declare minLength: number | undefined;

  declare trim: boolean;

  declare rows: number;

  declare autosize: boolean;

  declare min: number | undefined;

  declare max: number | undefined;

  declare step: number | undefined;

  declare required: boolean;

  declare pattern: string;

  declare name: string;

  declare form: string;

  /** Sets the value and editing properties to their defaults. */
  constructor() {
    super();
    this.value = '';
    this.type = 'text';
    this.editing = false;
    this.defaultEditing = false;
    this.trigger = 'click';
    this.onBlur = 'save';
    this.saveKeys = ['Enter'];
    this.cancelKeys = ['Escape'];
    this.readOnly = false;
    this.disabled = false;
    this.disabledReason = '';
    this.permissions = null;
    this.canEdit = null;
    this.group = '';
    this.exclusive = false;
    this.animation = 'none';
    this.duration = 150;
    this.selectOnStart = 'all';
    this.hint = '';
    this.showIcon = false;
    this.emptyText = '';
    this.placeholder = '';
    this.options = [];
    this.multiple = false;
    this.maxLength = undefined;
    this.minLength = undefined;
    this.trim = false;
    this.rows = 3;
    this.autosize = false;
    this.min = undefined;
    this.max = undefined;
    this.step = undefined;
    this.required = false;
    this.pattern = '';
    this.name = '';
    this.form = '';
  }

}
