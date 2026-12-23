import { type PropertyDeclarations } from 'lit';
import { CollapseProperties3 } from './collapse-properties-3.js';

/** Reactive properties group 4 of the collapse. */
export class CollapseProperties4 extends CollapseProperties3 {
  static override properties: PropertyDeclarations = {
    abbreviate: { type: Boolean },
    pseudoLocale: { type: String, attribute: 'pseudo-locale', reflect: true },
    writingMode: { type: String, attribute: 'writing-mode', reflect: true },
    lineHeight: { type: Number, attribute: 'line-height' },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    collator: { attribute: false },
    messages: { attribute: false },
    liveText: { state: true },
    tooltipVisible: { state: true },
    maxHeight: { type: Number, attribute: 'max-height' },
    persistKey: { type: String, attribute: 'persist-key' },
    hashSync: { type: String, attribute: 'hash-sync' },
    orientation: { type: String, reflect: true },
    collapsedSize: { type: Number, attribute: 'collapsed-size' },
    lines: { type: Number },
    autoToggle: { type: Boolean, attribute: 'auto-toggle' },
    printExpand: { type: Boolean, attribute: 'print-expand', reflect: true },
    validation: { type: Number },
    overflows: { state: true },
    revealed: { state: true },
    mounted: { state: true },
  };

  declare abbreviate: boolean;

  declare pseudoLocale: 'off' | 'expand' | 'mirror' | 'full';

  declare writingMode:
    | 'horizontal-tb'
    | 'vertical-rl'
    | 'vertical-lr'
    | 'sideways-rl'
    | 'sideways-lr';

  declare lineHeight: number;

  /** Intl.NumberFormat options of the amount. */
  declare numberFormat: Record<string, string | number | boolean>;

  /** Intl.DateTimeFormat options of the date. */
  declare dateFormat: Record<string, string | number | boolean>;

  /** Intl.Collator options of sortLabels(). */
  declare collator: Record<string, string | number | boolean>;

  /** Message catalogs by language, such as `{ es: { collapseDetails: '…' } }`. */
  declare messages: Record<string, Record<string, unknown>>;

  declare protected liveText: string;

  declare protected tooltipVisible: boolean;

  declare protected revealed: boolean;

  declare protected mounted: boolean;

  /** Maximum content-region height in pixels. */
  declare maxHeight: number | undefined;

  /** Optional local-storage key for open state. */
  declare persistKey: string | undefined;

  /** History strategy for deep links opened by the user or an application. */
  declare hashSync: 'push' | 'replace' | undefined;

  /** Animate a horizontal sidebar or a vertical disclosure. */
  declare orientation: 'vertical' | 'horizontal';

  /** Minimum width of the collapsed handle in horizontal mode. */
  declare collapsedSize: number | undefined;

  /** Number of lines visible in the collapsed preview. */
  declare lines: number | undefined;

  /** Hide the trigger when a preview has no clipped content. */
  declare autoToggle: boolean;

  /** Include content from closed panels in browser printing. */
  declare printExpand: boolean;

  /** Host-reported count of invalid form fields in this panel. */
  declare validation: number | undefined;

  declare protected overflows: boolean;

  constructor() {
    super();
    this.abbreviate = false;
    this.pseudoLocale = 'off';
    this.writingMode = 'horizontal-tb';
    this.lineHeight = 0;
    this.numberFormat = {};
    this.dateFormat = {};
    this.collator = {};
    this.messages = {};
    this.liveText = '';
    this.tooltipVisible = false;
    this.revealed = false;
    this.mounted = false;
    this.orientation = 'vertical';
    this.autoToggle = false;
    this.printExpand = false;
    this.overflows = true;
  }
}
