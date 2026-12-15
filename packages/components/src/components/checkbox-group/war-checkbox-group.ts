import {
  css,
  html,
  nothing,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import {
  formatDate,
  formatNumber,
  formatRelativeTime,
} from '@warlockcode/warui-core/i18n/formatters';
import {
  formatMessage,
  validateMessage,
  type Message,
  type MessageValues,
} from '@warlockcode/warui-core';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUITestMode } from '../../base/dev-warn.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  middleTruncateCheckboxLabel,
  pseudoCheckboxGroupText,
} from './checkbox-group-locale.js';
import { en as checkboxGroupEnglish } from '@warlockcode/warui-core/i18n/messages/checkbox-group';
import { registerMessages } from '../../base/messages.js';

registerMessages('checkbox-group', 'en', checkboxGroupEnglish);

export interface WarCheckboxGroupOption {
  value?: unknown;
  label?: string;
  description?: string;
  icon?: string;
  image?: string;
  group?: string;
  children?: readonly WarCheckboxGroupOption[];
  disabled?: boolean;
  hidden?: boolean;
  exclusive?: boolean;
  dependsOn?: unknown;
  metadata?: Readonly<Record<string, unknown>>;
  tags?: readonly string[];
  [key: string]: unknown;
}

export interface WarCheckboxGroupFields {
  value?: string;
  label?: string;
  description?: string;
  disabled?: string;
  hidden?: string;
  group?: string;
  icon?: string;
  image?: string;
  tags?: string;
  metadata?: string;
  children?: string;
}

export interface WarCheckboxGroupSelectionDetail {
  value: readonly unknown[];
  previousValue: readonly unknown[];
  added: readonly unknown[];
  removed: readonly unknown[];
  source:
    | 'user'
    | 'options'
    | 'reset'
    | 'select-all'
    | 'invert'
    | 'clear'
    | 'rule'
    | 'range';
}

export type WarCheckboxGroupValidator = (
  value: readonly unknown[],
  group: WarCheckboxGroup,
) => string | undefined | void | Promise<string | undefined | void>;

const DEFAULT_FIELDS: Required<WarCheckboxGroupFields> = {
  value: 'value',
  label: 'label',
  description: 'description',
  disabled: 'disabled',
  hidden: 'hidden',
  group: 'group',
  icon: 'icon',
  image: 'image',
  tags: 'tags',
  metadata: 'metadata',
  children: 'children',
};

function safeImageSource(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  const source = value.trim();
  if (/^(?:https?:|\/|\.\/|\.\.\/)/i.test(source)) return source;
  return undefined;
}

function displayValue(value: unknown): string {
  if (typeof value === 'string') return value;
  if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  )
    return String(value);
  return value === null || value === undefined ? '' : 'Option';
}

function uniqueOptions(
  options: readonly WarCheckboxGroupOption[],
): WarCheckboxGroupOption[] {
  const seen = new Set<unknown>();
  return options.filter((option) => {
    if (
      !option ||
      typeof option !== 'object' ||
      option.value === undefined ||
      seen.has(option.value)
    )
      return false;
    seen.add(option.value);
    return true;
  });
}

/** Accessible checkbox collection with declarative and data-mapped options.
 * @tag war-checkbox-group
 * @fires {CustomEvent<WarCheckboxGroupSelectionDetail>} war-checkbox-group-input - Cancelable selection request.
 * @fires {CustomEvent<WarCheckboxGroupSelectionDetail>} war-checkbox-group-change - Applied selection change.
 * @fires {CustomEvent<{ error: unknown }>} war-checkbox-group-load-error - Async option loading failed.
 * @slot - Declarative war-checkbox children used when options is not set.
 */
export class WarCheckboxGroup extends WarElement {
  // A getter keeps wrappers from treating the array value like a string form control.
  static get formAssociated(): boolean {
    return true;
  }
  static override properties = {
    options: { attribute: false },
    fields: { attribute: false },
    value: { attribute: false },
    defaultValue: { attribute: false },
    label: { type: String },
    name: { type: String },
    filterable: { type: Boolean, reflect: true },
    query: { type: String },
    loading: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    orientation: { type: String, reflect: true },
    columns: { type: Number, reflect: true },
    variant: { type: String, reflect: true },
    labelPosition: { type: String, attribute: 'label-position', reflect: true },
    size: { type: String, reflect: true },
    legend: { type: String },
    caption: { type: String },
    error: { type: String },
    warning: { type: String },
    success: { type: String },
    maxVisible: { type: Number, attribute: 'max-visible' },
    maxHeight: { type: Number, attribute: 'max-height' },
    indicator: { type: String, reflect: true },
    validateOn: { type: String, attribute: 'validate-on' },
    validators: { attribute: false },
    persistKey: { type: String, attribute: 'persist-key' },
    actions: { type: Boolean, reflect: true },
    linkedTo: { type: String, attribute: 'linked-to' },
    counts: { type: Boolean, reflect: true },
    reorderable: { type: Boolean, reflect: true },
    roving: { type: Boolean, reflect: true },
    announce: { type: Boolean, reflect: true },
    announceLevel: { type: String, attribute: 'announce-level' },
    textAlternative: {
      type: String,
      attribute: 'text-alternative',
      reflect: true,
    },
    keyboardAlternatives: {
      type: Boolean,
      attribute: 'keyboard-alternatives',
      reflect: true,
    },
    tooltip: { type: String },
    showOnFocus: { type: Boolean, attribute: 'show-on-focus', reflect: true },
    motion: { type: String, reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    changeSummary: {
      type: Boolean,
      attribute: 'change-summary',
      reflect: true,
    },
    controlled: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    min: { type: Number, attribute: 'min' },
    max: { type: Number, attribute: 'max' },
    showSelectAll: {
      type: Boolean,
      attribute: 'show-select-all',
      reflect: true,
    },
    rangeSelect: { type: Boolean, attribute: 'range-select', reflect: true },
    keepHidden: { type: Boolean, attribute: 'keep-hidden', reflect: true },
    showSummary: { type: Boolean, attribute: 'show-summary', reflect: true },
    theme: { type: String, reflect: true },
    density: { type: String, reflect: true },
    palette: { type: String, reflect: true },
    messages: { attribute: false },
    numberLocale: { type: String, attribute: 'number-locale' },
    numberOptions: { attribute: false },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    dateFormat: { type: String, attribute: 'date-format' },
    timeZone: { type: String, attribute: 'time-zone' },
    calendar: { type: String },
    currency: { type: String },
    unit: { type: String },
    sort: { type: String, reflect: true },
    truncate: { type: Number },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },
    writing: { type: String, reflect: true },
    clock: { attribute: false },
    adapter: { attribute: false },
    pageSize: { type: Number, attribute: 'page-size' },
    paused: { type: Boolean, reflect: true },
    lazy: { type: Boolean, reflect: true },
    testHooks: { type: Boolean, attribute: 'test-hooks' },
    diagnostics: { type: Boolean, reflect: true },
    renderOption: { attribute: false },
  };

  static override styles = css`
    :host {
      display: block;
      color: inherit;
    }
    [part='fieldset'] {
      min-inline-size: 0;
      margin: 0;
      border: 0;
      padding: 0;
    }
    [part='group'] {
      display: grid;
      gap: var(--war-checkbox-group-gap, 0.5rem);
    }
    [part='heading'] {
      font: inherit;
      font-weight: 600;
    }
    [part='legend'] {
      font: inherit;
      font-weight: 600;
      padding: 0;
    }
    [part='caption'] {
      margin: 0;
      color: var(--war-color-muted, currentColor);
    }
    [part='options'] {
      display: grid;
      gap: var(--war-checkbox-group-gap, 0.5rem);
    }
    [part='options'] [part='heading'] {
      position: sticky;
      inset-block-start: 0;
      z-index: 1;
      background: var(--war-color-surface, Canvas);
    }
    [part='option'] {
      display: flex;
      min-block-size: 2.75rem;
      align-items: center;
      gap: 0.625rem;
    }
    [part='option'][data-label-position='before'] {
      flex-direction: row-reverse;
      justify-content: flex-end;
    }
    [part='option'][data-variant='card'],
    [part='option'][data-variant='button'] {
      border: 1px solid currentColor;
      border-radius: var(--war-radius-medium, 0.5rem);
      padding: 0.75rem;
    }
    [part='option'][data-variant='button'] {
      border-radius: 999px;
      padding-inline: 1rem;
      cursor: pointer;
    }
    [part='option'][data-variant='card']:has(input:checked),
    [part='option'][data-variant='button']:has(input:checked) {
      outline: 2px solid var(--war-color-focus-ring, currentColor);
      outline-offset: 1px;
    }
    [part='option'] {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: start;
      gap: 0.5rem;
    }
    [part='option']:has(input:disabled) {
      opacity: 0.65;
    }
    [part='content'] {
      display: grid;
      gap: 0.125rem;
    }
    [part='description'] {
      color: var(--war-color-muted, currentColor);
      font-size: 0.875em;
    }
    [part='visual'] {
      inline-size: 1.25rem;
      block-size: 1.25rem;
      object-fit: contain;
    }
    input[type='checkbox'] {
      appearance: none;
      display: grid;
      place-content: center;
      inline-size: 1.25em;
      block-size: 1.25em;
      flex: none;
      border: 1px solid currentColor;
      border-radius: 0.2em;
      background: transparent;
    }
    input[type='checkbox']::after {
      content: '';
      inline-size: 0.3em;
      block-size: 0.58em;
      border: solid var(--war-color-on-primary, Canvas);
      border-width: 0 0.13em 0.13em 0;
      transform: rotate(45deg) scale(0);
    }
    input[type='checkbox']:checked {
      border-color: var(--war-color-primary, currentColor);
      background: var(--war-color-primary, currentColor);
    }
    input[type='checkbox']:checked::after {
      transform: rotate(45deg) scale(1);
    }
    :host([indicator='circle']) input[type='checkbox'] {
      border-radius: 50%;
    }
    :host([indicator='circle']) input[type='checkbox']::after {
      inline-size: 0.52em;
      block-size: 0.52em;
      border: 0;
      border-radius: 50%;
      background: var(--war-color-on-primary, Canvas);
      transform: scale(0);
    }
    :host([indicator='circle']) input[type='checkbox']:checked::after {
      transform: scale(1);
    }
    :host([indicator='square']) input[type='checkbox'] {
      border-radius: 0;
    }
    [part='option'][data-variant='switch'] input[type='checkbox'] {
      display: block;
      position: relative;
      inline-size: 2.5em;
      block-size: 1.4em;
      border-radius: 999px;
    }
    [part='option'][data-variant='switch'] input[type='checkbox']::before {
      content: '';
      position: absolute;
      inset-block-start: 0.15em;
      inset-inline-start: 0.15em;
      inline-size: 1em;
      block-size: 1em;
      border-radius: 50%;
      background: currentColor;
      transition: transform 120ms ease;
    }
    [part='option'][data-variant='switch'] input[type='checkbox']::after {
      display: none;
    }
    [part='option'][data-variant='switch']
      input[type='checkbox']:checked::before {
      transform: translateX(1.1em);
      background: var(--war-color-on-primary, Canvas);
    }
    [part='options'][dir='rtl']
      [part='option'][data-variant='switch']
      input[type='checkbox']:checked::before {
      transform: translateX(-1.1em);
    }
    [part='options'][data-orientation='horizontal'] {
      grid-auto-flow: column;
      grid-auto-columns: max-content;
      overflow-x: auto;
    }
    [part='options'][data-orientation='wrap'] {
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    }
    :host([size='small']) {
      --war-checkbox-group-gap: 0.25rem;
      font-size: 0.875em;
    }
    :host([size='large']) {
      --war-checkbox-group-gap: 0.75rem;
      font-size: 1.125em;
    }
    [part='validation-error'] {
      color: var(--war-color-danger, currentColor);
    }
    [part='validation-warning'] {
      color: var(--war-color-warning, currentColor);
    }
    [part='validation-success'] {
      color: var(--war-color-success, currentColor);
    }
    [part='more'] {
      justify-self: start;
    }
    [part='option']:focus-within {
      outline: var(--war-focus-ring-width, 2px) solid
        var(--war-focus-ring-color, currentColor);
      outline-offset: var(--war-focus-ring-offset, 2px);
    }
    [part='tooltip'] {
      display: none;
      position: absolute;
      z-index: 2;
      padding: 0.375rem 0.5rem;
      background: var(--war-color-surface, Canvas);
      border: 1px solid currentColor;
    }
    [part='option']:hover [part='tooltip'],
    :host([show-on-focus]) [part='option']:focus-within [part='tooltip'] {
      display: block;
    }
    [part='visually-hidden'] {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
    :host([touch-targets]) [part='option'] {
      min-block-size: max(2.75rem, 44px);
      padding-block: 0.375rem;
    }
    :host([motion='reduce']) *,
    :host([motion='reduce']) *::before,
    :host([motion='reduce']) *::after {
      scroll-behavior: auto !important;
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
    @media (forced-colors: active) {
      input[type='checkbox'] {
        forced-color-adjust: none;
        border-color: CanvasText;
        color: CanvasText;
      }
      input[type='checkbox']:checked {
        background: Highlight;
        border-color: Highlight;
      }
      input[type='checkbox']:checked::after {
        border-color: HighlightText;
      }
      [part='option']:focus-within {
        outline-color: Highlight;
      }
      [part='validation-error'] {
        color: Mark;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      input[type='checkbox']::after,
      [part='option'][data-variant='switch'] input[type='checkbox']::before {
        transition: none;
      }
    }
    [part='tags'] {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
    }
    [part='tag'] {
      border: 1px solid currentColor;
      border-radius: 999px;
      padding-inline: 0.4em;
      font-size: 0.75em;
    }
    [part='empty'],
    [part='loading'] {
      color: var(--war-color-muted, currentColor);
    }
    [part='select-all'],
    [part='summary'],
    [part='selected-chips'] {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }
    [part='error'] {
      color: var(--war-color-danger, currentColor);
    }
    :host([disabled]) {
      opacity: 0.7;
    }
    [part='fieldset'] {
      padding: var(--war-cbg-padding, 0);
      border-radius: var(--war-cbg-radius, var(--war-radius-medium, 0.5rem));
      box-shadow: var(--war-cbg-shadow, none);
      background: var(--war-cbg-surface, transparent);
      color: var(--war-cbg-color, inherit);
      font-family: var(--war-cbg-font-family, inherit);
      font-size: var(--war-cbg-font-size, inherit);
    }
    [part='legend'],
    [part='heading'] {
      font-weight: var(--war-cbg-legend-weight, 600);
    }
    [part='label'] {
      font-weight: var(--war-cbg-label-weight, 400);
      line-height: var(--war-cbg-line-height, 1.4);
      overflow-wrap: anywhere;
    }
    [part='count'] {
      font-variant-numeric: var(--war-cbg-numeric, tabular-nums);
    }
    [part='option'] input[type='checkbox'] {
      border-width: var(--war-cbg-border-width, 1px);
    }
    [part='option'] input[type='checkbox']:checked {
      border-color: var(
        --war-cbg-accent,
        var(--war-color-primary, currentColor)
      );
      background: var(--war-cbg-accent, var(--war-color-primary, currentColor));
    }
    :host([data-war-theme-active='light']) {
      color-scheme: light;
    }
    :host([data-war-theme-active='dark']) {
      color-scheme: dark;
    }
    :host([data-war-theme-active='auto']) {
      color-scheme: light dark;
    }
    :host([data-war-theme-active='light']) [part='fieldset'],
    :host([data-war-theme-active='dark']) [part='fieldset'],
    :host([data-war-theme-active='auto']) [part='fieldset'] {
      background: var(--war-cbg-surface, Canvas);
      color: var(--war-cbg-color, CanvasText);
    }
    :host([data-war-theme-active='high-contrast']) [part='fieldset'] {
      background: Canvas;
      color: CanvasText;
    }
    :host([data-war-theme-active='high-contrast']) [part='option'] {
      border: 2px solid CanvasText;
      padding: 0.5rem;
    }
    :host([data-war-theme-active='high-contrast'])
      [part='option']:focus-within {
      outline: 4px solid Highlight;
    }
    :host([data-war-theme-active='high-contrast'])
      [part='option']:has(input:checked)
      [part='label'] {
      text-decoration: underline;
      font-weight: 700;
    }
    :host([data-war-density-active='compact']) {
      --war-checkbox-group-gap: var(--war-cbg-gap, 0.125rem);
    }
    :host([data-war-density-active='compact']) [part='option'] {
      min-block-size: 1.75rem;
    }
    :host([data-war-density-active='comfortable']) {
      --war-checkbox-group-gap: var(--war-cbg-gap, 0.5rem);
    }
    :host([data-war-density-active='spacious']) {
      --war-checkbox-group-gap: var(--war-cbg-gap, 1rem);
    }
    :host([data-war-density-active='spacious']) [part='option'] {
      min-block-size: 3.5rem;
    }
    [part='options'] {
      gap: var(--war-cbg-gap, var(--war-checkbox-group-gap, 0.5rem));
    }
    :host([palette='categorical']) [data-swatch='0'] {
      --war-cbg-accent: var(
        --war-cbg-palette-1,
        var(--war-color-primary, Highlight)
      );
    }
    :host([palette='categorical']) [data-swatch='1'] {
      --war-cbg-accent: var(
        --war-cbg-palette-2,
        var(--war-color-success, currentColor)
      );
    }
    :host([palette='categorical']) [data-swatch='2'] {
      --war-cbg-accent: var(
        --war-cbg-palette-3,
        var(--war-color-warning, currentColor)
      );
    }
    :host([palette='categorical']) [data-swatch='3'] {
      --war-cbg-accent: var(
        --war-cbg-palette-4,
        var(--war-color-danger, currentColor)
      );
    }
    :host([palette='categorical']) [data-swatch='4'] {
      --war-cbg-accent: var(--war-cbg-palette-5, currentColor);
    }
    :host([palette='sequential']) [data-swatch='0'] {
      --war-cbg-accent: var(
        --war-cbg-palette-1,
        color-mix(in srgb, var(--war-color-primary, Highlight) 55%, Canvas)
      );
    }
    :host([palette='sequential']) [data-swatch='1'] {
      --war-cbg-accent: var(
        --war-cbg-palette-2,
        color-mix(in srgb, var(--war-color-primary, Highlight) 66%, Canvas)
      );
    }
    :host([palette='sequential']) [data-swatch='2'] {
      --war-cbg-accent: var(
        --war-cbg-palette-3,
        color-mix(in srgb, var(--war-color-primary, Highlight) 77%, Canvas)
      );
    }
    :host([palette='sequential']) [data-swatch='3'] {
      --war-cbg-accent: var(
        --war-cbg-palette-4,
        color-mix(in srgb, var(--war-color-primary, Highlight) 88%, Canvas)
      );
    }
    :host([palette='sequential']) [data-swatch='4'] {
      --war-cbg-accent: var(
        --war-cbg-palette-5,
        var(--war-color-primary, Highlight)
      );
    }
    :host([palette='diverging']) [data-swatch='0'] {
      --war-cbg-accent: var(
        --war-cbg-palette-1,
        var(--war-color-primary, Highlight)
      );
    }
    :host([palette='diverging']) [data-swatch='1'] {
      --war-cbg-accent: var(
        --war-cbg-palette-2,
        color-mix(in srgb, var(--war-color-primary, Highlight) 60%, Canvas)
      );
    }
    :host([palette='diverging']) [data-swatch='2'] {
      --war-cbg-accent: var(--war-cbg-palette-3, GrayText);
    }
    :host([palette='diverging']) [data-swatch='3'] {
      --war-cbg-accent: var(
        --war-cbg-palette-4,
        color-mix(in srgb, var(--war-color-danger, currentColor) 60%, Canvas)
      );
    }
    :host([palette='diverging']) [data-swatch='4'] {
      --war-cbg-accent: var(
        --war-cbg-palette-5,
        var(--war-color-danger, currentColor)
      );
    }
    :host([palette]:not([palette=''])) [part='option'] {
      border-inline-start: 0.25rem solid var(--war-cbg-accent);
      padding-inline-start: 0.5rem;
    }
    :host([writing='vertical']) [part='options'] {
      writing-mode: vertical-rl;
      max-block-size: 20rem;
    }
    :host(:lang(th)) [part='label'],
    :host(:lang(hi)) [part='label'],
    :host(:lang(ar)) [part='label'] {
      line-height: var(--war-cbg-line-height, 1.8);
    }
    :host([data-width='narrow']) [part='options'] {
      grid-template-columns: minmax(0, 1fr) !important;
      grid-auto-flow: row;
    }
    :host([data-width='narrow']) [part='description'],
    :host([data-width='narrow']) [part='tags'] {
      font-size: 0.75em;
    }
    [part='pager'] {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    [part='render-error'],
    [part='feature'][data-state='failed'] {
      color: var(--war-color-danger, currentColor);
    }
  `;

  declare options: readonly unknown[];
  declare fields: WarCheckboxGroupFields;
  declare value?: readonly unknown[];
  declare defaultValue: readonly unknown[];
  declare label: string;
  declare name: string;
  declare filterable: boolean;
  declare query: string;
  declare loading: boolean;
  declare disabled: boolean;
  declare orientation: 'vertical' | 'horizontal' | 'wrap';
  declare columns: number;
  declare variant: 'checkbox' | 'card' | 'button' | 'switch';
  declare labelPosition: 'before' | 'after';
  declare size: 'small' | 'medium' | 'large';
  declare legend: string;
  declare caption: string;
  declare error: string;
  declare warning: string;
  declare success: string;
  declare maxVisible: number;
  declare maxHeight: number;
  declare indicator: 'checkbox' | 'circle' | 'square';
  declare validateOn: 'change' | 'blur' | 'submit' | 'manual';
  declare validators: readonly WarCheckboxGroupValidator[];
  declare persistKey: string;
  declare actions: boolean;
  declare linkedTo: string;
  declare counts: boolean;
  declare reorderable: boolean;
  declare roving: boolean;
  declare announce: boolean;
  declare announceLevel: 'polite' | 'assertive' | 'off';
  declare textAlternative: 'off' | 'visible' | 'sr-only';
  declare keyboardAlternatives: boolean;
  declare tooltip: string;
  declare showOnFocus: boolean;
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: boolean;
  declare changeSummary: boolean;
  declare controlled: boolean;
  declare required: boolean;
  declare min: number;
  declare max: number;
  declare showSelectAll: boolean;
  declare rangeSelect: boolean;
  declare keepHidden: boolean;
  declare showSummary: boolean;
  declare theme: '' | 'auto' | 'light' | 'dark' | 'high-contrast';
  declare density: '' | 'compact' | 'comfortable' | 'spacious';
  declare palette: '' | 'categorical' | 'sequential' | 'diverging';
  declare messages: Readonly<Record<string, Message>>;
  declare numberLocale: string;
  declare numberOptions: Intl.NumberFormatOptions;
  declare numberingSystem: string;
  declare dateFormat: 'short' | 'medium' | 'long' | 'relative';
  declare timeZone: string;
  declare calendar: string;
  declare currency: string;
  declare unit: string;
  declare sort: 'none' | 'asc' | 'desc';
  declare truncate: number;
  declare pseudoLocale: boolean;
  declare writing: 'horizontal' | 'vertical';
  declare clock: () => number;
  declare adapter?: (data: unknown) => readonly unknown[];
  declare pageSize: number;
  declare paused: boolean;
  declare lazy: boolean;
  declare testHooks: boolean;
  declare diagnostics: boolean;
  declare renderOption?: (option: unknown) => string;

  private readonly localize = new LocalizeController(this);
  private page = 0;
  private visibleOnScreen = false;
  private visibility?: IntersectionObserver;
  private resize?: ResizeObserver;
  private renderCount = 0;
  private renderStart = 0;
  private lastRenderMs = 0;
  private renderFailure = false;
  private readonly lastGoodCustom = new Map<unknown, unknown>();
  private readonly features = new Map<string, 'loading' | 'ready' | 'failed'>();
  private log: string[] = [];
  private selectedSet = new Set<unknown>();
  private renderedTotal = 0;
  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private internalValue: readonly unknown[] = [];
  private selectionTouched = false;
  private loader?: () => Promise<readonly unknown[]>;
  private rangeAnchor?: unknown;
  private shiftClick = false;
  private expanded = false;
  private touchedState = false;
  private validationRun = 0;
  private typeahead = '';
  private typeaheadTimer?: ReturnType<typeof setTimeout>;
  private announcementTimer?: ReturnType<typeof setTimeout>;
  private pendingAnnouncement = '';
  private missingNameReported = false;
  private limitError?: string;
  private renderedOptionIndex = 0;
  private normalizeCache?: {
    options: readonly unknown[];
    adapter?: (data: unknown) => readonly unknown[];
    fields: WarCheckboxGroupFields;
    normalized: WarCheckboxGroupOption[];
  };

  constructor() {
    super();
    this.options = [];
    this.fields = {};
    this.defaultValue = [];
    this.label = '';
    this.name = '';
    this.filterable = false;
    this.query = '';
    this.loading = false;
    this.disabled = false;
    this.orientation = 'vertical';
    this.columns = 0;
    this.variant = 'checkbox';
    this.labelPosition = 'after';
    this.size = 'medium';
    this.legend = '';
    this.caption = '';
    this.error = '';
    this.warning = '';
    this.success = '';
    this.maxVisible = 0;
    this.maxHeight = 0;
    this.indicator = 'checkbox';
    this.validateOn = 'change';
    this.validators = [];
    this.persistKey = '';
    this.actions = false;
    this.linkedTo = '';
    this.counts = false;
    this.reorderable = false;
    this.roving = false;
    this.announce = false;
    this.announceLevel = 'polite';
    this.textAlternative = 'off';
    this.keyboardAlternatives = false;
    this.tooltip = '';
    this.showOnFocus = true;
    this.motion = 'auto';
    this.touchTargets = false;
    this.changeSummary = false;
    this.controlled = false;
    this.required = false;
    this.min = 0;
    this.max = Number.POSITIVE_INFINITY;
    this.showSelectAll = false;
    this.rangeSelect = false;
    this.keepHidden = true;
    this.showSummary = false;
    this.pageSize = 0;
    this.paused = false;
    this.lazy = false;
    this.testHooks = false;
    this.diagnostics = false;
    this.messages = {};
    this.numberLocale = '';
    this.numberOptions = {};
    this.numberingSystem = '';
    this.dateFormat = 'medium';
    this.timeZone = '';
    this.calendar = '';
    this.currency = '';
    this.unit = '';
    this.sort = 'none';
    this.truncate = 0;
    this.pseudoLocale = false;
    this.writing = 'horizontal';
    this.clock = () => Date.now();
    this.theme = '';
    this.density = '';
    this.palette = '';
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.renderStart = performance.now();
    if (changed.has('options')) this.renderFailure = false;
    if (
      changed.has('options') ||
      changed.has('query') ||
      changed.has('pageSize')
    )
      this.page = 0;
    if (
      changed.has('options') ||
      changed.has('query') ||
      changed.has('maxVisible')
    )
      this.expanded = false;
    if (
      (changed.has('defaultValue') || changed.has('options')) &&
      !this.selectionTouched &&
      this.value === undefined
    ) {
      const defaults: readonly unknown[] = Array.isArray(this.defaultValue)
        ? (this.defaultValue as readonly unknown[])
        : [];
      const available = this.flatten(this.mappedOptions());
      this.internalValue = available.length
        ? defaults.filter(
            (value, index) =>
              defaults.findIndex((candidate) => Object.is(candidate, value)) ===
                index &&
              available.some(
                (option) =>
                  Object.is(option.value, value) && !this.isDisabled(option),
              ),
          )
        : [...defaults];
    }
  }

  protected override firstUpdated(): void {
    this.readMarkupData();
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.renderCount += 1;
    this.lastRenderMs = performance.now() - this.renderStart;
    this.syncForm();
    this.syncAppearance();
    if (
      !this.missingNameReported &&
      !this.label &&
      !this.getAttribute('aria-label') &&
      !this.getAttribute('aria-labelledby')
    ) {
      this.missingNameReported = true;
      this.emit('checkbox-group-accessibility-warning', {
        issue: 'missing-accessible-name',
      });
    }
    if (changed.has('query') && !this.keepHidden) {
      const visible = this.flatten(this.visibleOptions(this.mappedOptions()));
      const next = this.selectedValues.filter((value) =>
        visible.some((option) => Object.is(option.value, value)),
      );
      if (next.length !== this.selectedCount) this.applyValue(next, 'clear');
    }
  }

  /** Built-in text, honouring `messages` overrides and the pseudo-locale. */
  private text(key: string, values?: MessageValues): string {
    const override = this.messages?.[key];
    const message =
      override !== undefined && !validateMessage(override).length
        ? formatMessage(override, this.localize.locale, values)
        : this.localize.message(key, values);
    return this.pseudoLocale ? pseudoCheckboxGroupText(message) : message;
  }

  private get formatLocale(): string {
    const base = this.numberLocale || this.localize.locale;
    try {
      const options: Intl.LocaleOptions = {};
      if (this.numberingSystem) options.numberingSystem = this.numberingSystem;
      if (this.calendar) options.calendar = this.calendar;
      return new Intl.Locale(base, options).toString();
    } catch {
      return this.localize.locale;
    }
  }

  private get textDirection(): 'ltr' | 'rtl' {
    return this.pseudoLocale ? 'rtl' : this.localize.direction;
  }

  /** Formats the count, amount and date of one option for the active locale. */
  formatOptionValues(option: WarCheckboxGroupOption): string[] {
    const locale = this.formatLocale;
    const parts: string[] = [];
    if (typeof option.amount === 'number') {
      const options: Intl.NumberFormatOptions = this.currency
        ? { style: 'currency', currency: this.currency }
        : this.unit
          ? { style: 'unit', unit: this.unit }
          : this.numberOptions;
      try {
        parts.push(formatNumber(option.amount, locale, options));
      } catch {
        parts.push(formatNumber(option.amount, locale));
      }
    }
    const raw = option.date;
    if (typeof raw === 'string' || raw instanceof Date) {
      const date = new Date(raw);
      if (!Number.isNaN(date.getTime())) {
        parts.push(
          this.dateFormat === 'relative'
            ? formatRelativeTime(
                Math.round((date.getTime() - this.clock()) / 86_400_000),
                'day',
                locale,
                { numeric: 'auto' },
              )
            : formatDate(date, locale, {
                dateStyle: this.dateFormat,
                timeZone: this.timeZone || undefined,
              }),
        );
      }
    }
    return parts;
  }

  private sortOptions(
    options: WarCheckboxGroupOption[],
  ): WarCheckboxGroupOption[] {
    if (this.sort !== 'asc' && this.sort !== 'desc') return options;
    const collator = new Intl.Collator(this.localize.locale, { numeric: true });
    const sign = this.sort === 'asc' ? 1 : -1;
    return [...options].sort(
      (a, b) =>
        (a.group ?? '').localeCompare(b.group ?? '') ||
        sign * collator.compare(a.label ?? '', b.label ?? ''),
    );
  }

  private syncAppearance(): void {
    const theme =
      this.theme ||
      this.closest('[data-war-theme]')?.getAttribute('data-war-theme') ||
      '';
    const density =
      this.density ||
      this.closest('[data-war-density]')?.getAttribute('data-war-density') ||
      '';
    const states: Record<string, string | undefined> = {
      'data-war-theme-active': theme || undefined,
      'data-war-density-active': density || undefined,
      'data-selection': this.selectionState,
      'data-empty': this.mappedOptions().length ? undefined : '',
      'data-loading': this.loading ? '' : undefined,
      'data-invalid': this.error || !this.valid ? '' : undefined,
    };
    for (const [name, value] of Object.entries(states)) {
      if (value === undefined) this.removeAttribute(name);
      else this.setAttribute(name, value);
    }
    // CSSOM writes stay valid under a strict style-src policy.
    const list = this.renderRoot.querySelector<HTMLElement>('[part="options"]');
    const columns = this.effectiveColumns;
    const height = this.effectiveMaxHeight;
    list?.style.setProperty(
      'grid-template-columns',
      columns ? `repeat(${columns},minmax(0,1fr))` : '',
    );
    list?.style.setProperty('max-block-size', height ? `${height}px` : '');
    list?.style.setProperty('overflow', height ? 'auto' : '');
  }

  formResetCallback(): void {
    this.resetState();
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled;
  }

  private syncForm(): void {
    if (!this.internals) return;
    if (this.disabled || !this.name) this.internals.setFormValue(null);
    else {
      const formData = new FormData();
      for (const value of this.selectedValues)
        formData.append(this.name, displayValue(value));
      this.internals.setFormValue(formData);
    }
    const anchor =
      this.renderRoot.querySelector<HTMLInputElement>(
        'input[type="checkbox"]',
      ) ?? undefined;
    if (this.disabled) this.internals.setValidity({});
    else if (this.selectedCount < this.effectiveMinimum) {
      const valueMissing = this.required && this.selectedCount === 0;
      this.internals.setValidity(
        valueMissing ? { valueMissing: true } : { rangeUnderflow: true },
        this.limitMessage(),
        anchor,
      );
    } else if (this.selectedCount > this.effectiveMaximum) {
      this.internals.setValidity(
        { rangeOverflow: true },
        this.limitMessage(),
        anchor,
      );
    } else this.internals.setValidity({});
  }

  get selectedValues(): readonly unknown[] {
    const selected: readonly unknown[] = Array.isArray(this.value)
      ? (this.value as readonly unknown[])
      : this.internalValue;
    if (!selected.length || !this.optionItems.length) return selected;
    const order = new Map<unknown, number>();
    this.flatten(this.mappedOptions()).forEach((item, index) =>
      order.set(item.value, index),
    );
    return [...selected].sort(
      (left, right) => (order.get(left) ?? -1) - (order.get(right) ?? -1),
    );
  }

  get selectedCount(): number {
    return this.selectedValues.length;
  }

  get hiddenSelectedCount(): number {
    const visible = this.flatten(this.visibleOptions(this.mappedOptions()));
    return this.selectedValues.filter(
      (value) => !visible.some((item) => Object.is(item.value, value)),
    ).length;
  }

  get selectionState(): 'none' | 'partial' | 'all' {
    const selectable = this.flatten(
      this.visibleOptions(this.mappedOptions()),
    ).filter((option) => !this.isDisabled(option));
    if (
      !selectable.length ||
      !this.selectedValues.some((value) =>
        selectable.some((item) => Object.is(item.value, value)),
      )
    )
      return 'none';
    return selectable.every((option) =>
      this.selectedValues.some((value) => Object.is(value, option.value)),
    )
      ? 'all'
      : 'partial';
  }

  get valid(): boolean {
    return (
      this.selectedCount >= this.effectiveMinimum &&
      this.selectedCount <= this.effectiveMaximum
    );
  }

  private get effectiveMinimum(): number {
    return Math.max(
      this.required ? 1 : 0,
      Number.isFinite(this.min) && this.min >= 0 ? this.min : 0,
    );
  }

  private get optionItems(): readonly unknown[] {
    const options: readonly unknown[] = this.options;
    return Array.isArray(options) ? (options as readonly unknown[]) : [];
  }

  private get effectiveMaximum(): number {
    return Number.isFinite(this.max) && this.max >= 0
      ? this.max
      : Number.POSITIVE_INFINITY;
  }

  private get effectiveColumns(): number {
    return Number.isFinite(this.columns) && this.columns > 0
      ? Math.min(12, Math.floor(this.columns))
      : 0;
  }
  private get effectiveMaxVisible(): number {
    return Number.isFinite(this.maxVisible) && this.maxVisible > 0
      ? Math.floor(this.maxVisible)
      : 0;
  }
  private get effectiveMaxHeight(): number {
    return Number.isFinite(this.maxHeight) && this.maxHeight > 0
      ? Math.floor(this.maxHeight)
      : 0;
  }

  private flatten(
    options: readonly WarCheckboxGroupOption[],
  ): WarCheckboxGroupOption[] {
    const flat: WarCheckboxGroupOption[] = [];
    const visit = (items: readonly WarCheckboxGroupOption[]): void => {
      for (const item of items) {
        flat.push(item);
        if (item.children) visit(item.children);
      }
    };
    visit(options);
    return flat;
  }

  private isDisabled(option: WarCheckboxGroupOption): boolean {
    if (this.disabled || option.disabled) return true;
    const dependencies =
      option.dependsOn === undefined
        ? []
        : Array.isArray(option.dependsOn)
          ? option.dependsOn
          : [option.dependsOn];
    if (!dependencies.length) return false;
    const linked =
      this.linkedTo && typeof document !== 'undefined'
        ? (document.getElementById(this.linkedTo) as WarCheckboxGroup | null)
            ?.selectedValues
        : undefined;
    const selectedValues = linked ?? this.selectedValues;
    return dependencies.some(
      (value) => !selectedValues.some((selected) => Object.is(selected, value)),
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener(
      'war-change',
      this.handleSlottedChange as EventListener,
    );
    this.addEventListener('focusout', this.handleTouched);
    this.addEventListener('focusin', this.handleInteraction);
    this.addEventListener('submit', this.handleSubmit as EventListener);
    this.internals?.form?.addEventListener(
      'submit',
      this.handleSubmit as EventListener,
    );
    if (this.linkedTo && typeof document !== 'undefined')
      document.addEventListener(
        'war-checkbox-group-change',
        this.handleLinkedChange as EventListener,
      );
    this.readMarkupData();
    this.restorePersistedValue();
    this.observeLayout();
  }

  override disconnectedCallback(): void {
    this.removeEventListener(
      'war-change',
      this.handleSlottedChange as EventListener,
    );
    this.removeEventListener('focusout', this.handleTouched);
    this.removeEventListener('focusin', this.handleInteraction);
    this.removeEventListener('submit', this.handleSubmit as EventListener);
    this.internals?.form?.removeEventListener(
      'submit',
      this.handleSubmit as EventListener,
    );
    if (typeof document !== 'undefined')
      document.removeEventListener(
        'war-checkbox-group-change',
        this.handleLinkedChange as EventListener,
      );
    if (this.typeaheadTimer) clearTimeout(this.typeaheadTimer);
    if (this.announcementTimer) clearTimeout(this.announcementTimer);
    this.visibility?.disconnect();
    this.resize?.disconnect();
    this.visibility = this.resize = undefined;
    super.disconnectedCallback();
  }

  get dirty(): boolean {
    const initial = Array.isArray(this.defaultValue) ? this.defaultValue : [];
    return (
      initial.length !== this.selectedValues.length ||
      initial.some(
        (value) =>
          !this.selectedValues.some((selected) => Object.is(value, selected)),
      )
    );
  }

  get touched(): boolean {
    return this.touchedState;
  }

  private readonly handleTouched = (): void => {
    this.touchedState = true;
    this.requestUpdate();
    if (this.validateOn === 'blur') void this.validate();
  };

  private readonly handleInteraction = (event: FocusEvent): void => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    this.emit('checkbox-group-interaction', {
      type: 'focus',
      target:
        target.getAttribute('data-value-index') ?? target.tagName.toLowerCase(),
    });
  };

  private readonly handleSubmit = (): void => {
    if (this.validateOn === 'submit') void this.validate();
  };

  private readonly handleLinkedChange = (
    event: CustomEvent<WarCheckboxGroupSelectionDetail>,
  ): void => {
    if (
      event.target instanceof HTMLElement &&
      event.target.id === this.linkedTo
    )
      this.requestUpdate();
  };

  async validate(): Promise<boolean> {
    const run = ++this.validationRun;
    const errors: string[] = [];
    if (!this.valid) errors.push(this.limitMessage());
    const configuredValidators: unknown = this.validators;
    for (const candidate of Array.isArray(configuredValidators)
      ? (configuredValidators as unknown[])
      : []) {
      if (typeof candidate !== 'function') continue;
      const validator = candidate as WarCheckboxGroupValidator;
      try {
        const result = await validator(this.selectedValues, this);
        if (typeof result === 'string' && result) errors.push(result);
      } catch (error) {
        this.emit('checkbox-group-validation-error', { error });
      }
    }
    if (run !== this.validationRun) return false;
    this.error = errors.join(' ');
    this.requestUpdate();
    this.emit('checkbox-group-validity-change', {
      valid: errors.length === 0,
      errors,
    });
    return errors.length === 0;
  }

  focus(options?: FocusOptions): void {
    this.renderRoot
      .querySelector<HTMLElement>(
        'input[type="checkbox"]:not(:disabled), input[type="search"]',
      )
      ?.focus(options);
    this.emit('checkbox-group-interaction', {
      type: 'focus',
      target: 'imperative-api',
    });
  }

  resetState(): void {
    this.touchedState = false;
    this.selectionTouched = false;
    this.error = '';
    this.reset();
  }

  /** Reads `<script type="application/json">` children for build-free pages. */
  private readMarkupData(): void {
    if (this.optionItems.length) return;
    const script = this.querySelector(
      ':scope > script[type="application/json"]',
    );
    if (!script) return;
    try {
      const data: unknown = JSON.parse(script.textContent ?? '');
      if (Array.isArray(data)) this.options = data;
    } catch (error) {
      this.emit('checkbox-group-load-error', { error });
    }
  }

  private observeLayout(): void {
    if (this.lazy && typeof IntersectionObserver !== 'undefined') {
      this.visibility = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        this.visibleOnScreen = true;
        this.visibility?.disconnect();
        this.requestUpdate();
      });
      this.visibility.observe(this);
    }
    if (typeof ResizeObserver !== 'undefined') {
      this.resize = new ResizeObserver((entries) =>
        this.applyWidth(entries[0]?.contentRect.width ?? 0),
      );
      this.resize.observe(this);
    }
  }

  /** Records the container width class; hidden containers are ignored. */
  applyWidth(width: number): void {
    if (!(width > 0)) return;
    const next = width < 320 ? 'narrow' : width < 640 ? 'medium' : 'wide';
    if (this.getAttribute('data-width') !== next)
      this.setAttribute('data-width', next);
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    this.log = [...(this.log ?? []).slice(-19), `war-${name}`];
    return super.emit(name, detail, options);
  }

  /** Names of the last twenty events, oldest first. */
  get eventLog(): readonly string[] {
    return [...this.log];
  }

  get renderStats(): Readonly<{ renders: number; lastMs: number }> {
    return { renders: this.renderCount, lastMs: this.lastRenderMs };
  }

  /** Serializable state for tests and bug reports. */
  snapshot() {
    return {
      value: [...this.selectedValues],
      selection: this.selectionState,
      options: this.flatten(this.mappedOptions()).length,
      invalidOptions: this.invalidOptionCount,
      loading: this.loading,
      disabled: this.disabled,
      query: this.query,
      page: this.page,
    };
  }

  get invalidOptionCount(): number {
    if (!Array.isArray(this.options)) return 1;
    return (
      this.mappedOptions().length - uniqueOptions(this.mappedOptions()).length
    );
  }

  /** Loads an optional feature once; failures leave the group usable. */
  async loadFeature<T>(
    name: string,
    loader: () => Promise<T>,
  ): Promise<T | undefined> {
    this.features.set(name, 'loading');
    this.requestUpdate();
    try {
      const result = await loader();
      this.features.set(name, 'ready');
      return result;
    } catch (error) {
      this.features.set(name, 'failed');
      this.emit('checkbox-group-error', { source: name, error });
      return undefined;
    } finally {
      this.requestUpdate();
    }
  }

  /** Clears the error state and renders custom content again. */
  retry(): void {
    this.renderFailure = false;
    this.requestUpdate();
  }

  private customContent(option: WarCheckboxGroupOption): unknown {
    try {
      const content: unknown = this.renderOption?.(option);
      this.lastGoodCustom.set(option.value, content);
      return content;
    } catch (error) {
      if (!this.renderFailure) {
        this.renderFailure = true;
        this.emit('checkbox-group-error', { source: 'renderOption', error });
        queueMicrotask(() => this.requestUpdate());
      }
      return this.lastGoodCustom.get(option.value);
    }
  }

  protected override shouldUpdate(changed: PropertyValues<this>): boolean {
    return !this.paused || changed.has('paused');
  }

  private restorePersistedValue(): void {
    if (
      !this.persistKey ||
      typeof localStorage === 'undefined' ||
      this.value !== undefined
    )
      return;
    try {
      const parsed: unknown = JSON.parse(
        localStorage.getItem(this.persistKey) ?? 'null',
      );
      if (Array.isArray(parsed)) {
        this.internalValue = parsed;
        this.selectionTouched = true;
      }
    } catch {
      /* Storage may be unavailable or contain an invalid payload. */
    }
  }

  private readonly handleSlottedChange = (
    event: CustomEvent<{ checked?: boolean }>,
  ): void => {
    if (this.optionItems.length || !(event.target instanceof HTMLElement))
      return;
    const checkbox = event.target as HTMLElement & {
      checked?: boolean;
      value?: unknown;
    };
    if (typeof checkbox.checked !== 'boolean') return;
    const next = [
      ...this.querySelectorAll<
        HTMLElement & { checked?: boolean; value?: unknown }
      >('war-checkbox'),
    ]
      .filter((item) => item.checked)
      .map((item) => item.value ?? item.getAttribute('value') ?? 'on');
    this.applyValue(next, 'user');
  };

  setOptionsLoader(
    loader: (() => Promise<readonly unknown[]>) | undefined,
  ): void {
    this.loader = loader;
  }

  async loadOptions(): Promise<void> {
    if (!this.loader) return;
    this.loading = true;
    try {
      this.options = await this.loader();
      this.normalizeCache = undefined;
      this.requestUpdate();
    } catch (error) {
      this.emit('checkbox-group-load-error', { error });
    } finally {
      this.loading = false;
    }
  }

  clearSelection(): void {
    this.clear();
  }

  clear(): void {
    this.rangeAnchor = undefined;
    this.applyValue([], 'clear', true);
  }

  reset(): void {
    const defaults = Array.isArray(this.defaultValue) ? this.defaultValue : [];
    const validDefaults = defaults.filter((value) =>
      this.flatten(this.mappedOptions()).some(
        (option) => Object.is(option.value, value) && !this.isDisabled(option),
      ),
    );
    this.applyValue(validDefaults, 'reset', true);
  }

  selectAll(): void {
    const selectable = this.flatten(
      this.visibleOptions(this.mappedOptions()),
    ).filter((option) => !this.isDisabled(option) && !option.exclusive);
    const next = [...this.selectedValues];
    for (const option of selectable)
      if (!next.some((value) => Object.is(value, option.value)))
        next.push(option.value);
    this.applyValue(next, 'select-all');
  }

  invert(): void {
    const selectable = this.flatten(
      this.visibleOptions(this.mappedOptions()),
    ).filter((option) => !this.isDisabled(option));
    const next = [...this.selectedValues];
    for (const option of selectable) {
      const index = next.findIndex((value) => Object.is(value, option.value));
      if (index < 0) next.push(option.value);
      else next.splice(index, 1);
    }
    this.applyValue(next, 'invert');
  }

  clearHiddenSelection(): void {
    const visible = this.flatten(this.visibleOptions(this.mappedOptions()));
    this.applyValue(
      this.selectedValues.filter((value) =>
        visible.some((item) => Object.is(item.value, value)),
      ),
      'clear',
    );
  }

  selectWhere(predicate: (option: unknown) => boolean): void {
    if (typeof predicate !== 'function') return;
    try {
      const matches = this.flatten(this.mappedOptions()).filter(
        (option) => !this.isDisabled(option) && predicate(option),
      );
      const next = [...this.selectedValues];
      for (const option of matches)
        if (!next.some((value) => Object.is(value, option.value)))
          next.push(option.value);
      this.applyValue(next, 'rule');
    } catch (error) {
      this.emit('checkbox-group-rule-error', { error });
    }
  }

  private adapt(
    adapter: (data: unknown) => readonly unknown[],
    source: readonly unknown[],
  ): readonly unknown[] {
    try {
      const rows = adapter(source);
      return Array.isArray(rows) ? (rows as readonly unknown[]) : [];
    } catch (error) {
      this.emit('checkbox-group-load-error', { error });
      return [];
    }
  }

  private mappedOptions(): WarCheckboxGroupOption[] {
    const source = this.optionItems;
    const adapter = this.adapter;
    const fieldsMap =
      this.fields && typeof this.fields === 'object' ? this.fields : {};
    if (
      this.normalizeCache?.options === source &&
      this.normalizeCache.fields === fieldsMap &&
      this.normalizeCache.adapter === adapter
    )
      return this.normalizeCache.normalized;
    const fields = { ...DEFAULT_FIELDS, ...fieldsMap };
    const rows = adapter ? this.adapt(adapter, source) : source;
    const normalized = rows.flatMap((raw) => {
      if (raw === null || typeof raw !== 'object') {
        return [{ value: raw, label: displayValue(raw) }];
      }
      const row = raw as Record<string, unknown>;
      const children = row[fields.children];
      const labelValue = row[fields.label];
      return [
        {
          ...row,
          value: row[fields.value],
          label:
            typeof labelValue === 'string' || typeof labelValue === 'number'
              ? String(labelValue)
              : '',
          description:
            typeof row[fields.description] === 'string'
              ? row[fields.description]
              : undefined,
          disabled: Boolean(row[fields.disabled]),
          hidden: Boolean(row[fields.hidden]),
          group:
            typeof row[fields.group] === 'string'
              ? row[fields.group]
              : undefined,
          icon:
            typeof row[fields.icon] === 'string' ? row[fields.icon] : undefined,
          image:
            typeof row[fields.image] === 'string'
              ? row[fields.image]
              : undefined,
          tags: Array.isArray(row[fields.tags])
            ? (row[fields.tags] as string[])
            : undefined,
          metadata:
            row[fields.metadata] && typeof row[fields.metadata] === 'object'
              ? (row[fields.metadata] as Record<string, unknown>)
              : undefined,
          children: Array.isArray(children) ? children : undefined,
        },
      ];
    });
    this.normalizeCache = {
      options: source,
      adapter,
      fields: fieldsMap,
      normalized,
    };
    return normalized;
  }

  private visibleOptions(
    options: readonly WarCheckboxGroupOption[],
  ): WarCheckboxGroupOption[] {
    const query = (typeof this.query === 'string' ? this.query : '')
      .trim()
      .toLocaleLowerCase(this.localize.locale);
    return this.sortOptions(uniqueOptions(options)).flatMap((option) => {
      if (option.hidden) return [];
      const children = option.children
        ? this.visibleOptions(option.children)
        : undefined;
      if (children && children.length) return [{ ...option, children }];
      if (
        query &&
        !`${option.label ?? ''} ${option.description ?? ''} ${(option.tags ?? []).join(' ')}`
          .toLocaleLowerCase(this.localize.locale)
          .includes(query)
      )
        return [];
      return [{ ...option, children }];
    });
  }

  private applyValue(
    next: readonly unknown[],
    source: WarCheckboxGroupSelectionDetail['source'],
    allowInvalid = false,
  ): void {
    const previousValue = this.selectedValues;
    const detail: WarCheckboxGroupSelectionDetail = {
      value: next,
      previousValue,
      added: next.filter(
        (value) => !previousValue.some((item) => Object.is(item, value)),
      ),
      removed: previousValue.filter(
        (value) => !next.some((item) => Object.is(item, value)),
      ),
      source,
    };
    if (!this.emit('checkbox-group-input', detail, { cancelable: true }))
      return;
    const minimum = this.effectiveMinimum;
    if (
      !allowInvalid &&
      (next.length < minimum || next.length > this.effectiveMaximum)
    ) {
      this.limitError =
        next.length < minimum
          ? minimum === 1 && this.required
            ? this.text('checkboxGroupRequired')
            : this.text('checkboxGroupMinimum', { count: minimum })
          : this.text('checkboxGroupMaximum', {
              count: this.effectiveMaximum,
            });
      this.emit('checkbox-group-limit', {
        selectedCount: next.length,
        min: minimum,
        max: this.effectiveMaximum,
      });
      this.requestUpdate();
      return;
    }
    this.limitError = undefined;
    if (!this.controlled && this.value === undefined) {
      this.internalValue = [...next];
      this.selectionTouched = true;
      this.persistValue();
    }
    if (!this.controlled && this.value === undefined)
      this.emit('checkbox-group-change', detail);
    this.queueAnnouncement(this.describeChanges(previousValue, next));
    if (this.validateOn === 'change') void this.validate();
    this.emit('checkbox-group-interaction', {
      type: 'selection',
      source,
      selectedCount: next.length,
    });
    this.requestUpdate();
  }

  private persistValue(): void {
    if (!this.persistKey || typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(this.persistKey, JSON.stringify(this.internalValue));
    } catch {
      /* Storage is optional. */
    }
  }

  get keymap(): Readonly<Record<string, string>> {
    return Object.freeze({
      Space: 'Toggle focused option',
      ArrowDown: 'Move to the next option when roving is enabled',
      ArrowUp: 'Move to the previous option when roving is enabled',
      Home: 'Move to the first option',
      End: 'Move to the last option',
      'Alt+ArrowUp': 'Move option earlier when reordering is enabled',
      'Alt+ArrowDown': 'Move option later when reordering is enabled',
    });
  }

  describe(): string {
    const options = this.flatten(this.mappedOptions());
    if (!options.length) return this.text('checkboxGroupEmpty');
    return options
      .map(
        (option) =>
          `${option.label || displayValue(option.value)}${this.selectedValues.some((value) => Object.is(value, option.value)) ? `, ${this.text('checkboxGroupSelectedMark')}` : ''}`,
      )
      .join('. ');
  }

  describeChanges(
    previous: readonly unknown[] = [],
    current: readonly unknown[] = this.selectedValues,
  ): string {
    const added = current.filter(
      (value) => !previous.some((item) => Object.is(item, value)),
    ).length;
    const removed = previous.filter(
      (value) => !current.some((item) => Object.is(item, value)),
    ).length;
    return this.text('checkboxGroupChangeSummary', {
      added,
      removed,
      count: current.length,
    });
  }

  private queueAnnouncement(message: string): void {
    if (!this.announce || this.announceLevel === 'off') return;
    this.pendingAnnouncement = message;
    if (this.announcementTimer) clearTimeout(this.announcementTimer);
    this.announcementTimer = setTimeout(
      () => {
        this.announcementTimer = undefined;
        this.requestUpdate();
      },
      WarUITestMode.instantTransitions ? 0 : 80,
    );
  }

  private toggle(value: unknown, checked: boolean, range = false): void {
    const options = this.flatten(this.visibleOptions(this.mappedOptions()));
    const targetIndex = options.findIndex((option) =>
      Object.is(option.value, value),
    );
    const anchorIndex = options.findIndex((option) =>
      Object.is(option.value, this.rangeAnchor),
    );
    if (range && this.rangeSelect && targetIndex >= 0 && anchorIndex >= 0) {
      const start = Math.min(anchorIndex, targetIndex);
      const end = Math.max(anchorIndex, targetIndex);
      const inRange = options
        .slice(start, end + 1)
        .filter((option) => !this.isDisabled(option));
      const next = this.selectedValues.filter(
        (item) => !inRange.some((option) => Object.is(option.value, item)),
      );
      if (checked) next.push(...inRange.map((option) => option.value));
      this.applyValue(next, 'range');
      return;
    }
    const option = options[targetIndex];
    const previous = [...this.selectedValues];
    const exclusive = Boolean(option?.exclusive);
    const next = checked
      ? exclusive
        ? [value]
        : [
            ...previous.filter(
              (item) =>
                !options.some(
                  (candidate) =>
                    candidate.exclusive && Object.is(candidate.value, item),
                ),
            ),
            ...(previous.some((item) => Object.is(item, value)) ? [] : [value]),
          ]
      : previous.filter((item) => !Object.is(item, value));
    this.rangeAnchor = value;
    this.applyValue(next, 'user');
  }

  private handleRangeKeydown(
    event: KeyboardEvent,
    option: WarCheckboxGroupOption,
    index: number,
  ): void {
    const inputs = [
      ...this.renderRoot.querySelectorAll<HTMLInputElement>(
        '[data-value-index] input[type="checkbox"]',
      ),
    ];
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      inputs[event.key === 'Home' ? 0 : inputs.length - 1]?.focus();
      return;
    }
    if (
      this.roving &&
      ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(event.key)
    ) {
      event.preventDefault();
      const forward = this.textDirection === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
      const direction = ['ArrowDown', forward].includes(event.key) ? 1 : -1;
      const options = this.flatten(
        this.visibleOptions(this.mappedOptions()),
      ).filter((item) => !this.isDisabled(item));
      const current = options.findIndex((item) =>
        Object.is(item.value, option.value),
      );
      const next = options.length
        ? options[(current + direction + options.length) % options.length]
        : undefined;
      if (next) {
        const nextIndex = this.flatten(
          this.visibleOptions(this.mappedOptions()),
        ).findIndex((item) => Object.is(item.value, next.value));
        inputs[nextIndex]?.focus();
      }
      return;
    }
    if (
      this.roving &&
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      this.typeahead += event.key.toLocaleLowerCase(this.localize.locale);
      if (this.typeaheadTimer) clearTimeout(this.typeaheadTimer);
      this.typeaheadTimer = setTimeout(() => {
        this.typeahead = '';
      }, 700);
      const options = this.flatten(this.visibleOptions(this.mappedOptions()));
      const start = options.findIndex((item) =>
        Object.is(item.value, option.value),
      );
      for (let offset = 1; offset <= options.length; offset++) {
        const candidateIndex = (start + offset) % options.length;
        const candidate = options[candidateIndex];
        if (
          candidate &&
          !this.isDisabled(candidate) &&
          (candidate.label ?? displayValue(candidate.value))
            .toLocaleLowerCase(this.localize.locale)
            .startsWith(this.typeahead)
        ) {
          inputs[candidateIndex]?.focus();
          break;
        }
      }
      return;
    }
    if (
      !this.rangeSelect ||
      !event.shiftKey ||
      !['ArrowDown', 'ArrowUp'].includes(event.key)
    )
      return;
    event.preventDefault();
    if (this.rangeAnchor === undefined) this.rangeAnchor = option.value;
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex = index + direction;
    const next = this.flatten(this.visibleOptions(this.mappedOptions()))[
      nextIndex
    ];
    if (next && !this.isDisabled(next)) {
      this.toggle(next.value, true, true);
      this.renderRoot
        .querySelectorAll<HTMLInputElement>(
          '[data-value-index] input[type="checkbox"]',
        )
        [nextIndex]?.focus();
    }
  }

  private reorderOption(from: number, to: number): void {
    const options = [...this.mappedOptions()];
    if (
      from < 0 ||
      to < 0 ||
      from >= options.length ||
      to >= options.length ||
      from === to
    )
      return;
    const [moved] = options.splice(from, 1);
    if (!moved) return;
    options.splice(to, 0, moved);
    this.options = options;
    this.normalizeCache = undefined;
    this.emit('checkbox-group-reorder', {
      options,
      moved: moved.value,
      from,
      to,
    });
    this.requestUpdate();
  }

  private optionTemplate(
    option: WarCheckboxGroupOption,
    index: number,
  ): TemplateResult {
    const checked = this.selectedSet.has(option.value);
    const linkedGroup =
      this.linkedTo && typeof document !== 'undefined'
        ? (document.getElementById(this.linkedTo) as WarCheckboxGroup | null)
        : null;
    const linkedValue = linkedGroup?.selectedValues ?? [];
    const linkedMatch =
      !this.linkedTo ||
      option.dependsOn === undefined ||
      (Array.isArray(option.dependsOn)
        ? option.dependsOn
        : [option.dependsOn]
      ).some((value) =>
        linkedValue.some((selected) => Object.is(value, selected)),
      );
    const disabled =
      this.isDisabled(option) ||
      !linkedMatch ||
      (this.selectedSet.size >= this.effectiveMaximum && !checked) ||
      (this.selectedSet.size <= this.effectiveMinimum && checked);
    const id = `${this.id || 'checkbox-group'}-option-${index}`;
    const descriptionId = `${id}-description`;
    const image = safeImageSource(option.image);
    const tooltip =
      typeof option.tooltip === 'string' ? option.tooltip : this.tooltip;
    const optionCount = this.renderedTotal;
    const custom = this.customContent(option);
    const customTemplate =
      custom && typeof custom === 'object' && 'strings' in custom
        ? (custom as TemplateResult)
        : nothing;
    const optionIndex = this.reorderable
      ? this.optionItems.findIndex((item) =>
          Object.is((item as WarCheckboxGroupOption)?.value, option.value),
        )
      : index;
    const label = option.label || displayValue(option.value);
    return html`<label
      part="option"
      data-value-index=${index}
      data-variant=${this.variant}
      data-swatch=${index % 5}
      data-testid=${this.testHooks ? `war-cbg-option-${displayValue(option.value)}` : nothing}
      data-checked=${checked ? 'true' : 'false'}
      data-disabled=${disabled ? 'true' : 'false'}
      data-label-position=${this.labelPosition}
      ?draggable=${this.reorderable}
      @dragstart=${(event: DragEvent) => {
        event.dataTransfer?.setData('text/plain', String(optionIndex));
      }}
      @dragover=${(event: DragEvent) => {
        if (this.reorderable) event.preventDefault();
      }}
      @drop=${(event: DragEvent) => {
        if (!this.reorderable) return;
        event.preventDefault();
        this.reorderOption(
          Number(event.dataTransfer?.getData('text/plain')),
          optionIndex,
        );
      }}
    >
      <input
        type="checkbox"
        .checked=${checked}
        .disabled=${disabled}
        .value=${displayValue(option.value)}
        aria-describedby=${[option.description ? descriptionId : '', tooltip ? `${id}-tooltip` : ''].filter(Boolean).join(' ') || nothing}
        aria-posinset=${index + 1}
        aria-setsize=${optionCount}
        tabindex=${this.roving ? (index === 0 ? '0' : '-1') : nothing}
        @focus=${(event: FocusEvent) => {
          this.rangeAnchor ??= option.value;
          this.handleInteraction(event);
        }}
        @focusout=${this.handleTouched}
        @keydown=${(event: KeyboardEvent) => {
          if (
            this.reorderable &&
            event.altKey &&
            ['ArrowUp', 'ArrowDown'].includes(event.key)
          ) {
            event.preventDefault();
            this.reorderOption(
              optionIndex,
              optionIndex + (event.key === 'ArrowUp' ? -1 : 1),
            );
          } else this.handleRangeKeydown(event, option, index);
        }}
        @blur=${this.handleTouched}
        @click=${(event: MouseEvent) => {
          this.shiftClick = event.shiftKey;
          if (!event.shiftKey) this.rangeAnchor = option.value;
        }}
        @change=${(event: Event) => {
          this.toggle(
            option.value,
            (event.currentTarget as HTMLInputElement).checked,
            this.shiftClick,
          );
          this.shiftClick = false;
        }}
      />
      <span part="content">
        ${image ? html`<img part="visual" src=${image} alt="" loading="lazy" />` : nothing}
        ${option.icon ? html`<span part="visual" aria-hidden="true">${option.icon}</span>` : nothing}
        <span part="label" title=${this.truncate ? label : nothing}
          ><bdi>${middleTruncateCheckboxLabel(label, this.truncate)}</bdi
          >${this.counts && typeof option.count === 'number' ? html` <span part="count" aria-label=${this.text('checkboxGroupResults', { count: option.count })}>${formatNumber(option.count, this.formatLocale, this.numberOptions)}</span>` : nothing}${!linkedMatch ? html`<span part="linked-status" role="status">${this.text('checkboxGroupLinked')}</span>` : nothing}</span
        >
        ${this.formatOptionValues(option).map((value) => html`<bdi part="formatted">${value}</bdi>`)}
        ${tooltip ? html`<span id=${`${id}-tooltip`} part="tooltip" role="tooltip"><slot name=${`tooltip-${displayValue(option.value)}`}>${tooltip}</slot></span>` : nothing}
        ${option.description ? html`<span id=${descriptionId} part="description"><bdi>${option.description}</bdi></span>` : nothing}
        ${option.tags?.length ? html`<span part="tags">${option.tags.map((tag) => html`<span part="tag">${tag}</span>`)}</span>` : nothing}
        ${option.metadata ? html`<span part="metadata">${Object.entries(option.metadata).map(([key, value]) => html`<span data-metadata-key=${key}>${key}: ${String(value)}</span>`)}</span>` : nothing}
        <slot name=${`option-${displayValue(option.value)}`}></slot>
        ${typeof custom === 'string' ? html`<span part="custom">${custom}</span>` : customTemplate}
      </span>
    </label>`;
  }

  private renderOptionTemplates(
    options: readonly WarCheckboxGroupOption[],
    depth = 0,
  ): { key: unknown; template: TemplateResult }[] {
    const rendered: { key: unknown; template: TemplateResult }[] = [];
    let activeGroup: string | undefined;
    options.forEach((option) => {
      if (option.group && option.group !== activeGroup) {
        activeGroup = option.group;
        rendered.push({
          key: `heading:${activeGroup}`,
          // prettier-ignore
          template: html`<div part="heading" role="presentation">${activeGroup}</div>`,
        });
      }
      rendered.push({
        key: option.value,
        template: this.optionTemplate(option, this.renderedOptionIndex++),
      });
      if (option.children?.length)
        rendered.push(
          ...this.renderOptionTemplates(option.children, depth + 1),
        );
    });
    return rendered;
  }

  protected override render(): TemplateResult {
    const allOptions = this.mappedOptions();
    const hasOptions = allOptions.length > 0;
    const options = this.visibleOptions(allOptions);
    const flatOptions = this.flatten(options);
    const limit = this.effectiveMaxVisible;
    const remainingCount =
      limit && !this.expanded ? Math.max(0, flatOptions.length - limit) : 0;
    this.selectedSet = new Set(this.selectedValues);
    this.renderedTotal = flatOptions.length;
    const size =
      Number.isFinite(this.pageSize) && this.pageSize > 0
        ? Math.floor(this.pageSize)
        : 0;
    const pages = size ? Math.max(1, Math.ceil(flatOptions.length / size)) : 1;
    const page = Math.min(this.page, pages - 1);
    const renderedOptions = size
      ? flatOptions
          .slice(page * size, (page + 1) * size)
          .map((option) => ({ ...option, children: undefined }))
      : remainingCount
        ? flatOptions.slice(0, limit)
        : options;
    const describedBy =
      [
        this.getAttribute('aria-describedby') ?? '',
        this.caption ? `${this.id || 'checkbox-group'}-caption` : '',
        this.error ? `${this.id || 'checkbox-group'}-error` : '',
        this.warning ? `${this.id || 'checkbox-group'}-warning` : '',
        this.success ? `${this.id || 'checkbox-group'}-success` : '',
        this.textAlternative !== 'off'
          ? `${this.id || 'checkbox-group'}-text-alternative`
          : '',
      ]
        .filter(Boolean)
        .join(' ') || nothing;
    this.renderedOptionIndex = size ? page * size : 0;
    if (this.lazy && !this.visibleOnScreen && this.visibility)
      return html`<div part="placeholder" role="status">
        ${this.text('checkboxGroupLoading')}
      </div>`;
    return html`<fieldset
      part="fieldset"
      ?disabled=${this.disabled}
      aria-label=${this.getAttribute('aria-label') || this.label || nothing}
      aria-labelledby=${this.getAttribute('aria-labelledby') || nothing}
      aria-describedby=${describedBy}
      aria-invalid=${this.error || this.limitError ? 'true' : nothing}
      lang=${this.localize.locale}
    >
      ${this.legend || this.label ? html`<legend part="legend"><slot name="legend">${this.legend || this.label}</slot></legend>` : nothing}
      <slot name="header"></slot>
      ${this.caption ? html`<p id=${`${this.id || 'checkbox-group'}-caption`} part="caption">${this.caption}</p>` : nothing}
      <div
        part="group"
        role="group"
        aria-label=${this.label || nothing}
        aria-disabled=${this.disabled ? 'true' : 'false'}
        dir=${this.textDirection}
      >
        ${(this.showSelectAll || this.keyboardAlternatives) && hasOptions ? html`<label part="select-all"><input type="checkbox" .checked=${this.selectionState === 'all'} .indeterminate=${this.selectionState === 'partial'} .disabled=${this.disabled || !this.flatten(options).some((option) => !this.isDisabled(option))} @change=${(event: Event) => ((event.currentTarget as HTMLInputElement).checked ? this.selectAll() : this.clear())} />${this.text('checkboxGroupSelectAll')}</label>` : nothing}
        ${
          this.filterable
            ? html`<label part="search-label"
                >${this.text('checkboxGroupSearch')}<input
                  type="search"
                  .value=${this.query}
                  @input=${(event: Event) => {
                    this.query = (
                      event.currentTarget as HTMLInputElement
                    ).value;
                  }}
              /></label>`
            : nothing
        }
        ${this.loading ? html`<div part="loading" role="status">${this.text('checkboxGroupLoading')}</div>` : nothing}
        ${this.limitError || !this.valid ? html`<div part="error" role="alert">${this.limitError ?? this.limitMessage()}</div>` : nothing}
        ${this.error ? html`<div id=${`${this.id || 'checkbox-group'}-error`} part="validation-error" role="alert">${this.error}</div>` : nothing}
        ${this.warning ? html`<div id=${`${this.id || 'checkbox-group'}-warning`} part="validation-warning" role="status">${this.warning}</div>` : nothing}
        ${this.success ? html`<div id=${`${this.id || 'checkbox-group'}-success`} part="validation-success" role="status">${this.success}</div>` : nothing}
        ${this.actions && this.selectedCount ? html`<div part="actions" role="toolbar" aria-label=${this.text('checkboxGroupActions')}><slot name="actions"></slot></div>` : nothing}
        <div
          part="options"
          data-orientation=${this.orientation}
          data-size=${this.size}
          data-indicator=${this.indicator}
          dir=${this.textDirection}
        >
          ${
            hasOptions
              ? options.length
                ? repeat(
                    this.renderOptionTemplates(renderedOptions),
                    (item) => item.key,
                    (item) => item.template,
                  )
                : html`<div part="empty">
                    <slot name="empty">${this.text('checkboxGroupEmpty')}</slot>
                  </div>`
              : html`<slot @slotchange=${() => this.readMarkupData()}
                  >${this.text('checkboxGroupNoData')}</slot
                >`
          }
        </div>
        ${
          remainingCount
            ? html`<button
                part="more"
                type="button"
                aria-expanded="false"
                @click=${() => {
                  this.expanded = true;
                  this.requestUpdate();
                }}
              >
                ${this.text('checkboxGroupShowMore', { count: remainingCount })}
              </button>`
            : this.expanded && limit
              ? html`<button
                  part="more"
                  type="button"
                  aria-expanded="true"
                  @click=${() => {
                    this.expanded = false;
                    this.requestUpdate();
                  }}
                >
                  ${this.text('checkboxGroupShowLess')}
                </button>`
              : nothing
        }
        ${this.hiddenSelectedCount ? html`<button part="clear-hidden" type="button" @click=${() => this.clearHiddenSelection()}>${this.text('checkboxGroupClearHidden', { count: this.hiddenSelectedCount })}</button>` : nothing}
        ${
          this.showSummary
            ? html`<div
                part="summary"
                aria-live=${this.announce ? 'off' : 'polite'}
              >
                ${this.text('checkboxGroupSummary', { count: this.selectedCount, total: this.flatten(allOptions).length })}<span
                  part="selected-chips"
                  >${this.selectedValues.map((value) => {
                    const option = this.flatten(allOptions).find((item) =>
                      Object.is(item.value, value),
                    );
                    return html`<span part="selected-chip"
                      >${option?.label ?? displayValue(value)}</span
                    >`;
                  })}</span
                >
              </div>`
            : nothing
        }
        ${this.textAlternative !== 'off' ? html`<p id=${`${this.id || 'checkbox-group'}-text-alternative`} part="${this.textAlternative === 'sr-only' ? 'visually-hidden' : 'text-alternative'}">${this.describe()}</p>` : nothing}
        ${this.changeSummary ? html`<output part="change-summary">${this.describeChanges()}</output>` : nothing}
        ${this.announce ? html`<div part="announcement" aria-live=${this.announceLevel} aria-atomic="true">${this.pendingAnnouncement}</div>` : nothing}
        ${size && pages > 1 ? html`<div part="pager"><button type="button" part="previous-page" ?disabled=${page === 0} @click=${() => this.showPage(page - 1)}>${this.text('checkboxGroupPrevious')}</button><span role="status">${this.text('checkboxGroupRange', { start: page * size + 1, end: Math.min(flatOptions.length, (page + 1) * size), total: flatOptions.length })}</span><button type="button" part="next-page" ?disabled=${page >= pages - 1} @click=${() => this.showPage(page + 1)}>${this.text('checkboxGroupNext')}</button></div>` : nothing}
        ${this.renderFailure ? html`<div part="render-error" role="alert">${this.text('checkboxGroupRenderError')}<button type="button" @click=${() => this.retry()}>${this.text('checkboxGroupRetry')}</button></div>` : nothing}
        ${this.invalidOptionCount ? html`<div part="invalid" role="status">${this.text('checkboxGroupInvalid', { count: this.invalidOptionCount })}</div>` : nothing}
        ${[...this.features].map(([name, state]) => (state === 'ready' ? nothing : html`<div part="feature" data-state=${state} role="status">${this.text(state === 'loading' ? 'checkboxGroupLoading' : 'checkboxGroupFeatureFailed', { name })}</div>`))}
        ${this.diagnostics ? html`<output part="diagnostics">renders: ${this.renderCount + 1} · previous: ${this.lastRenderMs.toFixed(1)} ms · options: ${flatOptions.length} · invalid: ${this.invalidOptionCount} · events: ${this.log.slice(-3).join(', ')}</output>` : nothing}
        <slot name="footer"></slot>
      </div>
    </fieldset>`;
  }

  private showPage(page: number): void {
    this.page = Math.max(0, page);
    this.requestUpdate();
  }

  private limitMessage(): string {
    if (this.selectedCount < this.effectiveMinimum) {
      return this.required
        ? this.text('checkboxGroupRequired')
        : this.text('checkboxGroupMinimum', {
            count: this.effectiveMinimum,
          });
    }
    return this.text('checkboxGroupMaximum', {
      count: this.effectiveMaximum,
    });
  }
}

defineWarElement('checkbox-group', WarCheckboxGroup);
