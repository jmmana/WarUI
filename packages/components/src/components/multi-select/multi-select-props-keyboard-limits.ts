import type { MultiSelectKeyBindings, MultiSelectKeyMessageKey } from './ms-keys.js';
import { MultiSelectLongPress, type MultiSelectPointerContext } from './ms-pointer.js';
import type { PropertyDeclarations } from 'lit';
import { MultiSelectPropsMobileSheet } from './multi-select-props-mobile-sheet.js';

export class MultiSelectPropsKeyboardLimits extends MultiSelectPropsMobileSheet {
  static override properties: PropertyDeclarations = {
    maxOptions: { type: Number, attribute: 'max-options' },
    ignoreKeyRepeat: { type: Boolean, attribute: 'ignore-key-repeat' },
    requestTimeoutMs: { type: Number, attribute: 'request-timeout-ms' },
    validateResponse: { attribute: false },
    maxPasteTokens: { type: Number, attribute: 'max-paste-tokens' },
    validateCreate: { attribute: false },
    createNormalize: { type: Boolean, attribute: 'create-normalize' },
    diagnostics: { type: Boolean, attribute: 'diagnostics' },
    errorReporting: { type: String, attribute: 'error-reporting' },
    pseudoLocalize: { type: Boolean, attribute: 'pseudo-localize' },
    statusMessages: { type: Boolean, attribute: 'status-messages' },
    beforePointerSelect: { attribute: false },
    pinnedValues: { attribute: false },
    canReorder: { attribute: false },
    tagMenu: { type: Boolean, attribute: 'tag-menu' },
    touchTargets: { type: Boolean, reflect: true, attribute: 'touch-targets' },
    chevron: { type: Boolean },
    menuIndex: { state: true },
    selectionMode: { state: true },
    groupKeyboard: { type: Boolean, attribute: 'group-keyboard' },
    announceDelay: { type: Number, attribute: 'announce-delay' },
    reducedMotion: { attribute: 'reduced-motion', reflect: true },
    focusStrategy: { attribute: 'focus-strategy' },
    holdResults: { state: true },
    filterable: {
      converter: {
        fromAttribute: (v: string | null) => v !== 'false' && v !== null,
      },
    },
    pageSize: { type: Number, attribute: 'page-size' },
    wrapNavigation: { type: Boolean, attribute: 'wrap-navigation' },
    escapeClearsSelection: {
      type: Boolean,
      attribute: 'escape-clears-selection',
    },
    autoActivate: { type: Boolean, attribute: 'auto-activate' },
    typeAheadDelay: { type: Number, attribute: 'type-ahead-delay' },
    tabCommit: { attribute: 'tab-commit' },
    keyBindings: { attribute: false },
    keyAnnouncements: { attribute: false },
  };

  /** Most options accepted; 0 is unlimited (A24-F13). */
  declare maxOptions: number;

  /** Ignores repeated keydown events from a held key (A24-F16). */
  declare ignoreKeyRepeat: boolean;

  /** Remote requests time out after this many ms; 0 is never (A24-F20). */
  declare requestTimeoutMs: number;

  /** Checks a remote response before it is used (A24-F21). */
  declare validateResponse: ((response: unknown) => boolean) | undefined;

  /** Most values taken from one paste (A24-F22). */
  declare maxPasteTokens: number;

  /** Accepts, rejects or rewrites created text (A24-F23). */
  declare validateCreate: ((text: string) => boolean | string) | undefined;

  /** NFC-normalizes created text and strips control characters (A24-F23). */
  declare createNormalize: boolean;

  /** Emits security-warning events for risky configuration (A24-F26). */
  declare diagnostics: boolean;

  /** How often a throwing callback is reported (A24-F25). */
  declare errorReporting: 'once' | 'every' | 'silent';

  /** Shows built-in texts pseudo-localized to expose clipping (A25-F16). */
  declare pseudoLocalize: boolean;

  /** Whether selection changes are announced through the status region (A26-F08). */
  declare statusMessages: boolean;

  private touchLift = -1;

  private readonly touchTimer = new MultiSelectLongPress();

  /** Pointer hook that can veto a pending selection by returning false (A13-F24). */
  declare beforePointerSelect:
    ((ctx: MultiSelectPointerContext) => boolean | void) | undefined;

  /** Tags that stay where they are and cannot be dragged (A13-F14). */
  declare pinnedValues: readonly unknown[];

  /** Application validator for a reorder drop (A13-F14). */
  declare canReorder:
    | ((from: number, to: number, values: readonly unknown[]) => boolean)
    | undefined;

  /** Right-click or long-press on a tag opens Remove, Move to start, Move to end and Pin (A13-F11). */
  declare tagMenu: boolean;

  /** Minimum touch target sizes for options and tag controls (A13-F08). */
  declare touchTargets: boolean;

  /** Shows a chevron that opens and closes the panel (A13-F02). */
  declare chevron: boolean;

  declare private menuIndex: number;

  declare private selectionMode: boolean;

  /** Group headers become keyboard stops; Enter or Space toggles the whole group (A12-F20). */
  declare groupKeyboard: boolean;

  /** Milliseconds the result-count announcement waits after typing stops (A14-F11). */
  declare announceDelay: number;

  /** auto follows prefers-reduced-motion; always or never overrides it (A14-F20). */
  declare reducedMotion: 'auto' | 'always' | 'never';

  /** activedescendant keeps focus on the input; roving moves focus onto the options (A14-F06). */
  declare focusStrategy: 'activedescendant' | 'roving';

  declare private holdResults: boolean;

  /** When false the input is read-only and typing jumps between options (A12-F15). */
  declare filterable: boolean;

  /** Options a PageUp or PageDown press moves; 0 uses the visible rows (A12-F04). */
  declare pageSize: number;

  /** Down on the last option goes to the first, Up on the first to the last (A12-F07). */
  declare wrapNavigation: boolean;

  /** A third Escape, after closing and clearing the text, clears the selection (A12-F08). */
  declare escapeClearsSelection: boolean;

  /** Typing in the filter moves the active option to the first match (A12-F16). */
  declare autoActivate: boolean;

  /** Milliseconds of silence after which the type-ahead buffer resets (A12-F15). */
  declare typeAheadDelay: number;

  /** Tab with an active option: none, select it, or create from the typed text (A12-F19). */
  declare tabCommit: 'none' | 'select' | 'create';

  /** Action name to key chords overriding the defaults, such as `Mod+Shift+A` (A12-F27). */
  declare keyBindings: MultiSelectKeyBindings | undefined;

  /** Templates for the live-region messages of keyboard actions (A12-F25). */
  declare keyAnnouncements:
    Partial<Record<MultiSelectKeyMessageKey, string>> | undefined;

  constructor() {
    super();
    this.maxOptions = 0;
    this.ignoreKeyRepeat = true;
    this.requestTimeoutMs = 0;
    this.validateResponse = undefined;
    this.maxPasteTokens = 200;
    this.validateCreate = undefined;
    this.createNormalize = true;
    this.diagnostics = false;
    this.errorReporting = 'every';
    this.pseudoLocalize = false;
    this.statusMessages = true;
    this.beforePointerSelect = undefined;
    this.pinnedValues = [];
    this.canReorder = undefined;
    this.tagMenu = false;
    this.touchTargets = false;
    this.chevron = false;
    this.menuIndex = -1;
    this.selectionMode = false;
    this.groupKeyboard = false;
    this.announceDelay = 0;
    this.reducedMotion = 'auto';
    this.focusStrategy = 'activedescendant';
    this.holdResults = false;
    this.filterable = true;
    this.pageSize = 0;
    this.wrapNavigation = false;
    this.escapeClearsSelection = false;
    this.autoActivate = true;
    this.typeAheadDelay = 700;
    this.tabCommit = 'none';
    this.keyBindings = undefined;
    this.keyAnnouncements = undefined;
  }
}
