import { css, html, nothing, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { collapseGroupRequests } from './group-control.js';
import { defineWarElement } from '../../base/registration.js';
import {
  clamp,
  enumOr,
  WAR_APPEARANCES,
  WAR_SHAPES,
  WAR_SIZES,
  WAR_TONES,
  type WarAppearance,
  type WarShape,
  type WarSize,
  type WarTone,
} from '../../base/variants.js';
import { collapseStyles } from './collapse-styles.js';
import { WarElement } from '../../base/war-element.js';
import { forcedColors, reducedMotion } from '../../base/styles.js';

const interactiveHeaderContent =
  'a[href], button, input, select, textarea, summary, label, [tabindex], [contenteditable], [role], [data-collapse-action]';
const copy = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : '';
const collapseThemes = ['light', 'dark', 'auto', 'high-contrast'] as const;
const collapseDensities = ['compact', 'comfortable', 'spacious'] as const;
const collapsePalettes = [
  'none',
  'sequential',
  'diverging',
  'categorical',
  'custom',
] as const;

export type WarCollapseTheme = (typeof collapseThemes)[number];
export type WarCollapseDensity = (typeof collapseDensities)[number];
export type WarCollapsePalette = (typeof collapsePalettes)[number];

export type WarCollapseAnimation =
  'height' | 'fade' | 'slide' | 'scale' | 'none';
export type WarCollapseSource =
  | 'trigger'
  | 'method'
  | 'property'
  | 'hover'
  | 'focus'
  | 'hash'
  | 'outside'
  | 'reset';
export interface WarCollapseToggleDetail {
  open: boolean;
  previous: boolean;
  source: WarCollapseSource;
}

/**
 * Disclosure panel with a native trigger and optional animated content.
 * @tag war-collapse
 * @slot - Panel content.
 * @slot header - Supplemental header markup, composed separately from the trigger.
 * @slot actions - Independent controls at the logical end of the header.
 * @slot open-icon - Decorative icon when expanded.
 * @slot close-icon - Decorative icon when collapsed.
 * @slot loading-icon - Decorative icon while loading.
 * @slot loading - Placeholder while the panel content is loading.
 * @slot label - Trigger label. Avoid interactive descendants.
 * @slot empty - Empty panel message.
 * @csspart header - Header surface.
 * @csspart icon - Disclosure indicator.
 * @csspart trigger - Native disclosure button.
 * @csspart header - Header row.
 * @csspart title - Header title.
 * @csspart subtitle - Supporting text.
 * @csspart icon - Decorative disclosure indicator.
 * @csspart actions - Header actions container.
 * @csspart status - Text status badge.
 * @csspart progress - Progress indicator container.
 * @csspart tooltip - Tooltip for truncated header text.
 * @csspart panel - Controlled panel.
 * @csspart content - Inner content container.
 * @cssproperty --war-collapse-fill - Trigger background.
 * @cssproperty --war-collapse-text - Trigger foreground.
 * @cssproperty --war-collapse-stroke - Trigger border color.
 * @cssproperty --war-collapse-panel-fill - Panel background.
 * @cssproperty --war-collapse-panel-text - Panel foreground.
 * @cssproperty --war-collapse-radius - Trigger corner radius.
 * @cssproperty --war-collapse-border-width - Trigger border width.
 * @cssproperty --war-collapse-padding - Trigger padding.
 * @cssproperty --war-collapse-content-padding - Panel padding.
 * @cssproperty --war-collapse-gap - Gap in the trigger.
 * @cssproperty --war-collapse-target-size - Minimum trigger height, bounded to at least 2.75rem.
 * @cssproperty --war-collapse-elevation - Trigger shadow.
 * @cssproperty --war-collapse-font-family - Text font family.
 * @cssproperty --war-collapse-font-size - Text font size before fontScale.
 * @cssproperty --war-collapse-font-numeric - Numeric figure style.
 * @cssproperty --war-collapse-label-weight - Trigger label weight.
 * @cssproperty --war-collapse-line-height - Text line height.
 * @cssproperty --war-collapse-focus-width - Trigger focus outline width.
 * @cssproperty --war-collapse-focus-color - Trigger focus outline color.
 * @cssproperty --war-collapse-focus-offset - Trigger focus outline offset.
 * @cssproperty --war-collapse-palette-accent - Leading edge color.
 * @cssproperty --war-collapse-palette-width - Leading edge width.
 * @fires {CustomEvent<WarCollapseToggleDetail>} war-before-toggle - Cancelable user or method request.
 * @fires {CustomEvent<WarCollapseToggleDetail>} war-toggle-request - State request in controlled mode.
 * @fires {CustomEvent<WarCollapseToggleDetail>} war-toggle - Completed change following motion.
 * @fires war-collapse-change - Completed state with the panel ID.
 * @fires war-collapse-interaction - Plain local interaction details.
 */
export class WarCollapse extends WarElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    controlled: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
    duration: { type: Number },
    easing: { type: String },
    animation: { type: String },
    lazy: { type: Boolean },
    keepMounted: {
      attribute: 'keep-mounted',
      converter: (value: string | null) => value !== 'false',
    },
    loading: { type: Boolean, reflect: true },
    theme: { type: String, reflect: true },
    density: { type: String, reflect: true },
    tone: { type: String, reflect: true },
    appearance: { type: String, reflect: true },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    palette: { type: String, reflect: true },
    colorScale: { type: Number, attribute: 'color-scale', reflect: true },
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
    tooltip: { type: Boolean },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    hint: { type: String },
    tooltipOpen: { state: true },
    trigger: { type: String },
    enterDelay: { type: Number, attribute: 'enter-delay' },
    leaveDelay: { type: Number, attribute: 'leave-delay' },
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    openOnHash: { type: Boolean, attribute: 'open-on-hash' },
    closeOnOutside: { type: Boolean, attribute: 'close-on-outside' },
    autoHeight: { type: Boolean, attribute: 'auto-height' },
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

  static override styles = [
    WarElement.styles,
    forcedColors,
    reducedMotion,
    css`
      :host([hidden]),
      [hidden] {
        display: none;
      }
      [part='header'] {
        position: relative;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--war-collapse-header-gap, var(--war-space-sm, 0.5rem));
        border: var(--war-border-width, 1px) solid
          var(--war-color-border, currentColor);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface, Canvas);
      }
      :host([sticky-header]) [part='header'] {
        position: sticky;
        inset-block-start: var(--war-collapse-sticky-offset, 0px);
        z-index: var(--war-collapse-header-z-index, 1);
      }
      .heading,
      .copy {
        flex: 1 1 0;
        min-inline-size: 0;
      }
      .heading.icon-only {
        flex: 0 0 auto;
      }
      .icon-only.icon-start {
        order: -1;
      }
      .copy.icon-only {
        padding-inline: var(--war-space-sm, 0.5rem);
      }
      button {
        inline-size: 100%;
        border: var(--war-collapse-trigger-border, 0);
        border-radius: var(--war-radius-md);
        background: var(--war-collapse-trigger-background, transparent);
        color: inherit;
        font: inherit;
        text-align: start;
        display: flex;
        align-items: center;
        gap: var(--war-space-sm, 0.5rem);
        min-block-size: 2.75rem;
        min-inline-size: min(100%, 2.75rem);
        padding-inline: var(--war-space-md, 0.75rem);
        cursor: pointer;
      }
      [data-trigger-area='header']:not([data-disabled]) {
        cursor: pointer;
      }
      button:disabled {
        color: var(--war-color-on-surface-subtle, inherit);
        cursor: default;
      }
      .title,
      .subtitle {
        display: block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .subtitle,
      .reason {
        font-size: var(--war-font-size-sm, 0.875em);
      }
      .reason {
        margin: 0;
        padding: 0 var(--war-space-sm, 0.5rem) var(--war-space-xs, 0.25rem);
        flex-basis: 100%;
        overflow-wrap: anywhere;
      }
      [part='icon'] {
        flex: 0 0 auto;
        display: inline-grid;
        place-items: center;
        min-inline-size: 1em;
      }
      .chevron {
        transition: transform 150ms ease;
      }
      [aria-expanded='true'] .chevron {
        transform: rotate(180deg);
      }
      [part='actions'],
      .extras,
      [part='progress'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-collapse-actions-gap, var(--war-space-xs, 0.25rem));
        max-inline-size: 100%;
        min-inline-size: 0;
      }
      [part='status'],
      [part='progress'] {
        padding-inline: var(--war-space-xs, 0.25rem);
        overflow-wrap: anywhere;
      }
      ::slotted([slot='actions']),
      ::slotted([slot='header']) {
        max-inline-size: 100%;
      }
      [part='status'] {
        border: 1px solid currentColor;
        border-radius: var(--war-radius-sm, 0.25rem);
      }
      progress {
        max-inline-size: min(6rem, 100%);
      }
      [part='tooltip'] {
        position: absolute;
        z-index: 2;
        inset-block-start: 100%;
        inset-inline-start: 0;
        max-inline-size: min(28rem, 100%);
        padding: var(--war-space-sm, 0.5rem);
        border: 1px solid currentColor;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface, Canvas);
        color: var(--war-color-on-surface, CanvasText);
        overflow-wrap: anywhere;
      }
      [part='tooltip'] p {
        margin: 0;
      }
      [part='content'] {
        display: flow-root;
        padding: var(--war-space-md, 0.75rem);
        overflow-wrap: anywhere;
      }
      [part='panel'] {
        max-block-size: var(--war-collapse-max-height, none);
        overflow: auto;
      }
      [part='panel'][data-preview] [part='content'] {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: var(--war-collapse-preview-lines);
        overflow: clip;
      }
      :host([orientation='horizontal']) {
        display: grid;
        grid-template-columns: max-content minmax(0, 1fr);
        align-items: start;
      }
      :host([orientation='horizontal']) [part='header'] {
        min-inline-size: var(--war-collapse-collapsed-size, 2.75rem);
      }
      :host([orientation='horizontal']) [part='panel'] {
        min-inline-size: 0;
      }
      @media print {
        :host([print-expand]) [part='panel'][hidden] {
          display: block;
        }
        :host([print-expand]) [part='panel'] {
          max-block-size: none;
          overflow: visible;
        }
        :host([print-expand]) [part='panel'][data-preview] [part='content'] {
          display: block;
        }
        :host([print-expand]) [part='actions'] {
          display: none;
        }
      }
      @media (forced-colors: active) {
        [part='header'] {
          border-color: ButtonText;
        }
        button:disabled {
          color: GrayText;
        }
      }
    `,
    collapseStyles,
  ];

  /** Expanded state. Set it explicitly for host-owned state. */
  declare open: boolean | undefined;
  /** Starting state when open has no explicit value. */
  declare defaultOpen: boolean;
  /** Emit requests without mutating open until the host commits the change. */
  declare controlled: boolean;
  /** Disable activation by user or method. */
  declare disabled: boolean;
  /** Motion duration in milliseconds. */
  declare duration: number;
  /** A CSS timing function supported by the browser. */
  declare easing: string;
  /** Motion preset. */
  declare animation: WarCollapseAnimation;
  /** Wait until the first opening before composing content. */
  declare lazy: boolean;
  /** Keep content composed after closing. Defaults to true. */
  declare keepMounted: boolean;
  /** Present the loading placeholder while open. */
  declare loading: boolean;
  /** Local theme. Omit to inherit the page palette. */
  declare theme: WarCollapseTheme | undefined;
  /** Local spacing density. Omit to inherit page density tokens. */
  declare density: WarCollapseDensity | undefined;
  /** Semantic color role. Omit both tone and appearance for the neutral surface. */
  declare tone: WarTone | undefined;
  /** Fill treatment. Defaults to filled when a tone is set. */
  declare appearance: WarAppearance | undefined;
  /** Text size in the shared t-shirt scale. */
  declare size: WarSize;
  /** Trigger corner treatment. Circle uses a full radius while retaining the full-width trigger. */
  declare shape: WarShape;
  /** Accent palette for the trigger and content edge. */
  declare palette: WarCollapsePalette;
  /** Accent index in the range 1–3. */
  declare colorScale: number;
  /** Text size multiplier in the range 0.75–2. */
  declare fontScale: number;
  declare private empty: boolean;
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
  /** Show full copy on hover and focus when text is truncated. */
  declare tooltip: boolean;
  /** Delay before opening the tooltip, in milliseconds. */
  declare tooltipDelay: number;
  /** Optional tooltip hint, also available to assistive technology. */
  declare hint: string;
  declare private tooltipOpen: boolean;
  /** Activate additionally on mouse hover when set to hover. */
  declare trigger: 'click' | 'hover';
  declare enterDelay: number;
  declare leaveDelay: number;
  declare openOnFocus: boolean;
  declare openOnHash: boolean;
  declare closeOnOutside: boolean;
  /** Recalculate the endpoint if content changes during height animation. */
  declare autoHeight: boolean;
  declare private revealed: boolean;
  declare private mounted: boolean;
  private source: WarCollapseSource = 'property';
  private motion?: Animation;
  private hoverTimer?: ReturnType<typeof setTimeout>;
  private resizeObserver?: ResizeObserver;
  private transition?: Promise<boolean>;
  private beforeHeight = 0;
  private outsidePointer?: number;
  private tooltipTimer?: ReturnType<typeof setTimeout>;
  private headerHovered = false;
  private triggerFocused = false;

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
  declare private overflows: boolean;
  private contentObserver?: ResizeObserver;

  constructor() {
    super();
    this.defaultOpen = false;
    this.controlled = false;
    this.disabled = false;
    this.duration = 200;
    this.easing = 'ease';
    this.animation = 'height';
    this.lazy = false;
    this.keepMounted = true;
    this.loading = false;
    this.size = 'md';
    this.shape = 'rounded';
    this.palette = 'none';
    this.colorScale = 1;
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
    this.tooltip = false;
    this.tooltipDelay = 300;
    this.hint = '';
    this.tooltipOpen = false;
    this.trigger = 'click';
    this.enterDelay = 100;
    this.leaveDelay = 150;
    this.openOnFocus = false;
    this.openOnHash = false;
    this.closeOnOutside = false;
    this.autoHeight = true;
    this.revealed = false;
    this.mounted = false;
    this.orientation = 'vertical';
    this.autoToggle = false;
    this.printExpand = false;
    this.overflows = true;
  }

  /** Native trigger, useful to host keyboard and focus adapters. */
  get triggerButton(): HTMLButtonElement | null {
    return this.shadowRoot?.querySelector('button') ?? null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    this.addEventListener('pointerenter', this.onPointerEnter);
    this.addEventListener('pointerleave', this.onPointerLeave);
    this.addEventListener('focusin', this.onFocus);
    view?.addEventListener('hashchange', this.onHash);
    this.ownerDocument.addEventListener('invalid', this.onInvalid, true);
    this.ownerDocument.addEventListener('pointerdown', this.onPointerDown);
    this.ownerDocument.addEventListener('pointerup', this.onPointerUp);
    this.disposables.add(() => {
      this.removeEventListener('pointerenter', this.onPointerEnter);
      this.removeEventListener('pointerleave', this.onPointerLeave);
      this.removeEventListener('focusin', this.onFocus);
      view?.removeEventListener('hashchange', this.onHash);
      this.contentObserver?.disconnect();
      this.ownerDocument.removeEventListener('invalid', this.onInvalid, true);
      this.ownerDocument.removeEventListener('pointerdown', this.onPointerDown);
      this.ownerDocument.removeEventListener('pointerup', this.onPointerUp);
      clearTimeout(this.hoverTimer);
      this.headerHovered = false;
      this.triggerFocused = false;
      this.hideTooltip();
      this.outsidePointer = undefined;
      this.resizeObserver?.disconnect();
      this.motion?.cancel();
      this.motion = undefined;
      this.revealed = this.open === true;
    });
    this.updateEmptyState();
    const Observer = view?.MutationObserver;
    if (Observer) {
      const observer = new Observer(this.updateEmptyState);
      observer.observe(this, {
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['slot'],
        subtree: true,
      });
      this.disposables.add(() => observer.disconnect());
    }
    queueMicrotask(this.onHash);
  }

  /** Request a change. Resolve true once the committed change finishes. */
  toggle(open = this.open !== true): Promise<boolean> {
    return this.request(open, 'method');
  }

  /** Restore the starting state. */
  reset(): Promise<boolean> {
    return this.request(this.defaultOpen === true, 'reset');
  }

  private async request(
    open: boolean,
    source: WarCollapseSource,
  ): Promise<boolean> {
    const previous = this.open === true;
    if (
      this.disabled === true ||
      typeof open !== 'boolean' ||
      open === previous
    )
      return false;
    const detail: WarCollapseToggleDetail = { open, previous, source };
    if (!this.emit('before-toggle', detail, { cancelable: true })) return false;
    if (collapseGroupRequests.get(this)?.(detail) === false) return false;
    this.source = source;
    if (this.controlled === true) {
      this.emit('toggle-request', detail);
      if (this.open !== open) {
        this.source = 'property';
        return false;
      }
    } else {
      this.open = open;
    }
    if (!this.isConnected) return true;
    await this.updateComplete;
    return this.open === open && ((await this.transition) ?? true);
  }

  private readonly onTrigger = (): void => {
    void this.request(this.open !== true, 'trigger');
  };

  private readonly onHeaderClick = (event: MouseEvent): void => {
    if (
      (this.triggerArea === 'icon' && this.icon !== 'none') ||
      event.defaultPrevented
    )
      return;
    for (const target of event.composedPath()) {
      if (target === event.currentTarget) break;
      if (
        target instanceof Element &&
        target.matches(
          `${interactiveHeaderContent}, slot[name=actions], [part=actions], [part=tooltip]`,
        )
      )
        return;
    }
    this.onTrigger();
  };

  private readonly showTooltip = (): void => {
    clearTimeout(this.tooltipTimer);
    if (!this.tooltip || this.tooltipOpen) return;
    const truncated = [
      ...this.renderRoot.querySelectorAll<HTMLElement>('.title, .subtitle'),
    ].some((item) => item.scrollWidth > item.clientWidth);
    if (!copy(this.hint) && !truncated) return;
    this.tooltipTimer = setTimeout(
      () => {
        this.tooltipOpen = true;
      },
      clamp(this.tooltipDelay, 0, 3000, 300),
    );
  };

  private readonly hideTooltip = (): void => {
    clearTimeout(this.tooltipTimer);
    this.tooltipOpen = false;
  };

  private readonly onPointerEnter = (event: PointerEvent): void => {
    clearTimeout(this.hoverTimer);
    if (this.trigger === 'hover' && event.pointerType === 'mouse') {
      this.hoverTimer = setTimeout(
        () => {
          void this.request(true, 'hover');
        },
        clamp(this.enterDelay, 0, 3000, 100),
      );
    }
  };

  private readonly onPointerLeave = (event: PointerEvent): void => {
    clearTimeout(this.hoverTimer);
    if (
      this.trigger === 'hover' &&
      event.pointerType === 'mouse' &&
      !this.matches(':focus-within')
    ) {
      this.hoverTimer = setTimeout(
        () => {
          void this.request(false, 'hover');
        },
        clamp(this.leaveDelay, 0, 3000, 150),
      );
    }
  };

  private readonly onFocus = (event: FocusEvent): void => {
    const path = event.composedPath();
    if (
      this.openOnFocus === true &&
      (path.includes(this.triggerButton!) ||
        !path.some(
          (entry) =>
            entry instanceof Element && entry.getAttribute('part') === 'header',
        ))
    )
      void this.request(true, 'focus');
  };

  private readonly onHash = (): void => {
    if (!this.isConnected || (this.openOnHash !== true && !this.hashSync))
      return;
    const hash = this.ownerDocument.defaultView?.location.hash.slice(1);
    if (!hash) return;
    let id: string;
    try {
      id = decodeURIComponent(hash);
    } catch {
      return;
    }
    const target = this.ownerDocument.getElementById(id);
    if (id === this.id || (target && this.contains(target)))
      void this.request(true, 'hash');
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    this.outsidePointer =
      this.closeOnOutside === true && !event.composedPath().includes(this)
        ? event.pointerId
        : undefined;
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (
      this.outsidePointer !== undefined &&
      this.outsidePointer === event.pointerId &&
      !event.composedPath().includes(this)
    ) {
      void this.request(false, 'outside');
    }
    this.outsidePointer = undefined;
  };

  private get storageKey(): string {
    const key = copy(this.persistKey);
    return key ? `war-collapse:${key}` : '';
  }

  private loadOpen(): boolean | undefined {
    if (!this.storageKey || this.controlled) return undefined;
    try {
      const stored = this.ownerDocument.defaultView?.localStorage.getItem(
        this.storageKey,
      );
      return stored === 'true' ? true : stored === 'false' ? false : undefined;
    } catch {
      return undefined;
    }
  }

  private saveOpen(): void {
    if (!this.storageKey || this.controlled) return;
    try {
      this.ownerDocument.defaultView?.localStorage.setItem(
        this.storageKey,
        String(this.open === true),
      );
    } catch {
      /* A blocked store leaves disclosure behaviour available. */
    }
  }

  private syncHash(detail: WarCollapseToggleDetail): void {
    const view = this.ownerDocument.defaultView;
    if (
      !view ||
      !this.hashSync ||
      !this.id ||
      !detail.open ||
      detail.source === 'hash'
    )
      return;
    const url = new URL(view.location.href);
    url.hash = encodeURIComponent(this.id);
    if (url.href !== view.location.href) {
      if (this.hashSync === 'replace')
        view.history.replaceState(view.history.state, '', url);
      else view.history.pushState(view.history.state, '', url);
    }
  }

  private readonly onInvalid = (event: Event): void => {
    if (
      !(event.target instanceof HTMLElement) ||
      event.target.closest('war-collapse') !== this
    )
      return;
    const field = event.target;
    if (!(
      field instanceof HTMLInputElement ||
      field instanceof HTMLSelectElement ||
      field instanceof HTMLTextAreaElement
    ))
      return;
    const first = Array.from(field.form?.elements ?? []).find(
      (control) =>
        (control instanceof HTMLInputElement ||
          control instanceof HTMLSelectElement ||
          control instanceof HTMLTextAreaElement) &&
        control.willValidate &&
        !control.validity.valid,
    );
    if (first !== field) return;
    void this.request(true, 'property').then((opened) => {
      if (opened && field.isConnected) field.focus();
    });
  };

  private get previewLines(): number {
    return typeof this.lines === 'number' && this.lines > 0
      ? Math.floor(clamp(this.lines, 1, 100))
      : 0;
  }

  private get preview(): boolean {
    return this.previewLines > 0 && this.orientation === 'vertical';
  }

  private updatePreview(): void {
    if (!this.autoToggle || !this.preview) return;
    const content =
      this.renderRoot.querySelector<HTMLElement>('[part=content]');
    if (!content) return;
    const height = parseFloat(
      this.ownerDocument.defaultView?.getComputedStyle(content).lineHeight ??
        '',
    );
    if (Number.isFinite(height) && height > 0) {
      this.overflows = content.scrollHeight > this.previewLines * height + 1;
    }
  }

  private observePreview(): void {
    this.contentObserver?.disconnect();
    if (!this.isConnected || !this.preview || !this.autoToggle) return;
    const content = this.renderRoot.querySelector('[part=content]');
    const Observer = this.ownerDocument.defaultView?.ResizeObserver;
    if (content && Observer) {
      this.contentObserver = new Observer(() => this.updatePreview());
      this.contentObserver.observe(content);
    }
    this.updatePreview();
  }

  private measure(element: HTMLElement | null): number {
    if (!element) return 0;
    const rect = element.getBoundingClientRect();
    return this.orientation === 'horizontal' ? rect.width : rect.height;
  }

  private get animationDuration(): number {
    const reduce = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    return reduce || this.animation === 'none'
      ? 0
      : clamp(this.duration, 0, 5000, 200);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.theme = enumOr(this.theme, collapseThemes, undefined);
    this.density = enumOr(this.density, collapseDensities, undefined);
    this.tone = enumOr(this.tone, WAR_TONES, undefined);
    this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    this.size = enumOr(this.size, WAR_SIZES, 'md');
    this.shape = enumOr(this.shape, WAR_SHAPES, 'rounded');
    this.palette = enumOr(this.palette, collapsePalettes, 'none');
    this.colorScale = Math.round(clamp(this.colorScale, 1, 3, 1));
    this.fontScale = clamp(this.fontScale, 0.75, 2, 1);
    if (!this.hasUpdated && this.open === undefined)
      this.open = this.loadOpen() ?? this.defaultOpen === true;
    else if (typeof this.open !== 'boolean')
      this.open = changed.get('open') === true;
    this.orientation = enumOr(
      this.orientation,
      ['vertical', 'horizontal'] as const,
      'vertical',
    );
    this.hashSync = enumOr(
      this.hashSync,
      ['push', 'replace'] as const,
      undefined,
    );
    this.animation = enumOr(
      this.animation,
      ['height', 'fade', 'slide', 'scale', 'none'] as const,
      'height',
    );
    this.trigger = enumOr(this.trigger, ['click', 'hover'] as const, 'click');
    this.icon = enumOr(this.icon, ['plus', 'chevron', 'none'] as const, 'plus');
    this.iconPosition = enumOr(
      this.iconPosition,
      ['start', 'end'] as const,
      'end',
    );
    this.triggerArea = enumOr(
      this.triggerArea,
      ['header', 'icon'] as const,
      'header',
    );
    if (!this.tooltip) this.hideTooltip();
    if (!this.hasUpdated || changed.has('open')) {
      const panel = this.renderRoot.querySelector<HTMLElement>('[part=panel]');
      this.beforeHeight = this.measure(panel);
      this.revealed =
        this.open ||
        !!(this.hasUpdated && this.animationDuration && panel?.animate);
      this.mounted =
        this.open || (this.keepMounted && (this.mounted || !this.lazy));
      const active = this.shadowRoot?.activeElement;
      const pageActive = this.ownerDocument.activeElement;
      if (
        !this.open &&
        (panel?.contains(active ?? null) ||
          (pageActive &&
            [
              ...((
                panel?.querySelector(
                  'slot:not([name])',
                ) as HTMLSlotElement | null
              )?.assignedElements() ?? []),
            ].some((node) => node.contains(pageActive))))
      ) {
        this.triggerButton?.focus();
      }
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (
      changed.has('lines') ||
      changed.has('open') ||
      changed.has('autoToggle')
    )
      this.observePreview();
    const states = [this.open ? 'open' : 'closed'];
    if (this.disabled) states.push('disabled');
    if (this.loading) states.push('loading');
    if (this.empty) states.push('empty');
    this.setAttribute('data-state', states.join(' '));
    if (this.fontScale === 1)
      this.style.removeProperty('--collapse-font-scale');
    else
      this.style.setProperty('--collapse-font-scale', String(this.fontScale));
    const previous = changed.get('open');
    if (typeof previous !== 'boolean' || previous === this.open) return;
    const detail: WarCollapseToggleDetail = {
      open: this.open === true,
      previous,
      source: this.source,
    };
    this.source = 'property';
    this.transition = this.runMotion(detail);
  }

  private async runMotion(detail: WarCollapseToggleDetail): Promise<boolean> {
    this.resizeObserver?.disconnect();
    this.motion?.cancel();
    this.motion = undefined;
    const duration = this.animationDuration;
    const panel = this.renderRoot.querySelector<HTMLElement>('[part=panel]');
    const content =
      this.renderRoot.querySelector<HTMLElement>('[part=content]');
    if (panel && content && panel.animate && duration) {
      const from = this.beforeHeight;
      const to = detail.open ? this.measure(content) : 0;
      const keyframes = this.keyframes(from, to, detail.open);
      let effect: Animation;
      try {
        effect = panel.animate(keyframes, { duration, easing: this.easing });
      } catch {
        effect = panel.animate(keyframes, { duration, easing: 'ease' });
      }
      this.motion = effect;
      if (detail.open && this.autoHeight && this.animation === 'height') {
        const Observer = this.ownerDocument.defaultView?.ResizeObserver;
        if (Observer) {
          this.resizeObserver = new Observer(() => {
            if (
              this.motion === effect &&
              effect.effect instanceof KeyframeEffect
            ) {
              effect.effect.setKeyframes(
                this.keyframes(from, this.measure(content), true),
              );
            }
          });
          this.resizeObserver.observe(content);
        }
      }
      try {
        await effect.finished;
      } catch {
        return false;
      }
      if (this.motion !== effect) return false;
      this.resizeObserver?.disconnect();
      this.motion = undefined;
    }
    if (this.open !== detail.open) return false;
    this.revealed = detail.open;
    if (!detail.open && !this.keepMounted) this.mounted = false;
    await this.updateComplete;
    if (!this.isConnected || this.open !== detail.open) return false;
    this.saveOpen();
    this.syncHash(detail);
    this.emit('toggle', detail);
    this.emit('collapse-change', { ...detail, id: this.id });
    if (detail.source !== 'property')
      this.emit('collapse-interaction', {
        open: detail.open,
        source: detail.source,
      });
    return true;
  }

  private keyframes(from: number, to: number, open: boolean): Keyframe[] {
    const enter = open ? 0 : 1;
    const exit = open ? 1 : 0;
    const dimension = this.orientation === 'horizontal' ? 'width' : 'height';
    const geometry = [
      { [dimension]: `${from}px`, overflow: 'clip' },
      { [dimension]: `${to}px`, overflow: 'clip' },
    ];
    if (this.animation === 'height') return geometry;
    const transform =
      this.animation === 'slide'
        ? 'translateY(-0.5rem)'
        : this.animation === 'scale'
          ? 'scale(0.97)'
          : 'none';
    return [
      { ...geometry[0], opacity: enter, transform: open ? transform : 'none' },
      { ...geometry[1], opacity: exit, transform: open ? 'none' : transform },
    ];
  }

  private renderIcon() {
    const state = this.loading ? 'loading' : this.open ? 'open' : 'close';
    const custom = copy(
      this.loading
        ? this.loadingIcon
        : this.open
          ? this.openIcon
          : this.closeIcon,
    );
    const fallback = this.loading
      ? '…'
      : this.icon === 'chevron'
        ? html`<svg
            class="chevron"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            focusable="false"
          >
            <path d="m3 6 5 5 5-5" stroke="currentColor" stroke-width="1.5" />
          </svg>`
        : this.open
          ? '−'
          : '+';
    return html`<span part="icon" aria-hidden="true">
      <slot name=${`${state}-icon`}>${custom || fallback}</slot>
    </span>`;
  }
  private readonly updateEmptyState = (): void => {
    this.empty = !Array.from(this.childNodes).some((node) =>
      node.nodeType === 1
        ? !(node as Element).getAttribute('slot')
        : node.nodeType === 3 && !!node.textContent?.trim(),
    );
  };

  protected override render() {
    const title = copy(this.header) || copy(this.label) || 'Details';
    const slottedLabel = Array.from(this.children).find(
      (node) => node.getAttribute('slot') === 'label',
    );
    const subtitle = copy(this.subtitle);
    const status = copy(this.status);
    const reason = this.disabled === true ? copy(this.disabledReason) : '';
    const hint = this.tooltip ? copy(this.hint) : '';
    const level =
      Number.isInteger(this.headingLevel) &&
      this.headingLevel >= 0 &&
      this.headingLevel <= 6
        ? this.headingLevel
        : 3;
    const iconOnly = this.triggerArea === 'icon' && this.icon !== 'none';
    const progress = Number.isFinite(this.progress)
      ? clamp(this.progress, 0, 100)
      : undefined;
    const labelCopy = html`<span class=${iconOnly ? 'copy icon-only' : 'copy'}>
      <span class="title" part="title"><slot name="label">${title}</slot></span>
      ${subtitle ? html`<span class="subtitle" id="subtitle" part="subtitle">${subtitle}</span>` : nothing}
    </span>`;
    const icon = this.icon === 'none' ? nothing : this.renderIcon();
    const describedBy = [
      subtitle && 'subtitle',
      status && 'status',
      reason && 'disabled-reason',
      hint && 'hint',
    ]
      .filter(Boolean)
      .join(' ');
    const showPreview = this.preview && !this.open;
    const staticPreview = showPreview && this.autoToggle && !this.overflows;
    const validation = Math.floor(clamp(this.validation, 0, 10000));
    const layoutStyles = styleMap({
      '--war-collapse-sticky-offset': this.stickyHeader
        ? `${clamp(this.stickyOffset, 0, 1000)}px`
        : undefined,
      '--war-collapse-collapsed-size':
        this.collapsedSize === undefined
          ? undefined
          : `${clamp(this.collapsedSize, 44, 600, 44)}px`,
    });
    const panelStyles = styleMap({
      '--war-collapse-max-height':
        this.maxHeight === undefined
          ? undefined
          : `${clamp(this.maxHeight, 0, 2000)}px`,
      '--war-collapse-preview-lines': String(this.previewLines),
    });
    return html`
      <div
        part="header"
        data-trigger-area=${iconOnly ? 'icon' : 'header'}
        ?data-disabled=${this.disabled === true}
        style=${layoutStyles}
        ?hidden=${staticPreview}
        @click=${this.onHeaderClick}
        @pointerenter=${(event: PointerEvent) => {
          if (event.pointerType === 'touch') return;
          this.headerHovered = true;
          this.showTooltip();
        }}
        @pointerleave=${() => {
          this.headerHovered = false;
          if (!this.triggerFocused) this.hideTooltip();
        }}
        @keydown=${(event: KeyboardEvent) => {
          if (
            event.key === 'Escape' &&
            !event.isComposing &&
            this.tooltipOpen
          ) {
            event.preventDefault();
            this.hideTooltip();
          }
        }}
      >
        ${iconOnly ? labelCopy : nothing}
        <div
          class=${`heading ${iconOnly ? `icon-only icon-${this.iconPosition}` : ''}`}
          role=${level ? 'heading' : nothing}
          aria-level=${level || nothing}
        >
          <button
            id="trigger"
            type="button"
            part="trigger base"
            aria-label=${copy(slottedLabel?.textContent) || copy(this.label) || title}
            aria-describedby=${describedBy || nothing}
            aria-expanded=${String(this.open === true)}
            aria-controls="panel"
            ?disabled=${this.disabled === true}
            @click=${this.onTrigger}
            @focus=${() => {
              this.triggerFocused = true;
              this.showTooltip();
            }}
            @blur=${() => {
              this.triggerFocused = false;
              if (!this.headerHovered) this.hideTooltip();
            }}
          >
            ${this.iconPosition === 'start' ? icon : nothing}
            ${iconOnly ? nothing : labelCopy}
            ${this.iconPosition === 'end' ? icon : nothing}
          </button>
        </div>
        <span class="extras"><slot name="header"></slot></span>
        ${status ? html`<span part="status" id="status">${status}</span>` : nothing}
        ${
          progress === undefined
            ? nothing
            : html`<span part="progress">
                <progress
                  max="100"
                  value=${progress}
                  aria-label=${copy(this.progressLabel) || 'Progress'}
                ></progress>
                <span aria-hidden="true"
                  >${new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 1 }).format(progress / 100)}</span
                >
              </span>`
        }
        <span part="actions"><slot name="actions"></slot></span>
        ${validation ? html`<span part="validation">${validation} ${validation === 1 ? 'error' : 'errors'}</span>` : nothing}
        ${reason ? html`<p id="disabled-reason" class="reason">${reason}</p>` : nothing}
        ${hint ? html`<span id="hint" hidden>${hint}</span>` : nothing}
        ${
          this.tooltip
            ? html`<div
                part="tooltip"
                role="tooltip"
                aria-hidden="true"
                ?hidden=${!this.tooltipOpen}
              >
                <p>${title}</p>
                ${subtitle ? html`<p>${subtitle}</p>` : nothing}
                ${hint ? html`<p>${hint}</p>` : nothing}
              </div>`
            : nothing
        }
      </div>
      <div
        id="panel"
        part="panel"
        role="region"
        aria-labelledby="trigger"
        ?hidden=${!this.revealed && !showPreview}
        ?data-preview=${showPreview}
        style=${panelStyles}
        ?inert=${this.open !== true && !staticPreview}
        aria-busy=${String(this.loading === true)}
      >
        ${
          this.mounted || this.revealed || this.preview || this.printExpand
            ? html`<div part="content">
                ${this.loading ? html`<div role="status"><slot name="loading">Loading…</slot></div>` : html`<slot @slotchange=${() => this.updatePreview()}></slot>${this.empty ? html`<slot name="empty">No content.</slot>` : nothing}`}
              </div>`
            : nothing
        }
      </div>
    `;
  }
}

defineWarElement('collapse', WarCollapse);
declare global {
  interface HTMLElementTagNameMap {
    'war-collapse': WarCollapse;
  }
  interface HTMLElementEventMap {
    'war-before-toggle': CustomEvent<WarCollapseToggleDetail>;
    'war-toggle-request': CustomEvent<WarCollapseToggleDetail>;
    'war-toggle': CustomEvent<WarCollapseToggleDetail>;
    'war-collapse-change': CustomEvent<
      WarCollapseToggleDetail & { id: string }
    >;
    'war-collapse-interaction': CustomEvent<
      Pick<WarCollapseToggleDetail, 'open' | 'source'>
    >;
  }
}
