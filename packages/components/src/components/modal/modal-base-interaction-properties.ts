import { ModalBaseLayoutProperties } from './modal-base-layout-properties.js';
import type * as Wizard from './features/wizard.js';
import type { WarModalReason, WarModalMedia } from './modal-types.js';
import { show, close, dismiss, dialog } from './modal-dialog.js';
import { now } from './modal-accessibility.js';
import { print, text } from './modal-media.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de interacción, accesibilidad, temporizador y carga de `WarModal`. */
export class ModalBaseInteractionProperties extends ModalBaseLayoutProperties {
  static override properties: PropertyDeclarations = {
    confirmText: { type: String, attribute: 'confirm-text' },
    dirty: { type: Boolean },
    guard: { attribute: false },
    steps: { attribute: false },
    step: { type: Number },
    media: { attribute: false },
    mediaIndex: { type: Number, attribute: 'media-index' },
    template: { attribute: false },
    data: { attribute: false },
    loader: { attribute: false },
    keepAlive: { type: Boolean, attribute: 'keep-alive' },
    onConfirm: { attribute: false },
    resetOnClose: { type: Boolean, attribute: 'reset-on-close' },
    frameSrc: { type: String, attribute: 'frame-src' },
    frameSandbox: { type: String, attribute: 'frame-sandbox' },
    frameOrigin: { type: String, attribute: 'frame-origin' },
    printLayout: { type: String, attribute: 'print-layout' },
    dontShowAgain: { type: Boolean, attribute: 'dont-show-again' },
    dismissDays: { type: Number, attribute: 'dismiss-days' },
    storage: { attribute: false },
    density: { type: String },
    brand: { type: String },
    palette: { type: String },
    fontScale: { type: Number, attribute: 'font-scale' },
    writingMode: { type: String, attribute: 'writing-mode' },
    locale: { type: String },
    messages: { attribute: false },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    empty: { type: Boolean },
    emptyContent: { type: String, attribute: 'empty-content' },
    invalid: { type: Boolean },
    compactBelow: { type: Number, attribute: 'compact-below' },
    testId: { type: String, attribute: 'test-id' },
    clock: { attribute: false },
  };

  /** Text the user must type when `dangerLevel` is `type`. */
  declare confirmText: string;

  /** There are unsaved changes; dismissals ask first. */
  declare dirty: boolean;

  /** Custom dismissal check; resolving `false` keeps the dialog open. */
  declare guard:
    ((reason: WarModalReason) => boolean | Promise<boolean>) | null;

  /** Wizard step labels; content goes in slots `step-0`, `step-1`, … */
  declare steps: string[];

  /** Current wizard step. */
  declare step: number;

  /** Images or videos shown as a viewer. */
  declare media: WarModalMedia[];

  /** Current media item. */
  declare mediaIndex: number;

  /** Renders body content from `data`. */
  declare template: ((data: unknown) => unknown) | null;

  /** Data passed to `template`. */
  declare data: unknown;

  /** Loads body content when first opened. */
  declare loader: (() => Promise<unknown>) | null;

  /** Keep loaded content after closing. */
  declare keepAlive: boolean;

  /** Runs before an action closes; may be async. `false` keeps it open. */
  declare onConfirm: ((value: string, modal: HTMLElement) => unknown) | null;

  /** Reset slotted forms on close. */
  declare resetOnClose: boolean;

  /** Address of sandboxed external content. */
  declare frameSrc: string;

  /** Sandbox flags of the frame. */
  declare frameSandbox: string;

  /** Only messages from this origin are accepted. */
  declare frameOrigin: string;

  /** What `print()` includes. */
  declare printLayout: 'content' | 'full';

  /** Offer a "do not show again" checkbox (needs `persistKey`). */
  declare dontShowAgain: boolean;

  /** Days a saved dismissal lasts; 0 means forever. */
  declare dismissDays: number;

  /** Replacement for `localStorage`. */
  declare storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;

  /** Spacing and target scale, independent of `size`. */
  declare density: 'normal' | 'compact' | 'comfortable';

  /** Brand colour (`#rrggbb`) the dialog theme is built from. */
  declare brand: string;

  /** Categorical palette exposed as `--war-palette-N` inside the dialog. */
  declare palette: '' | 'categorical' | 'sequential' | 'diverging';

  /** Text size multiplier. */
  declare fontScale: number;

  /** Text flow for vertical scripts. */
  declare writingMode: '' | 'vertical-rl' | 'vertical-lr';

  /** BCP 47 locale of the built-in texts and numbers. */
  declare locale: string;

  /** Overrides of the built-in texts. */
  declare messages: Record<
    string,
    string | Partial<Record<Intl.LDMLPluralRule, string>>
  > | null;

  /** Expand and mark texts to find layout and translation problems. */
  declare pseudoLocale: boolean;

  /** Digits used in built-in texts, for example `arab`. */
  declare numberingSystem: string;

  /** Do not build the dialog contents until first opened. */
  declare lazyParts: boolean;

  /** Show the empty state instead of the content. */
  declare empty: boolean;

  /** Text of the empty state; slot `empty` replaces it. */
  declare emptyContent: string;

  /** Show the invalid data state instead of the content. */
  declare invalid: boolean;

  /** Mark the dialog compact when it is narrower than this many pixels. */
  declare compactBelow: number;

  /** Stable identifier for tests, reflected on the dialog. */
  declare testId: string;

  /** Replaces `Date.now` for deterministic tests. */
  declare clock: (() => number) | null;

  constructor() {
    super();
    this.confirmText = '';
    this.dirty = false;
    this.guard = null;
    this.steps = [];
    this.step = 0;
    this.media = [];
    this.mediaIndex = 0;
    this.template = null;
    this.data = undefined;
    this.loader = null;
    this.keepAlive = false;
    this.onConfirm = null;
    this.resetOnClose = false;
    this.frameSrc = '';
    this.frameSandbox = 'allow-scripts allow-forms';
    this.frameOrigin = '';
    this.printLayout = 'full';
    this.dontShowAgain = false;
    this.dismissDays = 0;
    this.storage = null;
    this.density = 'normal';
    this.brand = '';
    this.palette = '';
    this.fontScale = 1;
    this.writingMode = '';
    this.locale = '';
    this.messages = null;
    this.pseudoLocale = false;
    this.numberingSystem = '';
    this.lazyParts = false;
    this.empty = false;
    this.emptyContent = '';
    this.invalid = false;
    this.compactBelow = 0;
    this.testId = '';
    this.clock = null;
  }
}
