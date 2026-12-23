import { type CountMode as WarTextBoxCountMode } from './text-box-logic.js';
import { type PropertyDeclarations } from 'lit';
import { TextBoxRenderBase } from './text-box-base-render.js';

/** Declares the value, mask, appearance and label properties of the text box. */
export class TextBoxDisplayPropertiesBase extends TextBoxRenderBase {
  static override properties: PropertyDeclarations = {
    value: { attribute: false, noAccessor: true },
    defaultValue: { attribute: 'default-value' },
    hydrationPolicy: { attribute: 'hydration-policy' },
    type: {},
    label: {},
    labelPlacement: { attribute: 'label-placement' },
    autofocus: { type: Boolean },
    mask: {},
    unmask: { type: Boolean },
    allowedChars: { attribute: 'allowed-chars' },
    textCase: { attribute: 'text-case' },
    trim: {},
    counter: {},
    countMode: { attribute: 'count-mode' },
    maxWords: { type: Number, attribute: 'max-words' },
    clearable: { type: Boolean },
    revealable: { type: Boolean },
    copyable: { type: Boolean },
    loading: { type: Boolean },
    prefixText: { attribute: 'prefix-text' },
    suffixText: { attribute: 'suffix-text' },
    variant: { reflect: true },
    size: { reflect: true },
    fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
    showOptional: { type: Boolean, attribute: 'show-optional' },
    enterKeyHint: { attribute: 'enterkeyhint' },
    spellCheck: { attribute: 'spellcheck' },
    autocapitalize: {},
    suggestions: { attribute: false },
    dirty: { type: Boolean, reflect: true },
    touched: { type: Boolean, reflect: true },
    revealed: { state: true },
    copied: { state: true },
    labelWidth: { attribute: 'label-width' },
    placementBreakpoint: { type: Number, attribute: 'placement-breakpoint' },
    density: { reflect: true },
    infoHint: { attribute: 'info-hint' },
    unstyled: { type: Boolean, reflect: true },
    partClasses: { attribute: false },
    hintOpen: { state: true },
    narrow: { state: true },
    focused: { state: true },
  };

  declare defaultValue: string | undefined;

  /**
   * What wins when a server rendered field was edited before the element
   * upgraded: the typed text (`adopt-dom`, the default) or `prefer-state`.
   */
  declare hydrationPolicy: 'adopt-dom' | 'prefer-state';

  declare autofocus: boolean;

  declare mask: string;

  declare unmask: boolean;

  declare allowedChars: string;

  declare textCase: 'none' | 'upper' | 'lower';

  declare trim: 'none' | 'blur' | 'input';

  declare counter: '' | 'used' | 'remaining';

  /** Unit of the counter and the limit; `character` and `grapheme` count what a person sees as one. */
  declare countMode: WarTextBoxCountMode;

  declare maxWords: number | undefined;

  declare clearable: boolean;

  declare revealable: boolean;

  declare copyable: boolean;

  declare loading: boolean;

  declare prefixText: string;

  declare suffixText: string;

  declare variant: 'outlined' | 'filled' | 'underlined' | 'borderless';

  declare size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';

  declare fullWidth: boolean;

  declare showOptional: boolean;

  declare enterKeyHint: string;

  declare spellCheck: string;

  declare autocapitalize: string;

  declare suggestions: readonly string[] | undefined;

  /** True once the user changed the text. */
  declare dirty: boolean;

  /** True once the field lost focus. */
  declare touched: boolean;

  declare protected revealed: boolean;

  declare protected copied: boolean;

  declare type: 'text' | 'password' | 'email' | 'url' | 'tel' | 'search';

  declare label: string;

  declare labelPlacement: 'top' | 'hidden' | 'floating' | 'inline' | 'left';

  /** CSS length of the label column when the label is on the left. */
  declare labelWidth: string;

  /** Below this width in pixels a side label moves to the top. */
  declare placementBreakpoint: number;

  declare density: 'compact' | 'standard' | 'comfortable';

  declare infoHint: string;

  declare unstyled: boolean;

  /** Extra classes per part, for utility CSS frameworks. */
  declare partClasses: Readonly<Record<string, string>> | undefined;

  declare protected hintOpen: boolean;

  declare protected narrow: boolean;

  declare protected focused: boolean;

  constructor() {
    super();
    this.type = 'text';
    this.label = '';
    this.labelPlacement = 'top';
    this.labelWidth = '';
    this.placementBreakpoint = 0;
    this.density = 'standard';
    this.infoHint = '';
    this.unstyled = false;
    this.hintOpen = false;
    this.narrow = false;
    this.focused = false;
    this.autofocus = false;
    this.mask = '';
    this.unmask = false;
    this.allowedChars = '';
    this.textCase = 'none';
    this.trim = 'none';
    this.counter = '';
    this.countMode = 'character';
    this.clearable = false;
    this.revealable = false;
    this.copyable = false;
    this.loading = false;
    this.prefixText = '';
    this.suffixText = '';
    this.variant = 'outlined';
    this.size = 'md';
    this.fullWidth = false;
    this.showOptional = false;
    this.enterKeyHint = '';
    this.spellCheck = '';
    this.autocapitalize = '';
    this.dirty = false;
    this.touched = false;
    this.revealed = false;
    this.copied = false;
    this.hydrationPolicy = 'adopt-dom';
  }
}
