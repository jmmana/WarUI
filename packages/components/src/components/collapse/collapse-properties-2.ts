import { systemClock } from './reliability.js';
import { type PropertyDeclarations } from 'lit';
import { CollapseProperties1 } from './collapse-properties-1.js';

/** Reactive properties group 2 of the collapse. */
export class CollapseProperties2 extends CollapseProperties1 {
  static override properties: PropertyDeclarations = {
    fontScale: { type: Number, attribute: 'font-scale' },
    empty: { state: true },
    label: { type: String },
    header: { type: String },
    subtitle: { type: String },
    icon: { type: String },
    iconPosition: { type: String, attribute: 'icon-position' },
    openIcon: { type: String, attribute: 'open-icon' },
    closeIcon: { type: String, attribute: 'close-icon' },
    loadingIcon: { type: String, attribute: 'loading-icon' },
    disabledReason: { type: String, attribute: 'disabled-reason' },
    status: { type: String },
    stickyHeader: { type: Boolean, attribute: 'sticky-header', reflect: true },
    stickyOffset: { type: Number, attribute: 'sticky-offset' },
    headingLevel: { type: Number, attribute: 'heading-level' },
    triggerArea: { type: String, attribute: 'trigger-area' },
    progress: { type: Number },
    progressLabel: { type: String, attribute: 'progress-label' },
    headerTooltip: { type: Boolean, attribute: 'header-tooltip' },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    hint: { type: String },
    trigger: { type: String },
    enterDelay: { type: Number, attribute: 'enter-delay' },
    leaveDelay: { type: Number, attribute: 'leave-delay' },
    clock: { attribute: false },
    contentProvider: { attribute: false },
    partsReady: { state: true },
    providing: { state: true },
  };

  /** Replaceable timer source, for repeatable tests. */
  declare clock: {
    now(): number;
    setTimeout(callback: () => void, delay?: number): number;
    clearTimeout(handle: number | undefined): void;
  };

  /** Produces the content when the panel opens. A failure shows an error state and keeps the last good content. */
  declare contentProvider:
    (() => string | Node | Promise<string | Node>) | undefined;

  declare protected partsReady: boolean;

  declare protected providing: boolean;

  /** Text size multiplier in the range 0.75–2. */
  declare fontScale: number;

  declare protected empty: boolean;

  /** Accessible trigger label. */
  declare label: string;

  /** Visible title. Falls back to label and then Details. */
  declare header: string;

  /** Optional supporting line beneath the title. */
  declare subtitle: string;

  /** Built-in decorative indicator. */
  declare icon: 'plus' | 'chevron' | 'none';

  /** Logical placement of the disclosure indicator. */
  declare iconPosition: 'start' | 'end';

  /** Plain-text expanded indicator. The open-icon slot takes precedence. */
  declare openIcon: string;

  /** Plain-text collapsed indicator. The close-icon slot takes precedence. */
  declare closeIcon: string;

  /** Plain-text loading indicator. The loading-icon slot takes precedence. */
  declare loadingIcon: string;

  /** Explanation shown while trigger activation is disabled. */
  declare disabledReason: string;

  /** Plain-text status or count shown in a badge. */
  declare status: string;

  /** Keep the header in view within its nearest scrolling ancestor. */
  declare stickyHeader: boolean;

  /** Header offset from logical block-start in CSS pixels. */
  declare stickyOffset: number;

  /** Heading level from 1 through 6. Use 0 to omit heading semantics. */
  declare headingLevel: number;

  /** Whether the header surface or only the disclosure indicator toggles. */
  declare triggerArea: 'header' | 'icon';

  /** Completion from 0 through 100. Omit to hide the native progress bar. */
  declare progress: number | undefined;

  /** Accessible name for the progress indicator. */
  declare progressLabel: string;

  /** Show full header text and hints when no tooltip text is specified. */
  declare headerTooltip: boolean;

  /** Delay before opening the header tooltip, in milliseconds. */
  declare tooltipDelay: number;

  /** Optional tooltip hint, also available to assistive technology. */
  declare hint: string;

  /** Activate additionally on mouse hover when set to hover. */
  declare trigger: 'click' | 'hover';

  declare enterDelay: number;

  declare leaveDelay: number;

  constructor() {
    super();
    this.clock = systemClock;
    this.contentProvider = undefined;
    this.partsReady = false;
    this.providing = false;
    this.fontScale = 1;
    this.empty = true;
    this.label = '';
    this.header = '';
    this.subtitle = '';
    this.icon = 'plus';
    this.iconPosition = 'end';
    this.openIcon = '';
    this.closeIcon = '';
    this.loadingIcon = '';
    this.disabledReason = '';
    this.status = '';
    this.stickyHeader = false;
    this.stickyOffset = 0;
    this.headingLevel = 3;
    this.triggerArea = 'header';
    this.progressLabel = '';
    this.headerTooltip = false;
    this.tooltipDelay = 300;
    this.hint = '';
    this.trigger = 'click';
    this.enterDelay = 100;
    this.leaveDelay = 150;
  }
}
