import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { reducedMotion } from '../../base/styles.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr } from '../../base/variants.js';
import './war-chip.js';
import type { WarChip } from './war-chip.js';

const DUPLICATE_MODES = ['reject', 'merge', 'flag', 'allow'] as const;
/** Most pasted items that are looked at; the rest are reported as over the limit. */
const MAX_PASTE_ITEMS = 1000;
const MAX_SUGGESTIONS = 10;

export type WarChipInputDuplicates = (typeof DUPLICATE_MODES)[number];
export type WarChipInputRejectReason = 'empty' | 'duplicate' | 'limit';
export type WarChipInputChangeReason =
  'add' | 'remove' | 'edit' | 'reorder' | 'clear' | 'paste';

/** Returns an error message for an invalid value, or a falsy value when it is valid. May be async. */
export type WarChipValidator = (
  value: string,
) =>
  string | null | undefined | void | Promise<string | null | undefined | void>;

/** A list of values, or a (possibly async) function of the typed text; the signal aborts stale calls. */
export type WarChipSuggestionSource =
  | readonly string[]
  | ((
      query: string,
      signal: AbortSignal,
    ) => readonly string[] | Promise<readonly string[]>);

/** Translatable texts; `{value}`, `{max}`, `{count}`, `{position}`, `{total}`, `{added}` and `{rejected}` are replaced. */
export interface WarChipInputMessages {
  remove: string;
  clearAll: string;
  editLabel: string;
  duplicate: string;
  merged: string;
  limit: string;
  invalid: string;
  added: string;
  removed: string;
  cleared: string;
  edited: string;
  moved: string;
  noMatches: string;
  loading: string;
  suggestionsCount: string;
  pasted: string;
}

const DEFAULT_MESSAGES: WarChipInputMessages = {
  remove: 'Remove',
  clearAll: 'Clear all',
  editLabel: 'Edit',
  duplicate: '“{value}” is already added',
  merged: '“{value}” is already in the list',
  limit: 'Limit of {max} reached',
  invalid: '“{value}” is not valid',
  added: '{value} added',
  removed: '{value} removed',
  cleared: '{count} removed',
  edited: '{value} updated',
  moved: '{value} moved to position {position} of {total}',
  noMatches: 'No matches',
  loading: 'Loading suggestions',
  suggestionsCount: '{count} suggestions available',
  pasted: '{added} added, {rejected} skipped',
};

interface Item {
  id: number;
  text: string;
  error?: string;
}

let inputId = 0;

function toCount(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

function normalize(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

function format(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

function splitBy(text: string, separators: ReadonlySet<string>): string[] {
  const parts = [''];
  for (const char of text) {
    if (separators.has(char)) parts.push('');
    else parts[parts.length - 1] += char;
  }
  return parts;
}

function isThenable<T>(value: unknown): value is PromiseLike<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

/**
 * Tagging field: typed text becomes chips on Enter, a separator or paste.
 * @tag war-chip-input
 * @attr {string} label - Visible label; it names the field.
 * @attr {string} placeholder - Placeholder of the text input.
 * @attr {string} value - Comma separated chip values. Use the `value` property for values that contain commas.
 * @attr {string} separators - Characters that end a chip while typing or pasting (default `,`). Enter always ends a chip.
 * @attr {number} max - Largest number of chips; invalid or 0 means no limit. A counter is shown when set; entries over the limit are blocked and reported.
 * @attr {WarChipInputDuplicates} duplicates - `reject` (default, with feedback) `| merge` (silently keep one chip) `| flag` (add and mark invalid) `| allow`. Invalid values fall back to `reject`.
 * @attr {boolean} case-sensitive - Compare values case sensitively when looking for duplicates (default: case is ignored). Whitespace is always trimmed and collapsed.
 * @attr {boolean} split-paste - Split pasted text on separators and line breaks into several chips (default true; `split-paste="false"` pastes as plain text).
 * @attr {boolean} editable - Edit a chip by double click, Enter or F2; Enter or blur commits, Escape restores.
 * @attr {boolean} reorderable - Reorder chips by drag and drop or with Alt+Arrow keys on a focused chip.
 * @attr {boolean} clearable - Show a clear-all button with the chip count.
 * @attr {boolean} disabled - Disable the field and its chips.
 * @attr {boolean} readonly - Keep chips readable but block adding, removing, editing and reordering.
 * @fires {CustomEvent<{value:string}>} war-add - Cancelable event before a chip is added.
 * @fires {CustomEvent<{value:string,index:number}>} war-remove - Cancelable event before a chip is removed.
 * @fires {CustomEvent<{value:string[],reason:string}>} war-change - The list changed through user input or `clear()`.
 * @fires {CustomEvent<{value:string,reason:string}>} war-reject - An entry was not added (`duplicate`, `limit` or `empty`).
 * @fires {CustomEvent<{added:string[],rejected:{value:string,reason:string}[]}>} war-paste - Result of a split paste.
 * @fires {CustomEvent<{invalid:{value:string,message:string}[]}>} war-validate - Validation finished; lists every invalid chip.
 * @fires {CustomEvent<{previous:string,value:string,index:number}>} war-edit - A chip was edited.
 * @fires {CustomEvent<{value:string,from:number,to:number}>} war-reorder - A chip was moved.
 * @fires {CustomEvent<{value:string[],count:number}>} war-clear - Cancelable event before every chip is removed.
 * @csspart base - Container.
 * @csspart label - Visible label.
 * @csspart field - Bordered area holding chips and the input.
 * @csspart chips - List of chips.
 * @csspart item - One chip wrapper.
 * @csspart chip - A `war-chip`.
 * @csspart input - Text input.
 * @csspart edit - Input shown while a chip is edited.
 * @csspart counter - Chip counter.
 * @csspart clear - Clear-all button.
 * @csspart message - Feedback text.
 * @csspart popup - Suggestions popup.
 * @csspart option - One suggestion.
 * @cssprop --war-chip-input-min-inline-size - Smallest width of the text input.
 */
export class WarChipInput extends WarElement {
  static development = false;
  static override properties = {
    label: { reflect: true },
    placeholder: { reflect: true },
    value: {
      converter: {
        fromAttribute: (text: string | null): string[] =>
          text
            ? text
                .split(',')
                .map((part) => part.trim())
                .filter(Boolean)
            : [],
      },
    },
    separators: { reflect: true },
    max: { type: Number, reflect: true },
    duplicates: { reflect: true },
    caseSensitive: {
      type: Boolean,
      attribute: 'case-sensitive',
      reflect: true,
    },
    splitPaste: {
      attribute: 'split-paste',
      reflect: true,
      converter: {
        fromAttribute: (text: string | null): boolean => text !== 'false',
        toAttribute: (flag: boolean): string => String(flag),
      },
    },
    editable: { type: Boolean, reflect: true },
    reorderable: { type: Boolean, reflect: true },
    clearable: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    validator: { attribute: false },
    suggestions: { attribute: false },
    messages: { attribute: false },
    items: { state: true },
    draft: { state: true },
    editingId: { state: true },
    options: { state: true },
    activeIndex: { state: true },
    listOpen: { state: true },
    busy: { state: true },
    notice: { state: true },
    announcement: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    reducedMotion,
    css`
      :host {
        display: block;
        position: relative;
        --war-chip-input-min-inline-size: 8rem;
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs);
        min-inline-size: 0;
      }
      [part='label'] {
        font-size: var(--war-font-size-sm);
        font-weight: var(--war-font-weight-semibold);
      }
      [part='field'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs);
        padding: var(--war-space-xs);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-lg);
        background: var(--war-color-surface);
        cursor: text;
      }
      [part='field']:focus-within {
        outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
          var(--war-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      :host([disabled]) [part='field'] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='chips'] {
        display: contents;
        list-style: none;
        margin: 0;
        padding: 0;
      }
      [part='item'] {
        display: inline-flex;
        max-inline-size: 100%;
        min-inline-size: 0;
      }
      [part='item'][data-dragging] {
        opacity: 0.5;
      }
      [part='item'][draggable='true'] {
        cursor: grab;
      }
      [part='input'],
      [part='edit'] {
        flex: 1 1 var(--war-chip-input-min-inline-size);
        min-inline-size: var(--war-chip-input-min-inline-size);
        min-block-size: var(--war-control-block-size);
        padding-inline: var(--war-space-xs);
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
      }
      [part='edit'] {
        flex: none;
        border: var(--war-border-width) solid var(--war-color-primary);
        border-radius: var(--war-radius-lg);
      }
      [part='input']:focus-visible {
        outline: none;
      }
      [part='counter'] {
        margin-inline-start: auto;
        font-size: var(--war-font-size-sm);
        font-variant-numeric: tabular-nums;
      }
      [part='counter'][data-full] {
        color: var(--war-color-danger);
        font-weight: var(--war-font-weight-semibold);
      }
      [part='clear'] {
        min-block-size: var(--war-control-block-size);
        padding-inline: var(--war-space-sm);
        border: 0;
        border-radius: var(--war-radius-lg);
        background: transparent;
        color: inherit;
        font: inherit;
        font-size: var(--war-font-size-sm);
        text-decoration: underline;
        cursor: pointer;
      }
      [part='clear']:hover {
        background: color-mix(in srgb, currentColor 12%, transparent);
      }
      [part='message'] {
        min-block-size: 1lh;
        font-size: var(--war-font-size-sm);
        color: var(--war-color-danger);
      }
      [part='popup'] {
        position: absolute;
        inset-inline: 0;
        z-index: 10;
        margin-block-start: var(--war-space-xs);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-lg);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
      }
      [part='popup'] ul {
        margin: 0;
        padding: var(--war-space-xs);
        list-style: none;
      }
      [part='option'] {
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-radius-lg);
        cursor: pointer;
      }
      [part='option']:hover {
        background: color-mix(in srgb, currentColor 12%, transparent);
      }
      [part='option'][aria-selected='true'] {
        background: var(--war-color-primary-container);
        color: var(--war-color-on-primary-container);
      }
      [part='empty'] {
        padding: var(--war-space-xs) var(--war-space-sm);
        font-size: var(--war-font-size-sm);
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @media (forced-colors: active) {
        [part='field'],
        [part='popup'] {
          border-color: ButtonText;
        }
        [part='option'][aria-selected='true'] {
          outline: 2px solid Highlight;
        }
      }
    `,
  ];

  declare label: string;
  declare placeholder: string;
  declare value: string[];
  declare separators: string;
  declare max: number;
  declare duplicates: WarChipInputDuplicates;
  declare caseSensitive: boolean;
  declare splitPaste: boolean;
  declare editable: boolean;
  declare reorderable: boolean;
  declare clearable: boolean;
  declare disabled: boolean;
  declare readonly: boolean;
  /** Validates each chip; return an error message to mark it invalid. May be async. */
  declare validator: WarChipValidator | undefined;
  /** Values, or a (possibly async) function of the typed text, offered as suggestions. */
  declare suggestions: WarChipSuggestionSource | undefined;
  /** Overrides of the translatable texts. */
  declare messages: Partial<WarChipInputMessages> | undefined;
  declare private items: Item[];
  declare private draft: string;
  declare private editingId: number | undefined;
  declare private options: string[];
  declare private activeIndex: number;
  declare private listOpen: boolean;
  declare private busy: boolean;
  declare private notice: string;
  declare private announcement: string;

  private readonly uid = `war-chip-input-${++inputId}`;
  private nextId = 0;
  private syncedValue: string[] | undefined;
  private composing = false;
  private dragId: number | undefined;
  private suggestionRun = 0;
  private controller: AbortController | undefined;
  private afterRender: (() => void) | undefined;

  constructor() {
    super();
    this.label = '';
    this.placeholder = '';
    this.value = [];
    this.separators = ',';
    this.max = 0;
    this.duplicates = 'reject';
    this.caseSensitive = false;
    this.splitPaste = true;
    this.editable = false;
    this.reorderable = false;
    this.clearable = false;
    this.disabled = false;
    this.readonly = false;
    this.items = [];
    this.draft = '';
    this.options = [];
    this.activeIndex = -1;
    this.listOpen = false;
    this.busy = false;
    this.notice = '';
    this.announcement = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(() => this.controller?.abort());
  }

  /** Focuses the text input. */
  override focus(options?: FocusOptions): void {
    this.input?.focus(options);
  }

  /** Removes every chip. Returns false when blocked (empty, read-only, disabled or cancelled). */
  clear(): boolean {
    if (this.disabled || this.readonly || !this.items.length) return false;
    const values = this.items.map((item) => item.text);
    if (
      !this.emit(
        'clear',
        { value: values, count: values.length },
        { cancelable: true },
      )
    )
      return false;
    this.items = [];
    this.commit('clear');
    this.announce(this.text('cleared', { count: values.length }));
    this.afterRender = () => this.input?.focus();
    return true;
  }

  private get input(): HTMLInputElement | null {
    return this.renderRoot.querySelector<HTMLInputElement>(
      'input[part="input"]',
    );
  }

  private get limit(): number {
    return toCount(this.max);
  }

  private get locked(): boolean {
    return this.disabled || this.readonly;
  }

  private text(
    key: keyof WarChipInputMessages,
    vars: Record<string, string | number> = {},
  ): string {
    const overrides =
      typeof this.messages === 'object' && this.messages ? this.messages : {};
    const override = overrides[key];
    const template =
      typeof override === 'string' ? override : DEFAULT_MESSAGES[key];
    return format(template, { max: this.limit, ...vars });
  }

  private keyOf(text: string): string {
    return this.caseSensitive ? text : text.toLocaleLowerCase();
  }

  private separatorSet(extra: readonly string[] = []): Set<string> {
    const chars =
      typeof this.separators === 'string' ? [...this.separators] : [];
    return new Set([...chars, ...extra]);
  }

  private chipFor(id: number): WarChip | null {
    return this.renderRoot.querySelector<WarChip>(`war-chip[data-id="${id}"]`);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('duplicates'))
      this.duplicates = enumOr(this.duplicates, DUPLICATE_MODES, 'reject');
    if (changed.has('value') && this.value !== this.syncedValue)
      this.rebuild(this.value);
    if (changed.has('validator') && !changed.has('value')) {
      for (const item of this.items) item.error = undefined;
      for (const item of this.items) this.validate(item);
    }
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('editingId') && this.editingId !== undefined) {
      const edit =
        this.renderRoot.querySelector<HTMLInputElement>('input[part="edit"]');
      edit?.focus();
      edit?.select();
    }
    const run = this.afterRender;
    this.afterRender = undefined;
    run?.();
  }

  // ---- model -------------------------------------------------------------

  private rebuild(values: unknown): void {
    const list = Array.isArray(values) ? values : [];
    const limit = this.limit;
    const items: Item[] = [];
    for (const raw of list) {
      if (typeof raw !== 'string') continue;
      const text = normalize(raw);
      if (!text) continue;
      if (limit && items.length >= limit) break;
      items.push({ id: ++this.nextId, text });
    }
    this.items = items;
    this.syncedValue = this.value;
    for (const item of items) this.validate(item);
  }

  private commit(reason: WarChipInputChangeReason): void {
    const next = this.items.map((item) => item.text);
    this.syncedValue = next;
    this.value = next;
    this.emit('change', { value: next, reason });
  }

  private announce(message: string): void {
    this.announcement = message;
  }

  private validate(item: Item): void {
    const run = this.validator;
    if (typeof run !== 'function') return;
    const fallback = this.text('invalid', { value: item.text });
    const apply = (result: unknown): void => {
      if (!this.items.includes(item)) return;
      item.error = typeof result === 'string' && result ? result : undefined;
      this.items = [...this.items];
      this.emit('validate', {
        invalid: this.items
          .filter((entry) => entry.error)
          .map((entry) => ({ value: entry.text, message: entry.error ?? '' })),
      });
      if (item.error) this.announce(item.error);
    };
    let result: unknown;
    try {
      result = run(item.text);
    } catch {
      result = fallback;
    }
    if (isThenable(result)) {
      void Promise.resolve(result).then(apply, () => apply(fallback));
    } else {
      apply(result);
    }
  }

  private tryAdd(raw: string): {
    added: boolean;
    merged?: boolean;
    reason?: WarChipInputRejectReason | 'prevented';
  } {
    const text = normalize(raw);
    if (!text) return { added: false, reason: 'empty' };
    const limit = this.limit;
    if (limit && this.items.length >= limit)
      return { added: false, reason: 'limit' };
    const key = this.keyOf(text);
    const duplicated = this.items.some((item) => this.keyOf(item.text) === key);
    if (duplicated && this.duplicates === 'reject')
      return { added: false, reason: 'duplicate' };
    if (duplicated && this.duplicates === 'merge')
      return { added: false, merged: true };
    if (!this.emit('add', { value: text }, { cancelable: true }))
      return { added: false, reason: 'prevented' };
    const item: Item = { id: ++this.nextId, text };
    this.items = [...this.items, item];
    this.validate(item);
    return { added: true };
  }

  private reject(
    value: string,
    reason: WarChipInputRejectReason | 'prevented',
  ): void {
    if (reason === 'prevented') return;
    this.emit('reject', { value, reason });
    this.notice =
      reason === 'duplicate'
        ? this.text('duplicate', { value })
        : reason === 'limit'
          ? this.text('limit')
          : '';
  }

  /** Adds one typed or picked value; returns true when the draft can be cleared. */
  private addFromInput(raw: string): boolean {
    const text = normalize(raw);
    if (!text) return true;
    const result = this.tryAdd(text);
    if (result.added) {
      this.notice = '';
      this.announce(this.text('added', { value: text }));
      this.commit('add');
      return true;
    }
    if (result.merged) {
      this.notice = '';
      this.announce(this.text('merged', { value: text }));
      return true;
    }
    if (result.reason) this.reject(text, result.reason);
    return false;
  }

  private consumeTyped(text: string): void {
    const parts = splitBy(text, this.separatorSet());
    const rest = parts.pop() ?? '';
    for (const part of parts) this.addFromInput(part);
    this.draft = rest;
    this.closeSuggestions();
    if (rest) void this.refreshSuggestions(rest);
  }

  private addPasted(text: string): void {
    const parts = splitBy(text, this.separatorSet(['\n', '\r', '\t']));
    const added: string[] = [];
    const rejected: { value: string; reason: string }[] = [];
    parts.forEach((part, index) => {
      const value = normalize(part);
      if (!value) return;
      if (index >= MAX_PASTE_ITEMS) {
        rejected.push({ value, reason: 'limit' });
        return;
      }
      const result = this.tryAdd(value);
      if (result.added) added.push(value);
      else if (result.reason && result.reason !== 'prevented')
        rejected.push({ value, reason: result.reason });
    });
    if (added.length) this.commit('paste');
    this.emit('paste', { added, rejected });
    const summary = this.text('pasted', {
      added: added.length,
      rejected: rejected.length,
    });
    this.announce(summary);
    this.notice = rejected.length ? summary : '';
  }

  // ---- suggestions -------------------------------------------------------

  private closeSuggestions(): void {
    this.suggestionRun++;
    this.controller?.abort();
    this.listOpen = false;
    this.busy = false;
    this.options = [];
    this.activeIndex = -1;
  }

  private async refreshSuggestions(
    query: string,
    force = false,
  ): Promise<void> {
    const source = this.suggestions;
    if (!source || (!query && !force)) {
      this.closeSuggestions();
      return;
    }
    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;
    const run = ++this.suggestionRun;
    let list: readonly string[];
    try {
      const result =
        typeof source === 'function'
          ? source(query, controller.signal)
          : source;
      if (isThenable(result)) {
        this.busy = true;
        this.listOpen = true;
        this.announce(this.text('loading'));
      }
      list = await result;
    } catch {
      if (run === this.suggestionRun) {
        this.busy = false;
        this.options = [];
      }
      return;
    }
    if (run !== this.suggestionRun) return; // a newer request superseded this one
    const needle = this.keyOf(normalize(query));
    const taken = new Set(this.items.map((item) => this.keyOf(item.text)));
    const seen = new Set<string>();
    const options: string[] = [];
    for (const entry of Array.isArray(list) ? list : []) {
      if (typeof entry !== 'string') continue;
      const text = normalize(entry);
      const key = this.keyOf(text);
      if (!text || seen.has(key)) continue;
      if (needle && !key.includes(needle)) continue;
      if (
        taken.has(key) &&
        this.duplicates !== 'allow' &&
        this.duplicates !== 'flag'
      )
        continue;
      seen.add(key);
      options.push(text);
      if (options.length >= MAX_SUGGESTIONS) break;
    }
    this.busy = false;
    this.options = options;
    this.activeIndex = -1;
    this.listOpen = true;
    this.announce(
      options.length
        ? this.text('suggestionsCount', { count: options.length })
        : this.text('noMatches'),
    );
  }

  private pick(option: string): void {
    if (this.addFromInput(option)) {
      this.draft = '';
      this.closeSuggestions();
    }
    this.input?.focus();
  }

  // ---- input handlers ----------------------------------------------------

  private readonly handleInput = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    this.notice = '';
    if (this.composing || (event as InputEvent).isComposing) {
      this.draft = input.value;
      return;
    }
    const separators = this.separatorSet();
    if ([...input.value].some((char) => separators.has(char))) {
      this.consumeTyped(input.value);
      input.value = this.draft;
      return;
    }
    this.draft = input.value;
    void this.refreshSuggestions(input.value);
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (this.composing || event.isComposing || event.keyCode === 229) return;
    const input = event.target as HTMLInputElement;
    switch (event.key) {
      case 'Enter': {
        const option = this.options[this.activeIndex];
        if (this.listOpen && option !== undefined) {
          event.preventDefault();
          this.pick(option);
        } else if (normalize(input.value)) {
          event.preventDefault();
          if (this.addFromInput(input.value)) {
            this.draft = '';
            input.value = '';
            this.closeSuggestions();
          }
        }
        break;
      }
      case 'ArrowDown':
      case 'ArrowUp': {
        if (!this.suggestions) break;
        event.preventDefault();
        if (!this.listOpen) {
          void this.refreshSuggestions(input.value, true);
          break;
        }
        const count = this.options.length;
        if (!count) break;
        const step = event.key === 'ArrowDown' ? 1 : -1;
        this.activeIndex =
          this.activeIndex < 0
            ? step > 0
              ? 0
              : count - 1
            : (this.activeIndex + step + count) % count;
        break;
      }
      case 'Escape':
        if (this.listOpen) {
          event.preventDefault();
          event.stopPropagation();
          this.closeSuggestions();
        }
        break;
      case 'Backspace': {
        const last = this.items.at(-1);
        if (!input.value && last && !this.locked) {
          event.preventDefault();
          this.chipFor(last.id)?.focus();
        }
        break;
      }
      default:
    }
  };

  private readonly handlePaste = (event: ClipboardEvent): void => {
    if (!this.splitPaste || this.locked) return;
    const pasted = event.clipboardData?.getData('text') ?? '';
    const separators = this.separatorSet(['\n', '\r', '\t']);
    if (![...pasted].some((char) => separators.has(char))) return;
    event.preventDefault();
    this.addPasted(pasted);
  };

  // ---- chips -------------------------------------------------------------

  private idOf(event: Event): number {
    return Number((event.target as HTMLElement).dataset.id);
  }

  private readonly handleChipRemove = (event: Event): void => {
    event.stopPropagation();
    this.removeItem(this.idOf(event));
  };

  private removeItem(id: number): void {
    if (this.locked) return;
    const index = this.items.findIndex((item) => item.id === id);
    const item = this.items[index];
    if (!item) return;
    if (!this.emit('remove', { value: item.text, index }, { cancelable: true }))
      return;
    this.items = this.items.filter((entry) => entry !== item);
    this.commit('remove');
    this.announce(this.text('removed', { value: item.text }));
    const next = this.items[Math.min(index, this.items.length - 1)];
    this.afterRender = () =>
      next ? this.chipFor(next.id)?.focus() : this.input?.focus();
  }

  /** Chip activation is an implementation detail; editing starts on double click, Enter or F2. */
  private readonly handleChipClick = (event: Event): void => {
    event.stopPropagation();
  };

  private startEdit(id: number): void {
    if (!this.editable || this.locked) return;
    this.editingId = id;
  }

  private finishEdit(commit: boolean, input: HTMLInputElement): void {
    const id = this.editingId;
    if (id === undefined) return;
    this.editingId = undefined;
    const index = this.items.findIndex((item) => item.id === id);
    const item = this.items[index];
    const text = normalize(input.value);
    this.afterRender = () => this.chipFor(id)?.focus();
    if (!item || !commit || text === item.text) return;
    if (!text) {
      this.reject('', 'empty');
      return;
    }
    const key = this.keyOf(text);
    const duplicated = this.items.some(
      (entry) => entry !== item && this.keyOf(entry.text) === key,
    );
    if (duplicated && this.duplicates === 'reject') {
      this.reject(text, 'duplicate'); // the original text is restored
      return;
    }
    const updated: Item = { id, text };
    this.items = this.items.map((entry) => (entry === item ? updated : entry));
    this.notice = '';
    this.validate(updated);
    this.commit('edit');
    this.emit('edit', { previous: item.text, value: text, index });
    this.announce(this.text('edited', { value: text }));
  }

  private readonly handleEditKeydown = (event: KeyboardEvent): void => {
    if (event.isComposing || event.keyCode === 229) return;
    const input = event.target as HTMLInputElement;
    if (event.key === 'Enter') {
      event.preventDefault();
      this.finishEdit(true, input);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.finishEdit(false, input);
    }
  };

  private readonly handleChipKeydown = (event: KeyboardEvent): void => {
    const target = event.target as HTMLElement;
    if (!(target instanceof HTMLElement) || target.localName !== 'war-chip')
      return;
    const id = Number(target.dataset.id);
    if ((event.key === 'F2' || event.key === 'Enter') && this.editable) {
      event.preventDefault();
      this.startEdit(id);
      return;
    }
    if (!this.reorderable || !event.altKey || this.locked) return;
    const rtl = this.direction === 'rtl';
    let delta = 0;
    if (event.key === 'ArrowLeft') delta = rtl ? 1 : -1;
    else if (event.key === 'ArrowRight') delta = rtl ? -1 : 1;
    else return;
    event.preventDefault();
    const from = this.items.findIndex((item) => item.id === id);
    this.moveItem(id, from + delta);
  };

  /** Moves the chip to `to` (clamped); no-op when it does not move. */
  private moveItem(id: number, to: number): void {
    const from = this.items.findIndex((item) => item.id === id);
    const item = this.items[from];
    const target = Math.max(0, Math.min(this.items.length - 1, to));
    if (!item || from === target) return;
    const items = [...this.items];
    items.splice(from, 1);
    items.splice(target, 0, item);
    this.items = items;
    this.commit('reorder');
    this.emit('reorder', { value: item.text, from, to: target });
    this.announce(
      this.text('moved', {
        value: item.text,
        position: target + 1,
        total: items.length,
      }),
    );
    this.afterRender = () => this.chipFor(id)?.focus();
  }

  private errorOf(item: Item, index: number): string | undefined {
    if (item.error) return item.error;
    if (this.duplicates !== 'flag') return undefined;
    const key = this.keyOf(item.text);
    const first = this.items.findIndex(
      (entry) => this.keyOf(entry.text) === key,
    );
    return first < index
      ? this.text('duplicate', { value: item.text })
      : undefined;
  }

  private renderItem(item: Item, index: number) {
    if (this.editingId === item.id) {
      return html`<li part="item">
        <input
          part="edit"
          type="text"
          .value=${item.text}
          aria-label=${`${this.text('editLabel')} ${item.text}`}
          @keydown=${this.handleEditKeydown}
          @blur=${(event: Event) =>
            this.finishEdit(true, event.target as HTMLInputElement)}
        />
      </li>`;
    }
    const draggable = this.reorderable && !this.locked;
    return html`<li
      part="item"
      draggable=${draggable ? 'true' : 'false'}
      ?data-dragging=${this.dragId === item.id}
      @dragstart=${(event: DragEvent) => {
        if (!draggable) return;
        this.dragId = item.id;
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = 'move';
          event.dataTransfer.setData('text/plain', item.text);
        }
        this.requestUpdate();
      }}
      @dragover=${(event: DragEvent) => {
        if (this.dragId !== undefined) event.preventDefault();
      }}
      @drop=${(event: DragEvent) => {
        if (this.dragId === undefined) return;
        event.preventDefault();
        const id = this.dragId;
        this.dragId = undefined;
        this.moveItem(id, index);
      }}
      @dragend=${() => {
        this.dragId = undefined;
        this.requestUpdate();
      }}
    >
      <war-chip
        part="chip"
        variant="input"
        data-id=${item.id}
        label=${item.text}
        value=${item.text}
        remove-label=${this.text('remove')}
        ?clickable=${this.editable || this.reorderable}
        ?disabled=${this.disabled}
        ?readonly=${this.readonly}
        .error=${this.errorOf(item, index)}
        @war-remove=${this.handleChipRemove}
        @war-click=${this.handleChipClick}
        @dblclick=${() => this.startEdit(item.id)}
        @keydown=${this.handleChipKeydown}
      ></war-chip>
    </li>`;
  }

  // ---- render ------------------------------------------------------------

  private renderPopup() {
    if (!this.listOpen) return nothing;
    return html`<div part="popup">
      ${
        this.options.length
          ? html`<ul
              role="listbox"
              id="${this.uid}-list"
              aria-label=${this.label || this.placeholder}
            >
              ${this.options.map(
                (option, index) =>
                  html`<li
                    part="option"
                    role="option"
                    id="${this.uid}-opt-${index}"
                    aria-selected=${index === this.activeIndex ? 'true' : 'false'}
                    @mousedown=${(event: Event) => event.preventDefault()}
                    @click=${() => this.pick(option)}
                  >
                    ${option}
                  </li>`,
              )}
            </ul>`
          : html`<div part="empty">
              ${this.busy ? this.text('loading') : this.text('noMatches')}
            </div>`
      }
    </div>`;
  }

  override render() {
    const limit = this.limit;
    const count = this.items.length;
    const combo = this.suggestions !== undefined;
    const expanded = this.listOpen && this.options.length > 0;
    const describedBy = [
      limit ? `${this.uid}-counter` : '',
      `${this.uid}-message`,
    ]
      .filter(Boolean)
      .join(' ');
    return html`<div part="base">
      ${
        this.label
          ? html`<label
              part="label"
              id="${this.uid}-label"
              for="${this.uid}-input"
              >${this.label}</label
            >`
          : nothing
      }
      <div
        part="field"
        role="group"
        aria-labelledby=${ifDefined(this.label ? `${this.uid}-label` : undefined)}
        @click=${(event: Event) => {
          if ((event.target as HTMLElement).getAttribute('part') === 'field')
            this.input?.focus();
        }}
      >
        <ul part="chips">
          ${repeat(
            this.items,
            (item) => item.id,
            (item, index) => this.renderItem(item, index),
          )}
        </ul>
        <input
          part="input"
          id="${this.uid}-input"
          type="text"
          autocomplete="off"
          role=${ifDefined(combo ? 'combobox' : undefined)}
          aria-autocomplete=${ifDefined(combo ? 'list' : undefined)}
          aria-expanded=${ifDefined(combo ? String(expanded) : undefined)}
          aria-controls=${ifDefined(expanded ? `${this.uid}-list` : undefined)}
          aria-activedescendant=${ifDefined(
            expanded && this.activeIndex >= 0
              ? `${this.uid}-opt-${this.activeIndex}`
              : undefined,
          )}
          aria-busy=${ifDefined(this.busy ? 'true' : undefined)}
          aria-label=${ifDefined(this.label ? undefined : this.placeholder || undefined)}
          aria-describedby=${describedBy}
          placeholder=${this.placeholder}
          .value=${this.draft}
          ?disabled=${this.disabled}
          ?readonly=${this.readonly}
          @input=${this.handleInput}
          @keydown=${this.handleKeydown}
          @paste=${this.handlePaste}
          @compositionstart=${() => {
            this.composing = true;
          }}
          @compositionend=${(event: Event) => {
            this.composing = false;
            this.handleInput(event);
          }}
          @blur=${() => this.closeSuggestions()}
        />
        ${
          limit
            ? html`<span
                part="counter"
                id="${this.uid}-counter"
                ?data-full=${count >= limit}
                >${count}/${limit}</span
              >`
            : nothing
        }
        ${
          this.clearable && count > 0 && !this.locked
            ? html`<button
                part="clear"
                type="button"
                @click=${() => {
                  this.clear();
                }}
              >
                ${this.text('clearAll')} (${count})
              </button>`
            : nothing
        }
      </div>
      ${this.renderPopup()}
      <div part="message" id="${this.uid}-message" role="status">
        ${this.notice}
      </div>
      <div class="sr-only" role="status" aria-live="polite">
        ${this.announcement}
      </div>
    </div>`;
  }
}

defineWarElement('chip-input', WarChipInput);
