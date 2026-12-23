import { type CSSResultGroup, type PropertyValues } from 'lit';

import { chipInputStyles } from './chip-input-styles.js';

import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocaleController } from '../../controllers/locale-controller.js';

import { provideFeatures } from '../../base/features.js';
import { WarChip } from './war-chip.js';
import * as removal from './features/removal.js';
import {
  type WarChipInputDuplicates,
  type WarChipValidator,
  type WarChipSuggestionSource,
  type WarChipInputMessages,
  type ChipInputItem,
  parseChipInputCount,
  CHIP_INPUT_LIST_CONVERTER,
  CHIP_INPUT_SPLIT_PASTE_CONVERTER,
} from './chip-input-model.js';
import { getWarChipInputHost } from './chip-input-host.js';
import { applyChipInputClear } from './chip-input-items.js';

import {
  handleChipInputInput,
  handleChipInputKeydown,
  handleChipInputPaste,
  handleChipInputRemove,
  handleChipInputClick,
  handleChipInputEditKeydown,
  handleChipInputChipKeydown,
} from './chip-input-handlers.js';
import { renderChipInput } from './chip-input-render.js';

import {
  syncChipInputBeforeUpdate,
  focusChipInputAfterUpdate,
} from './chip-input-lifecycle.js';

export type {
  WarChipInputDuplicates,
  WarChipInputRejectReason,
  WarChipInputChangeReason,
  WarChipValidator,
  WarChipSuggestionSource,
  WarChipInputMessages,
} from './chip-input-model.js';

let inputId = 0;

// The field's chips are always removable: their removal code loads with it.
provideFeatures(WarChip, { removal });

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
    value: { converter: CHIP_INPUT_LIST_CONVERTER },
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
      converter: CHIP_INPUT_SPLIT_PASTE_CONVERTER,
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

  static override styles: CSSResultGroup = chipInputStyles;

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
  declare private items: ChipInputItem[];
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
  private readonly language = new LocaleController(this);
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
    return applyChipInputClear(getWarChipInputHost(this));
  }

  private get input(): HTMLInputElement | null {
    return this.renderRoot.querySelector<HTMLInputElement>(
      'input[part="input"]',
    );
  }

  private get limit(): number {
    return parseChipInputCount(this.max);
  }

  private get locked(): boolean {
    return this.disabled || this.readonly;
  }

  private chipFor(id: number): WarChip | null {
    return this.renderRoot.querySelector<WarChip>(`war-chip[data-id="${id}"]`);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    return syncChipInputBeforeUpdate(getWarChipInputHost(this), changed);
  }

  protected override updated(changed: PropertyValues): void {
    return focusChipInputAfterUpdate(getWarChipInputHost(this), changed);
  }

  private announce(message: string): void {
    this.announcement = message;
  }

  private readonly handleInput = (event: Event): void =>
    handleChipInputInput(getWarChipInputHost(this), event);

  private readonly handleKeydown = (event: KeyboardEvent): void =>
    handleChipInputKeydown(getWarChipInputHost(this), event);

  private readonly handlePaste = (event: ClipboardEvent): void =>
    handleChipInputPaste(getWarChipInputHost(this), event);

  private idOf(event: Event): number {
    return Number((event.target as HTMLElement).dataset.id);
  }

  private readonly handleChipRemove = (event: Event): void =>
    handleChipInputRemove(getWarChipInputHost(this), event);

  /** Chip activation is an implementation detail; editing starts on double click, Enter or F2. */
  private readonly handleChipClick = (event: Event): void =>
    handleChipInputClick(getWarChipInputHost(this), event);

  private readonly handleEditKeydown = (event: KeyboardEvent): void =>
    handleChipInputEditKeydown(getWarChipInputHost(this), event);

  private readonly handleChipKeydown = (event: KeyboardEvent): void =>
    handleChipInputChipKeydown(getWarChipInputHost(this), event);

  override render() {
    return renderChipInput(getWarChipInputHost(this));
  }
}

defineWarElement('chip-input', WarChipInput);
