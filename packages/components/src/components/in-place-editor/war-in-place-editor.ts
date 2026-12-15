import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import type * as Mask from './features/mask.js';
import type * as Units from './features/units.js';
import { provideFeature } from '../../base/features.js';
import { inPlaceEditorStyles } from './in-place-editor-styles.js';
import {
  inPlaceEditorCheckRules,
  inPlaceEditorCount,
  inPlaceEditorEquals,
  inPlaceEditorFormatDuration,
  inPlaceEditorFormatPairs,
  inPlaceEditorIsEmail,
  inPlaceEditorText,
  inPlaceEditorMaskSecret,
  inPlaceEditorMarkdown,
  inPlaceEditorNormalizeUrl,
  inPlaceEditorParseDuration,
  inPlaceEditorParseLocation,
  inPlaceEditorParsePairs,
  inPlaceEditorPseudo,
  inPlaceEditorSanitize,
  type WarInPlaceEditorOption,
  type WarInPlaceEditorRules,
  type WarInPlaceEditorType,
  type WarInPlaceEditorValidator,
} from './in-place-editor-model.js';

const groups = new Map<string, Set<WarInPlaceEditor>>();

const defaults: Record<string, string> = {
  empty: 'Click to edit',
  hint: 'Press Enter to edit',
  save: 'Save',
  cancel: 'Cancel',
  edit: 'Edit',
  saving: 'Saving...',
  saved: 'Saved',
  failed: 'Could not save',
  required: 'This field is required',
  pattern: 'The value has the wrong format',
  min: 'The value is too small',
  max: 'The value is too large',
  minLength: 'The value is too short',
  maxLength: 'The value is too long',
  email: 'Enter a valid email address',
  url: 'Enter a valid link',
  duration: 'Enter a duration such as 1h 30m',
  location: 'Enter latitude and longitude',
  confirm: 'Save this change?',
  conflict: 'Someone else changed this value',
  offline: 'Waiting to save',
  locked: 'Being edited by {name}',
  disabled: 'Editing is not available',
  undo: 'Undo',
  redo: 'Redo',
  reveal: 'Show',
  hide: 'Hide',
  editing: 'Editing {label}',
  stopped: 'Stopped editing {label}',
  count: '{count} of {max}',
  validating: 'Checking...',
  loadingOptions: 'Loading options...',
  invalid: 'Invalid value',
};

export interface WarInPlaceEditorSaveContext {
  signal: AbortSignal;
  version: number;
  previous: unknown;
}

export interface WarInPlaceEditorField {
  name: string;
  label?: string;
  type?: 'text' | 'number';
  required?: boolean;
}

export interface WarInPlaceEditorSnapshot {
  editing: boolean;
  value: unknown;
  draft: unknown;
  dirty: boolean;
  saving: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Shows a value as text and turns it into an editor in place.
 *
 * @tag war-in-place-editor
 * @fires war-editstart - Editing began.
 * @fires war-editend - Editing ended; detail has the reason.
 * @fires war-change - The saved value changed.
 * @fires war-input - The draft changed.
 * @fires war-beforesave - A save is about to start; cancelable.
 * @fires war-save - The value was saved.
 * @fires war-saveerror - A save failed.
 * @fires war-validate - Validation finished.
 * @fires war-undo - A change was undone or redone.
 * @fires war-conflict - The server version differs.
 * @fires war-editingchange - Request to change the editing state.
 * @slot display - Replaces the display content.
 * @slot editor - Replaces the built-in editor.
 * @slot empty - Shown when there is no value.
 * @slot tooltip - Content of the hover tip.
 * @csspart display - The display button.
 * @csspart editor - The editor field.
 * @csspart error - The error text.
 * @csspart buttons - The save and cancel buttons.
 */
export class WarInPlaceEditor extends WarKitElement {
  static readonly suffix = 'in-place-editor';

  /** Loaded when one of their properties is set; `in-place-editor/full` loads all. */
  static override features = {
    mask: {
      props: { mask: '', allowedChars: '' },
      load: () => import('./features/mask.js'),
    },
    /** Unit conversion; also loaded by the first call to `convertTo()`. */
    units: {
      props: { units: [] },
      load: () => import('./features/units.js'),
    },
  };

  static override styles = [WarKitElement.styles as never, inPlaceEditorStyles];

  static override properties = {
    ...WarKitElement.properties,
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
    formatValue: { attribute: false },
    parseValue: { attribute: false },
    displayTemplate: { attribute: false },
    truncate: { type: Boolean, reflect: true },
    inherit: { type: Boolean, reflect: true },
    autoWidth: { type: Boolean, attribute: 'auto-width' },
    minWidth: { type: Number, attribute: 'min-width' },
    showButtons: { type: Boolean, attribute: 'show-buttons' },
    buttonPosition: { attribute: 'button-position', reflect: true },
    saveLabel: { attribute: 'save-label' },
    cancelLabel: { attribute: 'cancel-label' },
    saveHandler: { attribute: false },
    saving: { type: Boolean, reflect: true },
    errorMessage: { attribute: 'error-message' },
    successFeedback: { attribute: 'success-feedback' },
    optimistic: { type: Boolean },
    skipUnchanged: { type: Boolean, attribute: 'skip-unchanged' },
    valueEquals: { attribute: false },
    undoWindow: { type: Number, attribute: 'undo-window' },
    confirm: { type: Boolean },
    confirmMessage: { attribute: 'confirm-message' },
    draftKey: { attribute: 'draft-key' },
    version: { type: Number },
    conflictHandler: { attribute: false },
    autoSave: { type: Boolean, attribute: 'auto-save' },
    autoSaveDelay: { type: Number, attribute: 'auto-save-delay' },
    offlineQueue: { type: Boolean, attribute: 'offline-queue' },
    mapResponse: { attribute: false },
    mapError: { attribute: false },
    validators: { attribute: false },
    asyncValidator: { attribute: false },
    validateOn: { attribute: 'validate-on' },
    errorPosition: { attribute: 'error-position' },
    blockInvalid: { type: Boolean, attribute: 'block-invalid' },
    focusOnError: { type: Boolean, attribute: 'focus-on-error' },
    mask: {},
    allowedChars: { attribute: 'allowed-chars' },
    warningRules: { attribute: false },
    relatedTo: { attribute: false },
    counter: { type: Boolean },
    countBy: { attribute: 'count-by' },
    fields: { attribute: false },
    combine: { attribute: false },
    protocols: { attribute: false },
    normalizeUrl: { type: Boolean, attribute: 'normalize-url' },
    units: { attribute: false },
    unitFactors: { attribute: false },
    reveal: { type: Boolean },
    maxItems: { type: Number, attribute: 'max-items' },
    maxTags: { type: Number, attribute: 'max-tags' },
    suggestions: { attribute: false },
    loadOptions: { attribute: false },
    debounce: { type: Number },
    sanitize: { type: Boolean },
    preview: { type: Boolean },
    previewTemplate: { attribute: false },
    cellMode: { type: Boolean, attribute: 'cell-mode' },
    commitOn: { attribute: 'commit-on' },
    moveOnSave: { attribute: 'move-on-save' },
    historyLimit: { type: Number, attribute: 'history-limit' },
    lockedBy: { attribute: 'locked-by' },
    presence: { attribute: false },
    tooltip: {},
    showOnFocus: { type: Boolean, attribute: 'show-on-focus' },
    ariaPosinset: { type: Number, attribute: 'aria-posinset' },
    ariaSetsize: { type: Number, attribute: 'aria-setsize' },
    registerForm: { attribute: false },
    online: { attribute: false },
    resizeMode: { attribute: 'resize-mode' },
    mentions: { attribute: false },
    triggerChars: { attribute: false },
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
  declare formatValue: ((value: unknown) => string) | null;
  declare parseValue: ((text: string) => unknown) | null;
  declare displayTemplate: ((value: unknown) => string) | null;
  declare truncate: boolean;
  declare inherit: boolean;
  declare autoWidth: boolean;
  declare minWidth: number;
  declare showButtons: boolean;
  declare buttonPosition: 'end' | 'below';
  declare saveLabel: string;
  declare cancelLabel: string;
  declare saveHandler:
    ((value: unknown, context: WarInPlaceEditorSaveContext) => unknown) | null;
  declare saving: boolean;
  declare errorMessage: string;
  declare successFeedback: 'none' | 'text' | 'flash';
  declare optimistic: boolean;
  declare skipUnchanged: boolean;
  declare valueEquals: ((a: unknown, b: unknown) => boolean) | null;
  declare undoWindow: number;
  declare confirm: boolean;
  declare confirmMessage: string;
  declare draftKey: string;
  declare version: number;
  declare conflictHandler:
    ((local: unknown, remote: unknown) => 'keep' | 'take' | 'merge') | null;
  declare autoSave: boolean;
  declare autoSaveDelay: number;
  declare offlineQueue: boolean;
  declare mapResponse: ((response: unknown) => unknown) | null;
  declare mapError: ((error: unknown) => string) | null;
  declare validators: WarInPlaceEditorValidator[];
  declare asyncValidator:
    ((value: unknown, signal: AbortSignal) => Promise<string | null>) | null;
  declare validateOn: 'input' | 'blur' | 'save';
  declare errorPosition: 'below' | 'above' | 'tooltip';
  declare blockInvalid: boolean;
  declare focusOnError: boolean;
  declare mask: string;
  declare allowedChars: string;
  declare warningRules: WarInPlaceEditorValidator[];
  declare relatedTo: (() => unknown) | null;
  declare counter: boolean;
  declare countBy: 'chars' | 'words';
  declare fields: WarInPlaceEditorField[];
  declare combine: ((values: Record<string, unknown>) => string) | null;
  declare protocols: string[];
  declare normalizeUrl: boolean;
  declare units: string[];
  declare unitFactors: Record<string, number>;
  declare reveal: boolean;
  declare maxItems: number | undefined;
  declare maxTags: number | undefined;
  declare suggestions: string[];
  declare loadOptions: ((query: string) => Promise<string[]>) | null;
  declare debounce: number;
  declare sanitize: boolean;
  declare preview: boolean;
  declare previewTemplate: ((draft: unknown) => string) | null;
  declare cellMode: boolean;
  declare commitOn: 'blur' | 'enter';
  declare moveOnSave: 'none' | 'next' | 'down';
  declare historyLimit: number;
  declare lockedBy: string;
  declare presence: string[];
  declare tooltip: string;
  declare showOnFocus: boolean;
  declare ariaPosinset: number;
  declare ariaSetsize: number;
  declare online: boolean | null;
  declare resizeMode: 'fluid' | 'fit' | 'fixed';
  declare mentions: string[];
  declare triggerChars: string[];
  declare registerForm: ((editor: HTMLElement) => void) | null;

  private draft: unknown = '';
  private errors: string[] = [];
  private warnings: string[] = [];
  private validating = false;
  private feedback = '';
  private revealed = false;
  private pendingSaves: unknown[] = [];
  private undoStack: unknown[] = [];
  private redoStack: unknown[] = [];
  private audit: { value: unknown; at: number }[] = [];
  private lastSaved: unknown;
  private lastAction: (() => void) | null = null;
  private hasConflict = false;
  private abort: AbortController | undefined;
  private lookup: string[] = [];
  private focusPending = false;
  private draftReady = false;
  private undoneAt = 0;
  private cleanups: (() => void)[] = [];
  private confirming = false;
  private seq = 0;
  /** The text of the last live message, for tests. */
  lastAnnouncement = '';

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
    this.formatValue = null;
    this.parseValue = null;
    this.displayTemplate = null;
    this.truncate = false;
    this.inherit = false;
    this.autoWidth = false;
    this.minWidth = 0;
    this.showButtons = false;
    this.buttonPosition = 'end';
    this.saveLabel = '';
    this.cancelLabel = '';
    this.saveHandler = null;
    this.saving = false;
    this.errorMessage = '';
    this.successFeedback = 'none';
    this.optimistic = false;
    this.skipUnchanged = true;
    this.valueEquals = null;
    this.undoWindow = 0;
    this.confirm = false;
    this.confirmMessage = '';
    this.draftKey = '';
    this.version = 0;
    this.conflictHandler = null;
    this.autoSave = false;
    this.autoSaveDelay = 800;
    this.offlineQueue = false;
    this.mapResponse = null;
    this.mapError = null;
    this.validators = [];
    this.asyncValidator = null;
    this.validateOn = 'save';
    this.errorPosition = 'below';
    this.blockInvalid = true;
    this.focusOnError = true;
    this.mask = '';
    this.allowedChars = '';
    this.warningRules = [];
    this.relatedTo = null;
    this.counter = false;
    this.countBy = 'chars';
    this.fields = [];
    this.combine = null;
    this.protocols = ['https', 'http'];
    this.normalizeUrl = false;
    this.units = [];
    this.unitFactors = {};
    this.reveal = false;
    this.maxItems = undefined;
    this.maxTags = undefined;
    this.suggestions = [];
    this.loadOptions = null;
    this.debounce = 200;
    this.sanitize = true;
    this.preview = false;
    this.previewTemplate = null;
    this.cellMode = false;
    this.commitOn = 'enter';
    this.moveOnSave = 'none';
    this.historyLimit = 20;
    this.lockedBy = '';
    this.presence = [];
    this.tooltip = '';
    this.showOnFocus = false;
    this.ariaPosinset = 0;
    this.ariaSetsize = 0;
    this.registerForm = null;
    this.online = null;
    this.resizeMode = 'fluid';
    this.mentions = [];
    this.triggerChars = ['@'];
  }

  // Messages ---------------------------------------------------------------

  /** A message of this element, looking at `messages` first. */
  msg(key: string, values: Record<string, string | number> = {}): string {
    let text = this.messages?.[key] ?? defaults[key] ?? key;
    text = text.replace(
      /\{(\w+), plural, one \{([^}]*)\} other \{([^}]*)\}\}/gu,
      (_, name: string, one: string, other: string) => {
        const n = Number(values[name] ?? 0);
        const form = new Intl.PluralRules(this.language).select(n);
        return (form === 'one' ? one : other).replaceAll('#', String(n));
      },
    );
    for (const [name, replacement] of Object.entries(values))
      text = text.replaceAll(`{${name}}`, inPlaceEditorText(replacement));
    return this.pseudoLocale ? inPlaceEditorPseudo(text) : text;
  }

  protected override get direction(): 'ltr' | 'rtl' {
    const declared = this.closest('[dir]')?.getAttribute('dir');
    return declared === 'rtl' || declared === 'ltr'
      ? declared
      : super.direction;
  }

  /** The states used for visual regression references. */
  static readonly referenceStates = [
    'display',
    'editing',
    'saving',
    'error',
    'disabled',
  ] as const;

  /** Puts the editor in one of the reference states. */
  applyReferenceState(
    name: (typeof WarInPlaceEditor.referenceStates)[number],
  ): void {
    if (this.editing) this.cancel();
    this.saving = false;
    this.disabled = false;
    this.errors = [];
    if (name === 'editing' || name === 'saving' || name === 'error')
      this.startEdit();
    if (name === 'saving') this.saving = true;
    if (name === 'error') this.errors = [this.msg('required')];
    if (name === 'disabled') this.disabled = true;
    this.requestUpdate();
  }

  /** Loads a value from a server model through `adapter`. */
  fromModel(source: unknown): void {
    this.value = this.adapter ? this.adapter(source as never) : source;
  }

  /** The value as a model object keyed by `name`. */
  toModel(): Record<string, unknown> {
    return { [this.name || 'value']: this.value };
  }

  /** Merges translated texts over the defaults. */
  setMessages(texts: Record<string, string>): void {
    this.messages = { ...this.messages, ...texts };
  }

  protected override get defaultKeys(): Record<string, string> {
    return {
      [this.saveKeys.join(' / ')]: this.msg('save'),
      [this.cancelKeys.join(' / ')]: this.msg('cancel'),
      'Enter / Space': this.msg('edit'),
    };
  }

  // Lifecycle ---------------------------------------------------------------

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.group) this.joinGroup();
    this.lastSaved = this.value;
    if (this.defaultEditing && !this.editing) this.editing = true;
    this.registerForm?.(this);
    const prefs = this.load<{ density?: string; truncate?: boolean } | null>(
      null,
    );
    if (prefs?.density)
      this.density = prefs.density as 'compact' | 'comfortable' | 'spacious';
    if (prefs?.truncate !== undefined) this.truncate = prefs.truncate;
    this.formOwner = this.closest('form');
    this.formOwner?.addEventListener('formdata', this.onFormData);
  }

  private formOwner: HTMLFormElement | null = null;

  private onFormData = (event: Event): void => {
    const data = (event as Event & { formData?: FormData }).formData;
    if (data) this.appendTo(data);
  };

  /** Adds the value under `name` to form data. */
  appendTo(data: FormData): void {
    if (this.name && !this.disabled)
      data.set(this.name, inPlaceEditorText(this.value));
  }

  /** True when the saved value passes the rules. */
  checkValidity(): boolean {
    return this.validate(this.value).length === 0;
  }

  /** Remembers density and truncation under `persist-key`. */
  savePreferences(): void {
    this.store({ density: this.density, truncate: this.truncate });
  }

  resetPreferences(): void {
    this.store(null);
    this.density = 'comfortable';
    this.truncate = false;
  }

  /** Adds an item to a list value without opening the editor. */
  addItem(item: string): boolean {
    const list = Array.isArray(this.value) ? [...(this.value as string[])] : [];
    if (this.maxItems !== undefined && list.length >= this.maxItems)
      return false;
    list.push(item);
    const previous = this.value;
    this.value = list;
    this.send('change', { value: list, previous });
    return true;
  }

  removeItem(index: number): void {
    const list = Array.isArray(this.value) ? [...(this.value as string[])] : [];
    const previous = this.value;
    list.splice(index, 1);
    this.value = list;
    this.send('change', { value: list, previous });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.leaveGroup();
    this.formOwner?.removeEventListener('formdata', this.onFormData);
    this.destroy();
  }

  /** Releases timers, requests and group membership. */
  destroy(): void {
    this.abort?.abort();
    this.cancelLater('autosave');
    this.cancelLater('lookup');
    for (const stop of this.cleanups.splice(0)) stop();
  }

  private joinGroup(): void {
    let set = groups.get(this.group);
    if (!set) groups.set(this.group, (set = new Set()));
    set.add(this);
  }

  private leaveGroup(): void {
    for (const [key, set] of groups) {
      set.delete(this);
      if (!set.size) groups.delete(key);
    }
  }

  private get isEqual(): (a: unknown, b: unknown) => boolean {
    return this.valueEquals ?? inPlaceEditorEquals;
  }

  /** Whether the user may start editing now. */
  get editable(): boolean {
    if (this.disabled || this.readOnly || this.lockedBy) return false;
    if (this.permissions && !this.permissions.includes('edit')) return false;
    if (this.canEdit && !this.canEdit(this.value)) return false;
    return true;
  }

  get dirty(): boolean {
    return !this.isEqual(this.draft, this.toDraft(this.value));
  }

  get currentDraft(): unknown {
    return this.draft;
  }

  get currentErrors(): string[] {
    return [...this.errors];
  }

  get currentWarnings(): string[] {
    return [...this.warnings];
  }

  get pending(): number {
    return this.pendingSaves.length;
  }

  getValue(): unknown {
    return this.value;
  }

  setValue(value: unknown): void {
    this.value = value;
  }

  getSnapshot(): WarInPlaceEditorSnapshot {
    return {
      editing: this.editing,
      value: this.value,
      draft: this.draft,
      dirty: this.dirty,
      saving: this.saving,
      errors: this.currentErrors,
      warnings: this.currentWarnings,
    };
  }

  getState(): string {
    return this.editing ? (this.saving ? 'saving' : 'editing') : 'display';
  }

  /** The last values that were saved, newest first. */
  get changeHistory(): { value: unknown; at: number }[] {
    return [...this.audit].reverse();
  }

  restoreVersion(index: number): void {
    const entry = this.changeHistory[index];
    if (entry) this.value = entry.value;
  }

  // Draft conversion ----------------------------------------------------------

  private toDraft(value: unknown): unknown {
    switch (this.type) {
      case 'boolean':
      case 'switch':
        return Boolean(value);
      case 'rating':
        return Number(value) || 0;
      case 'tags':
      case 'list':
        return Array.isArray(value) ? [...(value as unknown[])] : [];
      case 'select':
        return this.multiple
          ? Array.isArray(value)
            ? [...(value as unknown[])]
            : []
          : inPlaceEditorText(value ?? '');
      case 'keyvalue':
        return inPlaceEditorFormatPairs(
          (value as Record<string, unknown>) ?? {},
        );
      case 'compound':
        return { ...(value as Record<string, unknown> | null) };
      case 'duration':
        return typeof value === 'number'
          ? inPlaceEditorFormatDuration(value)
          : '';
      case 'location': {
        const point = value as { lat: number; lng: number } | null;
        return point ? `${point.lat}, ${point.lng}` : '';
      }
      case 'custom':
        return value;
      default:
        return this.formatValue
          ? this.formatValue(value)
          : inPlaceEditorText(value);
    }
  }

  private fromDraft(draft: unknown): unknown {
    switch (this.type) {
      case 'number': {
        const text = inPlaceEditorText(draft).trim();
        return text === '' ? null : Number(text);
      }
      case 'range':
        return Number(draft);
      case 'keyvalue':
        return inPlaceEditorParsePairs(inPlaceEditorText(draft));
      case 'duration':
        return inPlaceEditorParseDuration(inPlaceEditorText(draft));
      case 'location':
        return inPlaceEditorParseLocation(inPlaceEditorText(draft));
      case 'url':
        return this.normalizeUrl
          ? (inPlaceEditorNormalizeUrl(
              inPlaceEditorText(draft),
              this.protocols,
            ) ?? inPlaceEditorText(draft))
          : draft;
      case 'richtext':
        return this.sanitize
          ? inPlaceEditorSanitize(inPlaceEditorText(draft), this.ownerDocument)
          : draft;
      case 'text':
      case 'textarea':
      case 'email':
      case 'tel':
      case 'secret':
      case 'address':
      case 'autocomplete': {
        let text = inPlaceEditorText(draft);
        if (this.trim) text = text.trim();
        if (this.mask && this.unmaskValue)
          text = this.feature<typeof Mask>('mask')?.unmask(text) ?? text;
        return this.parseValue ? this.parseValue(text) : text;
      }
      default:
        return this.parseValue && typeof draft === 'string'
          ? this.parseValue(draft)
          : draft;
    }
  }

  /** Saves the value without the mask characters. */
  unmaskValue = false;

  // Triggers and lifecycle -----------------------------------------------------

  /** Starts editing; returns false when it is not allowed. */
  startEdit(): boolean {
    if (this.editing) return true;
    if (!this.editable) return false;
    if (this.group || this.exclusive)
      for (const peer of groups.get(this.group) ?? [])
        if (peer !== this && peer.editing) peer.finish('exclusive');
    if (!this.send('editingchange', { editing: true }, true)) return false;
    this.draft = this.readDraft(this.toDraft(this.value));
    this.errors = [];
    this.warnings = [];
    this.draftReady = true;
    this.editing = true;
    this.focusPending = true;
    this.send('editstart', { value: this.value });
    this.remember('editing');
    this.speak(this.msg('editing', { label: this.label }), 'normal');
    this.armDraftSync();
    return true;
  }

  private armDraftSync(): void {
    this.writeDraft(this.draft);
  }

  private get draftStorage(): Storage | undefined {
    return this.ownerDocument.defaultView?.localStorage;
  }

  private readDraft(fallback: unknown): unknown {
    if (!this.draftKey) return fallback;
    try {
      const raw = this.draftStorage?.getItem(`warui-draft:${this.draftKey}`);
      return raw ? (JSON.parse(raw) as unknown) : fallback;
    } catch {
      return fallback;
    }
  }

  private writeDraft(draft: unknown): void {
    if (!this.draftKey) return;
    try {
      const key = `warui-draft:${this.draftKey}`;
      if (draft === null) this.draftStorage?.removeItem(key);
      else this.draftStorage?.setItem(key, JSON.stringify(draft));
    } catch {
      // Storage can be full or blocked; the draft is then only in memory.
    }
  }

  /** Brings back a draft saved under `draft-key`. */
  restoreDraft(): void {
    this.draft = this.readDraft(this.draft);
    this.requestUpdate();
  }

  /** Ends editing without keeping the draft. */
  cancel(): void {
    if (!this.editing) return;
    this.finish('cancel');
  }

  private finish(reason: string): void {
    this.cancelLater('autosave');
    this.abort?.abort();
    this.draftReady = false;
    this.editing = false;
    this.errors = [];
    this.warnings = [];
    this.writeDraft(null);
    this.send('editend', { reason });
    this.remember('display');
    this.speak(this.msg('stopped', { label: this.label }), 'normal');
    this.requestUpdate();
    void this.updateComplete.then(() =>
      (
        this.shadowRoot?.querySelector('.display') as HTMLElement | null
      )?.focus(),
    );
  }

  /** Validates and saves the draft. Resolves to true when the value was kept. */
  async save(): Promise<boolean> {
    if (!this.editing || this.saving) return false;
    const next = this.fromDraft(this.draft);
    await this.runValidation(next);
    if (this.errors.length && this.blockInvalid) {
      if (this.focusOnError) this.focusField();
      this.send('validate', { errors: this.errors, valid: false });
      this.requestUpdate();
      return false;
    }
    if (this.skipUnchanged && this.isEqual(next, this.value)) {
      this.finish('unchanged');
      return true;
    }
    if (this.confirm && !this.confirming) {
      this.confirming = true;
      this.requestUpdate();
      return false;
    }
    this.confirming = false;
    if (!this.send('beforesave', { value: next, previous: this.value }, true))
      return false;
    return this.commit(next);
  }

  private async commit(next: unknown): Promise<boolean> {
    const previous = this.value;
    this.pushUndo(previous);
    this.lastAction = () => void this.commit(next);
    const online =
      this.online ?? this.ownerDocument.defaultView?.navigator.onLine;
    if (this.offlineQueue && online === false) {
      this.pendingSaves.push(next);
      this.value = next;
      this.finish('save');
      this.send('offline', { pending: this.pendingSaves.length });
      return true;
    }
    if (this.optimistic) {
      this.value = next;
      this.finish('save');
    }
    if (!this.saveHandler) {
      this.applySaved(next, previous);
      return true;
    }
    this.saving = true;
    this.errorMessage = '';
    this.speak(this.msg('saving'), 'minimal');
    this.abort = new AbortController();
    const mine = ++this.seq;
    try {
      const response = await this.saveHandler(next, {
        signal: this.abort.signal,
        version: this.version,
        previous,
      });
      if (mine !== this.seq) return false;
      const saved =
        this.mapResponse && response !== undefined
          ? this.mapResponse(response)
          : next;
      this.applySaved(saved === undefined ? next : saved, previous);
      return true;
    } catch (error) {
      if (mine !== this.seq) return false;
      this.saving = false;
      if (this.optimistic) {
        this.value = previous;
        this.send('rollback', { value: previous });
      }
      const message = this.mapError
        ? this.mapError(error)
        : error instanceof Error
          ? error.message
          : inPlaceEditorText(error);
      this.errorMessage = message || this.msg('failed');
      this.errors = [this.errorMessage];
      if (!this.editing && this.optimistic) {
        this.draftReady = true;
        this.editing = true;
        this.draft = this.toDraft(next);
      }
      this.send('saveerror', { error: message, value: next });
      this.speak(this.errorMessage, 'minimal');
      this.requestUpdate();
      return false;
    }
  }

  private applySaved(saved: unknown, previous: unknown): void {
    this.saving = false;
    this.value = saved;
    this.lastSaved = saved;
    this.audit.push({
      value: saved,
      at: this.clock ? this.clock() : Date.now(),
    });
    if (this.audit.length > this.historyLimit) this.audit.shift();
    this.version += 1;
    this.errors = [];
    if (this.successFeedback !== 'none') this.feedback = this.msg('saved');
    this.send('change', { value: saved, previous });
    this.send('save', { value: saved });
    if (this.editing) this.finish('save');
    if (this.cellMode && this.moveOnSave !== 'none')
      this.send('move', { to: this.moveOnSave });
    this.speak(this.msg('saved'), 'minimal');
    if (this.successFeedback !== 'none')
      this.later(
        'feedback',
        () => {
          this.feedback = '';
          this.requestUpdate();
        },
        1500,
      );
    this.requestUpdate();
  }

  /** Saves the pending offline changes in order. */
  async flush(): Promise<void> {
    const queue = this.pendingSaves.splice(0);
    for (const [index, value] of queue.entries()) {
      try {
        if (this.saveHandler)
          await this.saveHandler(value, {
            signal: new AbortController().signal,
            version: this.version,
            previous: this.lastSaved,
          });
        this.lastSaved = value;
        this.send('save', { value });
      } catch (error) {
        this.pendingSaves.unshift(...queue.slice(index));
        this.errorMessage =
          error instanceof Error ? error.message : this.msg('failed');
        this.send('saveerror', { error: this.errorMessage, value });
        break;
      }
    }
    this.requestUpdate();
  }

  override retry(): void {
    super.retry();
    this.errorMessage = '';
    this.errors = [];
    const again = this.lastAction;
    if (again) again();
    else this.requestUpdate();
  }

  reset(): void {
    this.draft = this.toDraft(this.lastSaved ?? this.value);
    this.errors = [];
    this.warnings = [];
    this.errorMessage = '';
    this.requestUpdate();
  }

  get lastSavedValue(): unknown {
    return this.lastSaved;
  }

  // Undo ----------------------------------------------------------------------

  private pushUndo(previous: unknown): void {
    this.undoStack.push(previous);
    this.undoneAt = this.clock ? this.clock() : Date.now();
    this.redoStack = [];
    if (this.undoStack.length > this.historyLimit) this.undoStack.shift();
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  undo(): boolean {
    if (!this.undoStack.length) return false;
    const now = this.clock ? this.clock() : Date.now();
    if (this.undoWindow && now - this.undoneAt > this.undoWindow) return false;
    this.redoStack.push(this.value);
    this.value = this.undoStack.pop();
    this.send('undo', { value: this.value, redo: false });
    return true;
  }

  redo(): boolean {
    if (!this.redoStack.length) return false;
    this.undoStack.push(this.value);
    this.value = this.redoStack.pop();
    this.send('undo', { value: this.value, redo: true });
    return true;
  }

  // Conflicts -------------------------------------------------------------------

  /** Called when the server reports another version. */
  reportRemote(
    remote: unknown,
    version: number,
  ): 'keep' | 'take' | 'merge' | 'none' {
    if (version === this.version) return 'none';
    this.hasConflict = true;
    this.send('conflict', { local: this.draft, remote, version });
    const choice = this.conflictHandler?.(this.draft, remote) ?? 'keep';
    if (choice === 'take') {
      this.value = remote;
      this.draft = this.toDraft(remote);
      this.version = version;
      this.hasConflict = false;
    }
    this.requestUpdate();
    return choice;
  }

  get conflict(): boolean {
    return this.hasConflict;
  }

  // Validation -------------------------------------------------------------------

  private get rules(): WarInPlaceEditorRules {
    return {
      required: this.required,
      pattern: this.pattern || undefined,
      min: this.min,
      max: this.max,
      minLength: this.minLength,
      maxLength: this.maxLength,
    };
  }

  /** Runs every rule on a value and returns the messages. */
  validate(value: unknown = this.fromDraft(this.draft)): string[] {
    const errors: string[] = [];
    if (
      this.type === 'duration' &&
      value === null &&
      inPlaceEditorText(this.draft)
    )
      errors.push(this.msg('duration'));
    if (
      this.type === 'location' &&
      value === null &&
      inPlaceEditorText(this.draft)
    )
      errors.push(this.msg('location'));
    if (value === null && !this.required && !errors.length) return errors;
    const subject =
      this.type === 'number' || this.type === 'range'
        ? value
        : typeof value === 'string' || Array.isArray(value)
          ? value
          : value;
    for (const key of inPlaceEditorCheckRules(subject, this.rules))
      errors.push(this.msg(key));
    if (
      this.type === 'email' &&
      value &&
      !inPlaceEditorIsEmail(inPlaceEditorText(value))
    )
      errors.push(this.msg('email'));
    if (
      this.type === 'url' &&
      value &&
      inPlaceEditorNormalizeUrl(inPlaceEditorText(value), this.protocols) ===
        null
    )
      errors.push(this.msg('url'));
    const context = {
      values: this.relatedTo ? { related: this.relatedTo() } : {},
    };
    for (const check of this.validators) {
      const result = check(value, context);
      if (result) errors.push(result);
    }
    const seen = new Set<string>();
    this.errors = errors.filter((e) => !seen.has(e) && seen.add(e));
    this.warnings = this.warningRules
      .map((check) => check(value, context))
      .filter((w): w is string => typeof w === 'string' && w !== '');
    return this.errors;
  }

  private async runValidation(value: unknown): Promise<void> {
    this.validate(value);
    if (!this.errors.length && this.asyncValidator) {
      this.validating = true;
      this.requestUpdate();
      const controller = new AbortController();
      this.abort = controller;
      try {
        const problem = await this.asyncValidator(value, controller.signal);
        if (problem) this.errors = [problem];
      } catch (error) {
        if (!controller.signal.aborted)
          this.errors = [
            error instanceof Error ? error.message : inPlaceEditorText(error),
          ];
      }
      this.validating = false;
    }
    this.send('validate', { errors: this.errors, valid: !this.errors.length });
  }

  // Input -------------------------------------------------------------------------

  /** Sets the draft as if the user typed it. */
  setDraft(draft: unknown): void {
    let next = draft;
    if (typeof draft === 'string') {
      let text = draft;
      const masking = this.feature<typeof Mask>('mask');
      if (this.allowedChars && masking)
        text = masking.filterChars(text, this.allowedChars);
      if (this.mask && masking) text = masking.mask(text, this.mask);
      if (this.maxLength !== undefined && this.type !== 'number')
        text = text.slice(0, this.maxLength);
      next = text;
    }
    this.draft = next;
    this.writeDraft(next);
    this.send('input', { draft: next });
    if (this.validateOn === 'input') this.validate();
    if (this.type === 'autocomplete' || this.loadOptions)
      this.queryLookup(inPlaceEditorText(next));
    if (this.autoSave) {
      this.later('autosave', () => void this.save(), this.autoSaveDelay);
    }
    this.requestUpdate();
  }

  private queryLookup(query: string): void {
    const source = this.loadOptions;
    if (!source) {
      this.lookup = this.suggestions.filter((s) =>
        s.toLowerCase().includes(query.toLowerCase()),
      );
      return;
    }
    this.later(
      'lookup',
      () => {
        void source(query).then((found) => {
          this.lookup = found;
          this.requestUpdate();
        });
      },
      this.debounce,
    );
  }

  /** Names that match the mention being typed at the end of the draft. */
  mentionSuggestions(): string[] {
    const match = new RegExp(
      `(?:^|\\s)([${this.triggerChars.join('')}])([\\p{L}\\p{N}_]*)$`,
      'u',
    ).exec(inPlaceEditorText(this.draft));
    if (!match) return [];
    const typed = (match[2] ?? '').toLowerCase();
    return this.mentions.filter((name) => name.toLowerCase().startsWith(typed));
  }

  get lookupResults(): string[] {
    return [...this.lookup];
  }

  addTag(tag: string): boolean {
    const list = Array.isArray(this.draft) ? [...(this.draft as string[])] : [];
    const limit = this.type === 'list' ? this.maxItems : this.maxTags;
    if (!tag.trim() || (limit !== undefined && list.length >= limit))
      return false;
    if (this.type === 'tags' && list.includes(tag)) return false;
    list.push(tag.trim());
    this.setDraft(list);
    return true;
  }

  removeTag(index: number): void {
    const list = [...(this.draft as string[])];
    list.splice(index, 1);
    this.setDraft(list);
  }

  /** Converts a number with a unit to another unit. */
  async convertTo(unit: string, from = this.unit): Promise<number> {
    return (await this.unitsFeature()).convertTo(this, unit, from);
  }

  /** Loads the `units` feature (once) and returns its module. */
  private async unitsFeature(): Promise<typeof Units> {
    const existing = this.feature<typeof Units>('units');
    if (existing) return existing;
    const feature = WarInPlaceEditor.features.units;
    const loaded = await feature.load();
    provideFeature(feature, loaded);
    return loaded;
  }

  /** Copies a secret to the clipboard. */
  async copy(): Promise<boolean> {
    try {
      await this.ownerDocument.defaultView?.navigator.clipboard.writeText(
        inPlaceEditorText(this.value ?? ''),
      );
      this.send('copy', {});
      return true;
    } catch {
      return false;
    }
  }

  setRevealed(show: boolean): void {
    this.revealed = show;
    this.requestUpdate();
  }

  /** Applies the saved value to many editors at once. */
  bulkEdit(
    targets: Iterable<WarInPlaceEditor>,
    value: unknown = this.value,
  ): number {
    let count = 0;
    for (const target of targets) {
      if (target !== this && target.editable) {
        target.value = value;
        count++;
      }
    }
    this.send('bulk', { count });
    return count;
  }

  static editAll(editors: Iterable<WarInPlaceEditor>): void {
    for (const editor of editors) editor.startEdit();
  }

  static async saveAll(
    editors: Iterable<WarInPlaceEditor>,
  ): Promise<boolean[]> {
    const results: boolean[] = [];
    for (const editor of editors) results.push(await editor.save());
    return results;
  }

  static cancelAll(editors: Iterable<WarInPlaceEditor>): void {
    for (const editor of editors) editor.cancel();
  }

  focusField(): void {
    (this.shadowRoot?.querySelector('.field') as HTMLElement | null)?.focus();
  }

  override focus(options?: FocusOptions): void {
    const target = this.shadowRoot?.querySelector(
      this.editing ? '.field' : '.display',
    ) as HTMLElement | null;
    if (target) target.focus(options);
    else super.focus(options);
  }

  // Display -----------------------------------------------------------------------

  /** The text of the value when not editing. */
  get displayValue(): string {
    try {
      return this.computeDisplay();
    } catch (error) {
      this.fail(error);
      const message = error instanceof Error ? error.message : 'error';
      queueMicrotask(() => {
        this.error = message;
      });
      return '';
    }
  }

  private computeDisplay(): string {
    const value = this.value;
    if (this.displayTemplate) return this.displayTemplate(value);
    if (this.formatValue) return this.formatValue(value);
    if (value === null || value === undefined || value === '') return '';
    switch (this.type) {
      case 'secret':
        return this.revealed
          ? inPlaceEditorText(value)
          : inPlaceEditorMaskSecret(inPlaceEditorText(value));
      case 'boolean':
      case 'switch':
        return value ? '✓' : '✗';
      case 'rating':
        return (
          '★'.repeat(Number(value)) + '☆'.repeat(Math.max(0, 5 - Number(value)))
        );
      case 'tags':
      case 'list':
        return (value as string[]).join(', ');
      case 'select': {
        const values = Array.isArray(value)
          ? (value as string[])
          : [inPlaceEditorText(value)];
        return values
          .map((v) => this.options.find((o) => o.value === v)?.label ?? v)
          .join(', ');
      }
      case 'number':
        if (Number.isNaN(Number(value))) return this.msg('invalid');
        return this.format(Number(value));
      case 'date':
      case 'datetime':
        return this.format(new Date(inPlaceEditorText(value)));
      case 'duration':
        return inPlaceEditorFormatDuration(Number(value));
      case 'location': {
        const p = value as { lat: number; lng: number };
        return `${p.lat}, ${p.lng}`;
      }
      case 'keyvalue':
        return Object.entries(value as Record<string, unknown>)
          .map(([k, v]) => `${k}: ${inPlaceEditorText(v)}`)
          .join('; ');
      case 'compound':
        return this.combine
          ? this.combine(value as Record<string, unknown>)
          : Object.values(value as Record<string, unknown>).join(' ');
      case 'richtext':
        return inPlaceEditorText(value).replace(/<[^>]+>/gu, '');
      default:
        return typeof value === 'string' ? value : this.format(value);
    }
  }

  override asText(): string[] {
    return [`${this.label}: ${this.displayValue || this.emptyLabel}`];
  }

  private get emptyLabel(): string {
    return this.emptyText || this.emptyContent || this.msg('empty');
  }

  /** Why editing is not possible, or an empty string. */
  get blockedReason(): string {
    if (this.lockedBy) return this.msg('locked', { name: this.lockedBy });
    if (this.disabled || this.readOnly || !this.editable)
      return this.disabledReason || this.msg('disabled');
    return '';
  }

  // Events ------------------------------------------------------------------------

  private onDisplayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).closest('a')) return;
    if (this.trigger === 'click' || (this.trigger === 'icon' && false))
      this.startEdit();
  }

  private onDisplayKey(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      if (this.trigger !== 'manual') {
        event.preventDefault();
        this.startEdit();
      }
    }
    if (event.key === 'F2') this.startEdit();
  }

  private keyCombo(event: KeyboardEvent): string {
    return (event.ctrlKey || event.metaKey ? 'Mod+' : '') + event.key;
  }

  private onFieldKey(event: KeyboardEvent): void {
    const combo = this.keyCombo(event);
    const multi = this.type === 'textarea' || this.type === 'richtext';
    const keys = multi
      ? this.saveKeys.filter((k) => k !== 'Enter')
      : this.saveKeys;
    if (keys.includes(combo) || (multi && combo === 'Mod+Enter')) {
      event.preventDefault();
      void this.save();
    } else if (this.cellMode && event.key === 'Tab') {
      void this.save();
    } else if (this.cancelKeys.includes(event.key)) {
      event.preventDefault();
      this.cancel();
    } else if (
      this.type === 'tags' &&
      (event.key === ',' || event.key === 'Enter')
    ) {
      const input = event.target as HTMLInputElement;
      if (input.value.trim()) {
        event.preventDefault();
        this.addTag(input.value);
        input.value = '';
      }
    } else if (combo === 'Mod+z' && !this.editing) {
      this.undo();
    }
    this.send('keydown', { key: event.key });
  }

  private onBlurOut(event: FocusEvent): void {
    if (!this.editing || this.showButtons) return;
    const next = event.relatedTarget as Node | null;
    if (next && this.shadowRoot?.contains(next)) return;
    if (this.onBlur === 'save') void this.save();
    else if (this.onBlur === 'cancel') this.cancel();
    if (this.validateOn === 'blur') this.validate();
  }

  private onOutside = (event: Event): void => {
    if (!this.editing || this.showButtons) return;
    if (event.composedPath().includes(this)) return;
    if (this.onBlur === 'save') void this.save();
    else if (this.onBlur === 'cancel') this.cancel();
  };

  protected override firstUpdated(): void {
    const doc = this.ownerDocument;
    doc.addEventListener('pointerdown', this.onOutside);
    this.cleanups.push(() =>
      doc.removeEventListener('pointerdown', this.onOutside),
    );
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('editing') && this.editing && !this.draftReady) {
      this.draft = this.toDraft(this.value);
      this.draftReady = true;
      this.focusPending = true;
    }
    if (changed.has('editing') && !this.editing) this.draftReady = false;
    if (changed.has('group') && changed.get('group') !== undefined) {
      this.leaveGroup();
      if (this.group) this.joinGroup();
    }
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('locale') && changed.get('locale') !== undefined)
      this.send('localechange', { locale: this.locale });
    this.setAttribute('data-animation', this.animation);
    this.setAttribute('data-resize', this.resizeMode);
    this.style.setProperty(
      '--war-in-place-editor-duration',
      `${this.duration}ms`,
    );
    this.setAttribute('data-state', this.getState());
    if (this.minWidth)
      this.style.setProperty(
        '--war-in-place-editor-min-width',
        `${this.minWidth}px`,
      );
    if (changed.has('editing') && this.editing && this.focusPending) {
      this.focusPending = false;
      this.focusField();
      const field = this.shadowRoot?.querySelector(
        '.field',
      ) as HTMLInputElement | null;
      if (field && 'select' in field && typeof field.value === 'string') {
        try {
          if (this.selectOnStart === 'all') field.select();
          else if (this.selectOnStart === 'end')
            field.setSelectionRange(field.value.length, field.value.length);
          else if (this.selectOnStart === 'start')
            field.setSelectionRange(0, 0);
        } catch {
          // Some input types have no selection.
        }
      }
    }
    if (this.autoWidth) {
      const box = this.shadowRoot?.querySelector('input.field');
      if (box instanceof HTMLInputElement && box.type === 'text')
        box.setAttribute(
          'size',
          String(Math.max(4, inPlaceEditorText(this.draft).length + 1)),
        );
    }
    if (this.autosize) {
      const area = this.shadowRoot?.querySelector(
        'textarea',
      ) as HTMLTextAreaElement | null;
      if (area) {
        area.setAttribute(
          'rows',
          inPlaceEditorText(
            Math.max(
              this.rows,
              inPlaceEditorText(this.draft).split('\n').length,
            ),
          ),
        );
      }
    }
  }

  // Render ------------------------------------------------------------------------

  protected override render(): TemplateResult {
    const status = this.error || this.loading ? this.renderStatus(false) : null;
    return this.kit(
      html`<div class="root" part="root">
          ${
            status ??
            html`${this.editing ? this.renderEditing() : this.renderDisplay()}
            ${this.renderStatus2()}`
          }
        </div>
        ${this.renderExtras()}`,
    );
  }

  private renderStatus2(): TemplateResult | typeof nothing {
    const blocked = !this.editing && this.blockedReason;
    return html`${
      this.confirming
        ? html`<div
            role="alertdialog"
            part="confirm"
            aria-label=${this.msg('confirm')}
          >
            ${this.confirmMessage || this.msg('confirm')}
            <button type="button" @click=${() => void this.confirmSave()}>
              ${this.msg('save')}
            </button>
            <button
              type="button"
              @click=${() => {
                this.confirming = false;
                this.requestUpdate();
              }}
            >
              ${this.msg('cancel')}
            </button>
          </div>`
        : nothing
    }
    ${
      this.errors.length
        ? html`<div class="error" part="error" role="alert" id="err">
            ${this.errors.join(' ')}
          </div>`
        : nothing
    }
    ${
      this.warnings.length
        ? html`<div class="warning" part="warning">
            ${this.warnings.join(' ')}
          </div>`
        : nothing
    }
    ${this.validating ? html`<div class="status">${this.msg('validating')}</div>` : nothing}
    ${this.saving ? html`<div class="status" role="status">${this.msg('saving')}</div>` : nothing}
    ${this.feedback ? html`<div class="status saved" role="status">${this.feedback}</div>` : nothing}
    ${this.hasConflict ? html`<div class="error" role="alert">${this.msg('conflict')}</div>` : nothing}
    ${this.pendingSaves.length ? html`<div class="status">${this.msg('offline')} (${this.pendingSaves.length})</div>` : nothing}
    ${blocked && this.showOnFocus ? html`<div class="hint-text">${blocked}</div>` : nothing}
    ${this.presence.length ? html`<div class="hint-text" part="presence">${this.presence.join(', ')}</div>` : nothing}`;
  }

  private async confirmSave(): Promise<void> {
    this.confirming = true;
    const next = this.fromDraft(this.draft);
    this.confirming = false;
    await this.commit(next);
  }

  private renderDisplay(): TemplateResult {
    const shown = this.displayValue;
    const empty = shown === '';
    const blocked = this.blockedReason;
    return html`<button
        type="button"
        class="display"
        part="display"
        aria-label=${`${this.label ? `${this.label}: ` : ''}${empty ? this.emptyLabel : shown}`}
        aria-describedby=${this.hint || blocked ? 'hint' : nothing}
        aria-disabled=${blocked ? 'true' : nothing}
        aria-posinset=${this.ariaPosinset || nothing}
        aria-setsize=${this.ariaSetsize || nothing}
        title=${this.tooltip || nothing}
        @click=${(e: MouseEvent) => this.onDisplayClick(e)}
        @dblclick=${() => this.trigger === 'dblclick' && this.startEdit()}
        @mouseenter=${() => this.trigger === 'hover' && this.startEdit()}
        @focus=${() => this.trigger === 'focus' && this.startEdit()}
        @keydown=${(e: KeyboardEvent) => this.onDisplayKey(e)}
      >
        <slot name="display"
          ><span class=${empty ? 'text empty' : 'text'}
            >${
              empty
                ? html`<slot name="empty">${this.emptyLabel}</slot>`
                : this.type === 'richtext' || this.type === 'url'
                  ? this.renderRich(shown)
                  : this.isolate(shown)
            }</span
          ></slot
        >
        ${
          this.showIcon || this.trigger === 'icon'
            ? html`<span
                class="icon"
                part="icon"
                aria-hidden="true"
                @click=${() => this.trigger === 'icon' && this.startEdit()}
                >✎</span
              >`
            : nothing
        }
      </button>
      <span id="hint" class="hint-text">${blocked || this.hint}</span>`;
  }

  private renderRich(shown: string): TemplateResult | string {
    if (this.type === 'url' && this.value) {
      const href = inPlaceEditorNormalizeUrl(
        inPlaceEditorText(this.value),
        this.protocols,
      );
      return href
        ? html`<a href=${href} rel="noopener noreferrer">${shown}</a>`
        : shown;
    }
    return shown;
  }

  private renderEditing(): TemplateResult {
    const label = this.label || this.name;
    const invalid = this.errors.length > 0;
    const common = {
      class: 'field',
      part: 'editor',
    };
    void common;
    const input = (type: string, extra: Record<string, unknown> = {}) =>
      html`<input
        class="field"
        part="editor"
        .type=${type}
        .value=${inPlaceEditorText(this.draft ?? '')}
        name=${this.name || nothing}
        form=${this.form || nothing}
        placeholder=${this.placeholder || nothing}
        maxlength=${this.maxLength !== undefined && this.type !== 'number' ? this.maxLength : nothing}
        min=${this.min ?? nothing}
        max=${this.max ?? nothing}
        step=${this.step ?? nothing}
        ?required=${this.required}
        aria-label=${label || nothing}
        aria-invalid=${invalid ? 'true' : 'false'}
        aria-describedby=${invalid ? 'err' : nothing}
        autocomplete=${extra.autocomplete ?? nothing}
        @input=${(e: Event) => this.setDraft((e.target as HTMLInputElement).value)}
        @keydown=${(e: KeyboardEvent) => this.onFieldKey(e)}
        @blur=${(e: FocusEvent) => this.onBlurOut(e)}
      />`;
    const slotted = this.querySelector('[slot="editor"]');
    let field: TemplateResult;
    if (this.type === 'custom' || slotted)
      field = html`<slot name="editor"></slot>`;
    else field = this.renderField(input, label, invalid);
    return html`<div class="row" part="row">
        ${field}
        ${
          this.units.length && this.type === 'number'
            ? html`<select
                class="field"
                aria-label=${this.unit || 'unit'}
                @change=${(e: Event) => {
                  this.unit = (e.target as HTMLSelectElement).value;
                }}
              >
                ${this.units.map((u) => html`<option value=${u} ?selected=${u === this.unit}>${u}</option>`)}
              </select>`
            : nothing
        }
        ${
          this.showButtons
            ? html`<span class="row" part="buttons">
                <button
                  type="button"
                  part="save"
                  @click=${() => void this.save()}
                  ?disabled=${this.saving}
                >
                  ${this.saveLabel || this.msg('save')}
                </button>
                <button
                  type="button"
                  part="cancel"
                  @click=${() => this.cancel()}
                >
                  ${this.cancelLabel || this.msg('cancel')}
                </button>
              </span>`
            : nothing
        }
      </div>
      ${this.counter ? this.renderCounter() : nothing}
      ${this.preview ? html`<div class="hint-text" part="preview">${this.previewTemplate ? this.previewTemplate(this.draft) : this.type === 'richtext' ? '' : inPlaceEditorMarkdown(inPlaceEditorText(this.draft))}</div>` : nothing}`;
  }

  private renderCounter(): TemplateResult {
    const n = inPlaceEditorCount(
      inPlaceEditorText(this.draft ?? ''),
      this.countBy,
    );
    return html`<div class="counter" part="counter" aria-live="polite">
      ${
        this.maxLength !== undefined
          ? this.msg('count', { count: n, max: this.maxLength })
          : inPlaceEditorText(n)
      }
    </div>`;
  }

  private renderField(
    input: (type: string, extra?: Record<string, unknown>) => TemplateResult,
    label: string,
    invalid: boolean,
  ): TemplateResult {
    const t = this.type;
    const listen = {
      key: (e: KeyboardEvent) => this.onFieldKey(e),
      blur: (e: FocusEvent) => this.onBlurOut(e),
    };
    switch (t) {
      case 'textarea':
        return html`<textarea
          class="field"
          part="editor"
          rows=${this.rows}
          .value=${inPlaceEditorText(this.draft ?? '')}
          maxlength=${this.maxLength ?? nothing}
          aria-label=${label || nothing}
          aria-invalid=${invalid ? 'true' : 'false'}
          @input=${(e: Event) => this.setDraft((e.target as HTMLTextAreaElement).value)}
          @keydown=${listen.key}
          @blur=${listen.blur}
        ></textarea>`;
      case 'select':
        return html`<select
          class="field"
          part="editor"
          ?multiple=${this.multiple}
          aria-label=${label || nothing}
          @change=${(e: Event) => {
            const el = e.target as HTMLSelectElement;
            this.setDraft(
              this.multiple
                ? [...el.selectedOptions].map((o) => o.value)
                : el.value,
            );
          }}
          @keydown=${listen.key}
          @blur=${listen.blur}
        >
          ${this.options.map(
            (o) =>
              html`<option
                value=${o.value}
                ?disabled=${o.disabled}
                ?selected=${
                  this.multiple
                    ? (this.draft as string[]).includes(o.value)
                    : this.draft === o.value
                }
              >
                ${o.label ?? o.value}
              </option>`,
          )}
        </select>`;
      case 'boolean':
      case 'switch':
        return html`<input
          class="field"
          part="editor"
          type="checkbox"
          role=${t === 'switch' ? 'switch' : nothing}
          .checked=${Boolean(this.draft)}
          aria-label=${label || nothing}
          @change=${(e: Event) => this.setDraft((e.target as HTMLInputElement).checked)}
          @keydown=${listen.key}
          @blur=${listen.blur}
        />`;
      case 'rating':
        return html`<span
          role="radiogroup"
          part="editor"
          aria-label=${label || nothing}
        >
          ${[1, 2, 3, 4, 5].map(
            (n) =>
              html`<button
                type="button"
                role="radio"
                aria-checked=${Number(this.draft) >= n ? 'true' : 'false'}
                aria-label=${inPlaceEditorText(n)}
                @click=${() => this.setDraft(n)}
                @keydown=${listen.key}
              >
                ${Number(this.draft) >= n ? '★' : '☆'}
              </button>`,
          )}
        </span>`;
      case 'richtext':
        return html`<div
          class="field richtext"
          part="editor"
          contenteditable="true"
          role="textbox"
          aria-multiline="true"
          aria-label=${label || nothing}
          .innerText=${inPlaceEditorText(this.draft ?? '')}
          @input=${(e: Event) => this.setDraft((e.target as HTMLElement).innerText)}
          @keydown=${listen.key}
          @blur=${listen.blur}
        ></div>`;
      case 'tags':
      case 'list':
        return html`<span class="row" part="editor">
          ${(this.draft as string[]).map(
            (tag, i) =>
              html`<span class="tag"
                >${tag}<button
                  type="button"
                  aria-label=${`${this.msg('cancel')} ${tag}`}
                  @click=${() => this.removeTag(i)}
                >
                  ×
                </button></span
              >`,
          )}
          <input
            class="field"
            aria-label=${label || nothing}
            list="options"
            @input=${(e: Event) => this.queryLookup((e.target as HTMLInputElement).value)}
            @keydown=${listen.key}
            @blur=${listen.blur}
          />
          <datalist id="options">
            ${this.lookup.map((o) => html`<option value=${o}></option>`)}
          </datalist>
        </span>`;
      case 'autocomplete':
        return html`<span class="row"
          ><input
            class="field"
            part="editor"
            role="combobox"
            aria-expanded=${this.lookup.length ? 'true' : 'false'}
            list="options"
            .value=${inPlaceEditorText(this.draft ?? '')}
            aria-label=${label || nothing}
            @input=${(e: Event) => this.setDraft((e.target as HTMLInputElement).value)}
            @keydown=${listen.key}
            @blur=${listen.blur}
          />
          <datalist id="options">
            ${this.lookup.map((o) => html`<option value=${o}></option>`)}
          </datalist></span
        >`;
      case 'compound':
        return html`<span class="row" part="editor"
          >${this.fields.map(
            (f) =>
              html`<input
                class="field"
                aria-label=${f.label ?? f.name}
                .type=${f.type ?? 'text'}
                ?required=${f.required}
                .value=${inPlaceEditorText((this.draft as Record<string, unknown>)[f.name] ?? '')}
                @input=${(e: Event) => this.setDraft({ ...(this.draft as Record<string, unknown>), [f.name]: (e.target as HTMLInputElement).value })}
                @keydown=${listen.key}
              />`,
          )}</span
        >`;
      case 'keyvalue':
        return html`<textarea
          class="field"
          part="editor"
          rows=${this.rows}
          aria-label=${label || nothing}
          .value=${inPlaceEditorText(this.draft ?? '')}
          @input=${(e: Event) => this.setDraft((e.target as HTMLTextAreaElement).value)}
          @keydown=${listen.key}
          @blur=${listen.blur}
        ></textarea>`;
      case 'secret':
        return html`<span class="row"
          >${input(this.revealed ? 'text' : 'password', { autocomplete: 'off' })}
          ${this.reveal ? html`<button type="button" @click=${() => this.setRevealed(!this.revealed)}>${this.revealed ? this.msg('hide') : this.msg('reveal')}</button>` : nothing}</span
        >`;
      case 'date':
        return input('date');
      case 'time':
        return input('time');
      case 'datetime':
        return input('datetime-local');
      case 'range':
        return input('range');
      case 'color':
        return input('color');
      case 'file':
        return input('file');
      case 'number':
        return input('number');
      case 'email':
        return input('email', { autocomplete: 'email' });
      case 'tel':
        return input('tel');
      case 'url':
        return input('url');
      default:
        return input('text');
    }
  }
}

defineWarElement('in-place-editor', WarInPlaceEditor);

declare global {
  interface HTMLElementTagNameMap {
    'war-in-place-editor': WarInPlaceEditor;
  }
}
