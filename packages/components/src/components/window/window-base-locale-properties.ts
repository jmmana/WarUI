import { type WarWindowCommand } from './window-types.js';
import { type PropertyDeclarations } from 'lit';
import { WindowBehaviourPropertiesBase } from './window-base-behaviour-properties.js';

/** Declares the accessibility, locale and diagnostics properties of the window. */
export class WindowLocalePropertiesBase extends WindowBehaviourPropertiesBase {
  static override properties: PropertyDeclarations = {
    dock: { reflect: true },
    src: {},
    sandbox: {},
    allowedOrigins: { attribute: 'allowed-origins' },
    syncUrl: { attribute: 'sync-url' },
    sheetBelow: { type: Number, attribute: 'sheet-below' },
    shortcuts: { attribute: false },
    history: { type: Boolean },
    historyLimit: { type: Number, attribute: 'history-limit' },
    description: {},
    announceLevel: { attribute: 'announce-level' },
    textAlternative: { attribute: 'text-alternative' },
    motion: { reflect: true },
    theme: { reflect: true },
    size: { reflect: true },
    messages: { attribute: false },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    numberingSystem: { attribute: 'numbering-system' },
    unit: {},
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode' },
    clock: { attribute: false },
    renderBudget: { type: Number, attribute: 'render-budget' },
    testHooks: { type: Boolean, attribute: 'test-hooks' },
    diagnosticsPanel: { type: Boolean, attribute: 'diagnostics-panel' },
  };

  /** Stacks docked windows along the bottom of the area. */
  declare dock: '' | 'start' | 'end';

  declare src: string;

  declare sandbox: string;

  /** Space-separated origins `src` may load; empty allows only this origin. */
  declare allowedOrigins: string;

  /** Name that appears in the address hash while the window is open. */
  declare syncUrl: string;

  /** Viewport width below which the window becomes a full sheet. */
  declare sheetBelow: number;

  declare shortcuts: Record<string, WarWindowCommand>;

  /** Records moves, resizes and closes for `undo()`. */
  declare history: boolean;

  declare historyLimit: number;

  /** Purpose of the window, read after its name. */
  declare description: string;

  declare announceLevel: 'off' | 'state' | 'all';

  /** Where the text form of position, size and state appears. */
  declare textAlternative: 'hidden' | 'visible' | 'none';

  declare motion: 'auto' | 'reduce' | 'full';

  declare theme: '' | 'light' | 'dark' | 'auto' | 'high-contrast';

  declare size: '' | 'small' | 'medium' | 'large';

  /** Replaces built-in strings by message key, for this window. */
  declare messages: Record<string, string>;

  declare numberFormat: Intl.NumberFormatOptions;

  declare dateFormat: Intl.DateTimeFormatOptions;

  declare calendar: string;

  declare timeZone: string;

  declare numberingSystem: string;

  /** CSS pixels are described with this `Intl` unit; empty uses `px`. */
  declare unit: '' | 'inch' | 'centimeter';

  /** Lengthens and brackets built-in strings to find layout problems. */
  declare pseudoLocale: boolean;

  declare writingMode: '' | 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  /** Time source; replace it for repeatable output. */
  declare clock: () => Date;

  /** Milliseconds a render may take before a diagnostic warning. */
  declare renderBudget: number;

  /** Adds `data-testid` to parts and keeps `eventLog`. */
  declare testHooks: boolean;

  declare diagnosticsPanel: boolean;

  constructor() {
    super();
    this.dock = '';
    this.src = '';
    this.sandbox = '';
    this.allowedOrigins = '';
    this.syncUrl = '';
    this.sheetBelow = 0;
    this.shortcuts = {
      'Alt+w': 'close',
      'Alt+m': 'minimize',
      'Alt+n': 'next',
    };
    this.history = false;
    this.historyLimit = 20;
    this.description = '';
    this.announceLevel = 'state';
    this.textAlternative = 'hidden';
    this.motion = 'auto';
    this.theme = '';
    this.size = '';
    this.messages = {};
    this.numberFormat = {};
    this.dateFormat = { timeStyle: 'short' };
    this.calendar = '';
    this.timeZone = '';
    this.numberingSystem = '';
    this.unit = '';
    this.pseudoLocale = false;
    this.writingMode = '';
    this.clock = () => new Date();
    this.renderBudget = 16;
    this.testHooks = false;
    this.diagnosticsPanel = false;
  }
}
