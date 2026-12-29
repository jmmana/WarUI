import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type { WarMarkdownEditorViewMode } from './markdown-editor-types.js';
import { getMessage } from './markdown-editor-messages.js';
import type { PropertyDeclarations } from 'lit';
import { getValidityState, applyReset } from './markdown-editor-form.js';
import {
  applyUndo,
  applyRedo,
  canUndo,
  canRedo,
} from './markdown-editor-history.js';
import { getMarkdownEditorHost } from './markdown-editor-host.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { applyCommit } from './markdown-editor-source.js';
import type {
  WarMarkdownEditorMode,
  WarMarkdownEditorDialectPreset,
  WarMarkdownEditorDialect,
  WarMarkdownEditorExtensions,
  WarMarkdownEditorHtmlPolicy,
  WarMarkdownEditorHtmlAllowlist,
  WarMarkdownEditorChangeOrigin,
  WarMarkdownEditorSelection,
  WarMarkdownEditorViewState,
} from './markdown-editor-types.js';
import {
  setValue,
  getSelection,
  setSelection,
  applySelection,
  getViewState,
  applyViewState,
} from './markdown-editor-value.js';
import { MarkdownEditorLayoutPropertiesBase } from './markdown-editor-base-layout-properties.js';

/** The edit modes in tab order. */
export const warMarkdownEditorModes: readonly WarMarkdownEditorMode[] = [
  'source',
  'wysiwyg',
  'split',
  'preview',
];

/** Declares the value, mode, editing, dialect and markup safety properties of the markdown editor. */
export class MarkdownEditorContentPropertiesBase extends MarkdownEditorLayoutPropertiesBase {
  static override properties: PropertyDeclarations = {
    value: { attribute: false },
    answerWait: { attribute: false },
    defaultValue: { attribute: 'default-value' },
    mode: { attribute: 'mode', reflect: true },
    defaultMode: { attribute: 'default-mode' },
    modes: { attribute: false },
    modeLabels: { attribute: false },
    showModeSwitcher: { type: Boolean, attribute: 'show-mode-switcher' },
    placeholder: {},
    placeholderInPreview: {
      type: Boolean,
      attribute: 'placeholder-in-preview',
    },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabled: { type: Boolean, reflect: true },
    name: { reflect: true },
    required: { type: Boolean, reflect: true },
    label: {},
    lineWrapping: { type: Boolean, attribute: 'line-wrapping' },
    sourceHighlighting: { type: Boolean, attribute: 'source-highlighting' },
    tabSize: { type: Number, attribute: 'tab-size' },
    insertSpaces: { type: Boolean, attribute: 'insert-spaces' },
    unsupportedSyntaxStrategy: { attribute: 'unsupported-syntax-strategy' },
    dialect: { attribute: 'dialect' },
    dialectOptions: { attribute: false },
    extensions: { attribute: false },
    htmlPolicy: { attribute: 'html-policy' },
    htmlAllowlist: { attribute: false },
    sanitize: { type: Boolean },
    linkBase: { attribute: 'link-base' },
  };

  /** The markdown. When defined, the editor is controlled and the host must echo war-change back. */
  declare value: string | undefined;

  /** Milliseconds a controlled editor keeps the typed text while the app answers; 0 (default) reverts at once. */
  declare answerWait: number;

  /** Initial markdown of an uncontrolled editor, applied once and on reset. */
  declare defaultValue: string;

  /** The active mode. When defined, the editor is controlled. */
  declare mode: WarMarkdownEditorViewMode | undefined;

  declare defaultMode: WarMarkdownEditorViewMode;

  declare modes: readonly WarMarkdownEditorMode[];

  declare modeLabels: Partial<Record<WarMarkdownEditorMode, string>>;

  declare showModeSwitcher: boolean;

  declare placeholder: string;

  declare placeholderInPreview: boolean;

  declare readOnly: boolean;

  declare disabled: boolean;

  declare name: string;

  declare required: boolean;

  declare label: string;

  declare lineWrapping: boolean;

  declare sourceHighlighting: boolean;

  declare tabSize: number;

  declare insertSpaces: boolean;

  declare unsupportedSyntaxStrategy: 'raw-block' | 'read-only-island';

  declare dialect: WarMarkdownEditorDialectPreset | (string & {});

  declare dialectOptions: Partial<WarMarkdownEditorDialect> | undefined;

  /** Per-extension switches and options applied on top of the preset. */
  declare extensions: WarMarkdownEditorExtensions | undefined;

  declare htmlPolicy: WarMarkdownEditorHtmlPolicy;

  /** Extra tags and attributes kept by the sanitize policy; script, style and on* attributes never survive. */
  declare htmlAllowlist: WarMarkdownEditorHtmlAllowlist | undefined;

  declare sanitize: boolean;

  declare linkBase: string;

  /** Sets the markdown. A controlled editor emits war-change and waits for the host to update value. */
  setValue(value: string, origin: WarMarkdownEditorChangeOrigin = 'api'): void {
    return setValue(getMarkdownEditorHost(this), value, origin);
  }

  getSelection(): WarMarkdownEditorSelection {
    return getSelection(getMarkdownEditorHost(this));
  }

  setSelection(
    start: number,
    end: number = start,
    direction: WarMarkdownEditorSelection['direction'] = 'forward',
  ): void {
    return setSelection(getMarkdownEditorHost(this), start, end, direction);
  }

  replaceSelection(insert: string, select: 'end' | 'inserted' = 'end'): void {
    return applySelection(getMarkdownEditorHost(this), insert, select);
  }

  undo(): boolean {
    return applyUndo(getMarkdownEditorHost(this));
  }

  redo(): boolean {
    return applyRedo(getMarkdownEditorHost(this));
  }

  canUndo(): boolean {
    return canUndo(getMarkdownEditorHost(this));
  }

  canRedo(): boolean {
    return canRedo(getMarkdownEditorHost(this));
  }

  get historyDepth(): number {
    return getMarkdownEditorInternals(this).history.depth;
  }

  getViewState(): WarMarkdownEditorViewState {
    return getViewState(getMarkdownEditorHost(this));
  }

  /** Restores a saved view. Invalid input is ignored; positions are clamped to the current document. */
  restoreViewState(state: unknown): boolean {
    return applyViewState(getMarkdownEditorHost(this), state);
  }

  /** The value this control submits with its form. */
  getFormValue(): string | null {
    return this.name ? this.text : null;
  }

  get validity(): { valid: boolean; valueMissing: boolean } {
    const valueMissing = this.required && this.text.trim() === '';
    return { valid: !valueMissing, valueMissing };
  }

  get validationMessage(): string {
    return this.validity.valueMissing
      ? getMessage(this as unknown as MarkdownEditorHost, 'required')
      : '';
  }

  checkValidity(): boolean {
    return getValidityState(getMarkdownEditorHost(this));
  }

  reportValidity(): boolean {
    const ok = getValidityState(getMarkdownEditorHost(this));
    if (!ok) this.sourceElement?.focus();
    return ok;
  }

  /** Restores the default value (uncontrolled editors only). */
  reset(): void {
    return applyReset(getMarkdownEditorHost(this));
  }

  formResetCallback(): void {
    applyReset(getMarkdownEditorHost(this));
  }

  formDisabledCallback(disabled: boolean): void {
    if (disabled) this.setAttribute('data-form-disabled', '');
    else this.removeAttribute('data-form-disabled');
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string' && !this.isControlled)
      applyCommit(getMarkdownEditorHost(this), state, 'external', '');
  }

  constructor() {
    super();
    this.value = undefined;
    this.defaultValue = '';
    this.answerWait = 0;
    this.mode = undefined;
    this.defaultMode = 'source';
    this.modes = warMarkdownEditorModes;
    this.modeLabels = {};
    this.showModeSwitcher = true;
    this.placeholder = '';
    this.placeholderInPreview = false;
    this.readOnly = false;
    this.disabled = false;
    this.name = '';
    this.required = false;
    this.label = '';
    this.lineWrapping = true;
    this.sourceHighlighting = false;
    this.tabSize = 2;
    this.insertSpaces = true;
    this.unsupportedSyntaxStrategy = 'raw-block';
    this.dialect = 'gfm';
    this.dialectOptions = undefined;
    this.extensions = undefined;
    this.htmlPolicy = 'escape';
    this.htmlAllowlist = undefined;
    this.sanitize = true;
    this.linkBase = '';
  }
}
