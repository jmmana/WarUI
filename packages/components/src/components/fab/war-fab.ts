import {
  css,
  html,
  nothing,
  svg,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  WAR_APPEARANCES,
  WAR_SHAPES,
  WAR_TONES,
  clamp,
  enumOr,
  toneStyles,
  type WarAppearance,
  type WarShape,
  type WarSize,
  type WarTone,
} from '../../base/variants.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

const FAB_SIZES = ['sm', 'md', 'lg'] as const satisfies readonly WarSize[];
const FAB_COLORS = ['primary', 'secondary', 'surface', 'tonal'] as const;
const TOOLTIP_PLACEMENTS = ['top', 'bottom', 'start', 'end'] as const;
const MAX_ELEVATION = 3;
const DEFAULT_ELEVATION = 2;
const MIN_SIZE_PX = 24;
const MAX_SIZE_PX = 160;
const MAX_TOOLTIP_DELAY_MS = 5000;
const DEFAULT_TOOLTIP_DELAY_MS = 500;
const LONG_PRESS_MS = 500;
const LONG_PRESS_VISIBLE_MS = 2000;
const DEFAULT_BADGE_MAX = 99;

export type WarFabSize = (typeof FAB_SIZES)[number];
export type WarFabColor = (typeof FAB_COLORS)[number];
export type WarFabTooltipPlacement = (typeof TOOLTIP_PLACEMENTS)[number];

/** Detail of the cancelable `war-click` event. */
export interface WarFabClickDetail {
  href: string | undefined;
}

/** Parses the `badge` attribute: `dot`, or a positive integer shown as a count (`99+` above `max`). */
export function parseBadge(
  value: unknown,
  max: number = DEFAULT_BADGE_MAX,
): { kind: 'dot' } | { kind: 'count'; text: string } | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (text === 'dot') return { kind: 'dot' };
  if (!/^\d{1,9}$/.test(text)) return undefined;
  const count = Number(text);
  if (count <= 0) return undefined;
  return { kind: 'count', text: count > max ? `${max}+` : String(count) };
}

let nextId = 0;

/**
 * Floating action button: the primary action of a screen. Renders a native
 * `<button>` (or `<a>` when `href` is set).
 * @tag war-fab
 * @attr {string} icon - Text glyph shown in the `icon` slot fallback (decorative).
 * @attr {string} label - Accessible name; required for an icon-only FAB. Shown as text when `extended`.
 * @attr {boolean} extended - Show the label next to the icon (pill). Removing it collapses the label; the accessible name stays.
 * @attr {WarFabSize} size - `sm` (mini) | `md` | `lg`. Invalid values fall back to `md`.
 * @attr {number} size-px - Custom diameter in pixels (24 to 160); overrides `size`. Touch targets stay at least 44px.
 * @attr {WarShape} shape - `circle | rounded | square | pill`. Invalid values fall back to `circle`. An extended circle renders as a pill.
 * @attr {WarFabColor} color - `primary | secondary | surface | tonal`. Invalid values fall back to `primary`. `tone` and `appearance` win when set.
 * @attr {WarTone} tone - Semantic colour role. Invalid values are ignored.
 * @attr {WarAppearance} appearance - Fill treatment: `filled | outlined | soft`. Invalid values are ignored.
 * @attr {number} elevation - Resting shadow level 0 to 3 (default 2). Hover raises one level, press lowers one.
 * @attr {boolean} loading - Replaces the icon with a spinner and blocks activation; size stays stable.
 * @attr {string} badge - `dot` or a positive integer shown as a count. Decorative: never part of the accessible name.
 * @attr {number} badge-max - Largest count shown before `99+`-style truncation (1 to 999, default 99).
 * @attr {string} badge-label - Text read as the description of the badge.
 * @attr {number} progress - Ring progress 0 to 100. Invalid values hide the ring.
 * @attr {boolean} indeterminate - Ring of unknown progress.
 * @attr {string} tooltip - Tooltip text. Icon-only FABs default to `label`.
 * @attr {number} tooltip-delay - Hover delay in milliseconds (0 to 5000, default 500).
 * @attr {WarFabTooltipPlacement} tooltip-placement - `top | bottom | start | end`. Invalid values fall back to `top`.
 * @attr {string} active-icon - Text glyph shown instead of `icon` while `active`.
 * @attr {boolean} active - Active state; morphs the icon (for example plus to close).
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {boolean} soft-disabled - Remain focusable but block activation.
 * @attr {string} href - Render a link instead of a button.
 * @attr {string} target - Link target context.
 * @attr {string} rel - Link relationship.
 * @slot - Custom content (avatar, image) that replaces the icon.
 * @slot icon - Icon markup; falls back to the `icon` attribute.
 * @slot active-icon - Icon markup shown while `active`; falls back to `active-icon`.
 * @fires {CustomEvent<WarFabClickDetail>} war-click - Cancelable event before activation.
 * @csspart base - Native control.
 * @csspart icon - Icon wrapper.
 * @csspart active-icon - Active icon wrapper.
 * @csspart content - Custom content wrapper.
 * @csspart label - Visible label.
 * @csspart spinner - Loading indicator.
 * @csspart badge - Count or dot.
 * @csspart progress - Progress ring.
 * @csspart tooltip - Tooltip bubble.
 * @cssprop --war-fab-background - Custom background.
 * @cssprop --war-fab-foreground - Custom foreground.
 * @cssprop --war-fab-border - Custom border colour.
 * @cssprop --war-fab-radius - Custom corner radius.
 * @cssprop --war-fab-size - Diameter (set by `size` and `size-px`).
 * @cssprop --war-fab-label-max-inline-size - Longest label before it is clipped with an ellipsis.
 */
export class WarFab extends WarElement {
  static development = false;
  static override properties = {
    icon: { reflect: true },
    label: { reflect: true },
    extended: { type: Boolean, reflect: true },
    size: { reflect: true },
    sizePx: { type: Number, attribute: 'size-px' },
    shape: { reflect: true },
    color: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    elevation: { type: Number },
    loading: { type: Boolean, reflect: true },
    badge: { reflect: true },
    badgeMax: { type: Number, attribute: 'badge-max' },
    badgeLabel: { attribute: 'badge-label' },
    progress: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null || value.trim() === '' ? undefined : Number(value),
      },
    },
    indeterminate: { type: Boolean, reflect: true },
    tooltip: {},
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    tooltipPlacement: { attribute: 'tooltip-placement' },
    activeIcon: { attribute: 'active-icon' },
    active: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    softDisabled: { type: Boolean, attribute: 'soft-disabled', reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rel: { reflect: true },
    slotted: { state: true },
    tooltipOpen: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        --war-fab-fill: var(--war-color-primary);
        --war-fab-text: var(--war-color-on-primary);
        --war-fab-stroke: var(--war-color-primary);
        --war-fab-e0: var(--war-elevation-none, none);
        --war-fab-e1: var(
          --war-elevation-sm,
          0 1px 3px var(--war-color-border)
        );
        --war-fab-e2: var(
          --war-elevation-md,
          0 2px 8px var(--war-color-border)
        );
        --war-fab-e3: var(
          --war-elevation-lg,
          0 6px 16px var(--war-color-border)
        );
        --war-fab-gap: var(--war-space-xs);
        display: inline-block;
        position: relative;
      }
      :host([size='sm']) {
        --war-fab-size: 40px;
      }
      :host([size='lg']) {
        --war-fab-size: 96px;
      }
      :host([color='secondary']) {
        --war-fab-fill: var(--war-color-secondary);
        --war-fab-text: var(--war-color-on-secondary);
        --war-fab-stroke: var(--war-color-secondary);
      }
      :host([color='surface']) {
        --war-fab-fill: var(--war-color-surface);
        --war-fab-text: var(--war-color-primary);
        --war-fab-stroke: var(--war-color-border);
      }
      :host([color='tonal']) {
        --war-fab-fill: var(--war-color-primary-container);
        --war-fab-text: var(--war-color-on-primary-container);
        --war-fab-stroke: var(--war-color-primary-container);
      }
      ${toneStyles('fab')}
      [part='base'] {
        --war-fab-size-effective: var(--war-fab-size, 56px);
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-fab-gap);
        box-sizing: border-box;
        min-inline-size: var(--war-fab-size-effective);
        block-size: var(--war-fab-size-effective);
        max-inline-size: 100%;
        padding: 0;
        border: var(--war-border-width, 1px) solid
          var(--war-fab-border, var(--war-fab-stroke));
        border-radius: var(
          --war-fab-radius,
          var(--shape-radius, var(--war-radius-full, 50%))
        );
        background: var(--war-fab-background, var(--war-fab-fill));
        color: var(--war-fab-foreground, var(--war-fab-text));
        box-shadow: var(--war-fab-rest);
        font: inherit;
        font-weight: var(--war-font-weight-semibold);
        text-decoration: none;
        cursor: pointer;
        transition:
          box-shadow var(--war-duration-fast, 150ms) ease,
          transform var(--war-duration-fast, 150ms) ease;
      }
      /* Keeps a mini or custom small FAB at a 44px touch target. */
      [part='base']::after {
        content: '';
        position: absolute;
        inset: min(0px, calc((var(--war-fab-size-effective) - 44px) / 2));
      }
      [part='base'][data-extended] {
        padding-inline: var(--war-space-md, 16px);
      }
      :host([shape='rounded']) {
        --shape-radius: var(--war-radius-lg, 16px);
      }
      :host([shape='square']) {
        --shape-radius: var(--war-radius-sm, 4px);
      }
      :host([shape='pill']) {
        --shape-radius: 9999px;
      }
      :host([shape='circle']) [part='base'][data-extended] {
        --shape-radius: 9999px;
      }
      [part='base']:hover:not([aria-disabled='true']) {
        box-shadow: var(--war-fab-hover);
      }
      [part='base']:active:not([aria-disabled='true']) {
        box-shadow: var(--war-fab-press);
        transform: scale(0.97);
      }
      [part='base'][aria-disabled='true'] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        border-color: transparent;
        box-shadow: none;
        cursor: default;
      }
      [part='base'][aria-busy='true'] {
        cursor: progress;
      }
      [part='icon'],
      [part='active-icon'],
      [part='content'] {
        display: inline-grid;
        place-items: center;
        line-height: 1;
        font-size: calc(var(--war-fab-size-effective) * 0.43);
      }
      [part='icon'],
      [part='active-icon'] {
        grid-area: 1 / 1;
        transition:
          opacity var(--war-duration-fast, 150ms) ease,
          rotate var(--war-duration-fast, 150ms) ease;
      }
      .stack {
        display: inline-grid;
        place-items: center;
      }
      [part='active-icon'] {
        opacity: 0;
        rotate: 90deg;
      }
      [data-morph][data-active] [part='icon'] {
        opacity: 0;
        rotate: -90deg;
      }
      [data-morph][data-active] [part='active-icon'] {
        opacity: 1;
        rotate: 0deg;
      }
      [data-active]:not([data-morph]) [part='icon'] {
        rotate: 45deg;
      }
      [part='content'] {
        inline-size: 100%;
        block-size: 100%;
        overflow: hidden;
        border-radius: inherit;
      }
      [part='content'] ::slotted(*) {
        max-inline-size: 100%;
        max-block-size: 100%;
        object-fit: cover;
      }
      [data-content] .stack {
        display: none;
      }
      [part='label'] {
        max-inline-size: var(--war-fab-label-max-inline-size, 16rem);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        transition:
          max-inline-size var(--war-duration-fast, 150ms) ease,
          opacity var(--war-duration-fast, 150ms) ease;
      }
      [part='label'][data-collapsed] {
        max-inline-size: 0;
        opacity: 0;
      }
      [data-loading] .stack,
      [data-loading] [part='content'],
      [data-loading] [part='label'] {
        visibility: hidden;
      }
      [part='spinner'] {
        position: absolute;
        inset: 0;
        margin: auto;
        inline-size: 40%;
        block-size: 40%;
        max-inline-size: 28px;
        max-block-size: 28px;
        border: 2px solid currentColor;
        border-inline-end-style: dotted;
        border-radius: 50%;
        animation: war-fab-spin var(--war-duration-slow, 600ms) linear infinite;
      }
      [part='badge'] {
        position: absolute;
        inset-block-start: -4px;
        inset-inline-end: -4px;
        min-inline-size: 18px;
        block-size: 18px;
        padding-inline: 5px;
        border-radius: 9px;
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
        font-size: 11px;
        font-weight: var(--war-font-weight-semibold);
        line-height: 18px;
        text-align: center;
        pointer-events: none;
      }
      [part='badge'][data-dot] {
        min-inline-size: 10px;
        inline-size: 10px;
        block-size: 10px;
        padding: 0;
        border-radius: 50%;
      }
      [part='progress'] {
        position: absolute;
        inset: -6px;
        inline-size: calc(100% + 12px);
        block-size: calc(100% + 12px);
        overflow: visible;
        pointer-events: none;
        fill: none;
        stroke-width: 2.5;
      }
      [part='progress'] .track {
        stroke: var(--war-color-border);
      }
      [part='progress'] .arc {
        stroke: var(--war-fab-fill);
        stroke-linecap: round;
        transform: rotate(-90deg);
        transform-origin: center;
        transition: stroke-dasharray var(--war-duration-fast, 150ms) ease;
      }
      [part='progress'][data-indeterminate] {
        animation: war-fab-spin 1.2s linear infinite;
      }
      [part='tooltip'] {
        position: absolute;
        z-index: 1;
        inline-size: max-content;
        max-inline-size: 16rem;
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-radius-sm, 4px);
        background: var(--war-color-on-surface);
        color: var(--war-color-surface);
        font-size: var(--war-font-size-sm);
        pointer-events: none;
      }
      [part='tooltip'][data-placement='top'],
      [part='tooltip'][data-placement='bottom'] {
        inset-inline: 0;
        margin-inline: auto;
      }
      [part='tooltip'][data-placement='top'] {
        inset-block-end: calc(100% + 8px);
      }
      [part='tooltip'][data-placement='bottom'] {
        inset-block-start: calc(100% + 8px);
      }
      [part='tooltip'][data-placement='start'],
      [part='tooltip'][data-placement='end'] {
        inset-block: 0;
        block-size: fit-content;
        margin-block: auto;
      }
      [part='tooltip'][data-placement='start'] {
        inset-inline-end: calc(100% + 8px);
      }
      [part='tooltip'][data-placement='end'] {
        inset-inline-start: calc(100% + 8px);
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        white-space: nowrap;
        clip-path: inset(50%);
      }
      @keyframes war-fab-spin {
        to {
          transform: rotate(1turn);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='base'],
        [part='icon'],
        [part='active-icon'],
        [part='label'],
        [part='progress'] .arc {
          transition: none;
        }
        [part='base']:active:not([aria-disabled='true']) {
          transform: none;
        }
        [part='spinner'],
        [part='progress'][data-indeterminate] {
          animation: none;
        }
      }
      @media (forced-colors: active) {
        [part='base'] {
          border: 2px solid ButtonText;
          background: ButtonFace;
          color: ButtonText;
        }
        [part='base'][aria-disabled='true'] {
          border-color: GrayText;
          color: GrayText;
        }
        [part='badge'] {
          border: 1px solid ButtonText;
          background: Canvas;
          color: CanvasText;
        }
        [part='progress'] .arc {
          stroke: Highlight;
        }
        [part='progress'] .track {
          stroke: GrayText;
        }
      }
      @media print {
        [part='base'] {
          box-shadow: none;
        }
      }
    `,
  ];

  declare icon: string;
  declare label: string;
  declare extended: boolean;
  declare size: WarFabSize;
  declare sizePx: number | undefined;
  declare shape: WarShape;
  declare color: WarFabColor;
  declare tone: WarTone | undefined;
  declare appearance: WarAppearance | undefined;
  declare elevation: number;
  declare loading: boolean;
  declare badge: string | undefined;
  declare badgeMax: number;
  declare badgeLabel: string;
  declare progress: number | undefined;
  declare indeterminate: boolean;
  declare tooltip: string | undefined;
  declare tooltipDelay: number;
  declare tooltipPlacement: WarFabTooltipPlacement;
  declare activeIcon: string;
  declare active: boolean;
  declare disabled: boolean;
  declare softDisabled: boolean;
  declare href: string | undefined;
  declare target: string | undefined;
  declare rel: string | undefined;
  declare private slotted: ReadonlySet<string>;
  declare private tooltipOpen: boolean;

  private readonly localize = new LocalizeController(this);
  private readonly uid = `war-fab-${++nextId}`;
  private showTimer: ReturnType<typeof setTimeout> | undefined;
  private pressTimer: ReturnType<typeof setTimeout> | undefined;
  private hideTimer: ReturnType<typeof setTimeout> | undefined;
  private swallowClick = false;

  constructor() {
    super();
    this.icon = '';
    this.label = '';
    this.extended = false;
    this.size = 'md';
    this.shape = 'circle';
    this.color = 'primary';
    this.elevation = DEFAULT_ELEVATION;
    this.loading = false;
    this.badgeMax = DEFAULT_BADGE_MAX;
    this.badgeLabel = '';
    this.indeterminate = false;
    this.tooltipDelay = DEFAULT_TOOLTIP_DELAY_MS;
    this.tooltipPlacement = 'top';
    this.activeIcon = '';
    this.active = false;
    this.disabled = false;
    this.softDisabled = false;
    this.slotted = new Set();
    this.tooltipOpen = false;
    this.disposables.add(() => this.clearTimers());
  }

  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.click();
  }

  private get blocked(): boolean {
    return this.disabled || this.softDisabled || this.loading;
  }

  private get tooltipText(): string {
    const text = this.tooltip ?? (this.extended ? '' : this.label);
    return typeof text === 'string' ? text.trim() : '';
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('size')) this.size = enumOr(this.size, FAB_SIZES, 'md');
    if (changed.has('shape'))
      this.shape = enumOr(this.shape, WAR_SHAPES, 'circle');
    if (changed.has('color'))
      this.color = enumOr(this.color, FAB_COLORS, 'primary');
    if (changed.has('tone') && this.tone !== undefined)
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    if (changed.has('appearance') && this.appearance !== undefined)
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    if (changed.has('tooltipPlacement'))
      this.tooltipPlacement = enumOr(
        this.tooltipPlacement,
        TOOLTIP_PLACEMENTS,
        'top',
      );
    if (this.blocked && this.tooltipOpen && this.disabled) this.hideTooltip();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (
      (changed.has('label') ||
        (changed as Map<PropertyKey, unknown>).has('slotted') ||
        changed.has('extended')) &&
      !this.label.trim() &&
      !this.textContent?.trim()
    ) {
      devWarn(
        'war-fab',
        'requires a label: an icon-only FAB has no accessible name.',
        WarFab.development || isDevMode(),
      );
    }
  }

  private clearTimers(): void {
    clearTimeout(this.showTimer);
    clearTimeout(this.pressTimer);
    clearTimeout(this.hideTimer);
    this.showTimer = this.pressTimer = this.hideTimer = undefined;
  }

  private showTooltipSoon(delay: number): void {
    if (!this.tooltipText || this.disabled) return;
    clearTimeout(this.showTimer);
    const ms = clamp(delay, 0, MAX_TOOLTIP_DELAY_MS, DEFAULT_TOOLTIP_DELAY_MS);
    this.showTimer = setTimeout(() => (this.tooltipOpen = true), ms);
  }

  private readonly hideTooltip = (): void => {
    clearTimeout(this.showTimer);
    clearTimeout(this.pressTimer);
    clearTimeout(this.hideTimer);
    this.tooltipOpen = false;
  };

  private readonly handlePointerEnter = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return;
    this.showTooltipSoon(this.tooltipDelay);
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (event.pointerType !== 'touch' || !this.tooltipText || this.disabled)
      return;
    clearTimeout(this.pressTimer);
    this.pressTimer = setTimeout(() => {
      this.tooltipOpen = true;
      this.swallowClick = true;
      this.hideTimer = setTimeout(
        () => (this.tooltipOpen = false),
        LONG_PRESS_VISIBLE_MS,
      );
    }, LONG_PRESS_MS);
  };

  private readonly handlePointerEnd = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') clearTimeout(this.pressTimer);
    else this.hideTooltip();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.tooltipOpen) this.hideTooltip();
  };

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.swallowClick) {
      this.swallowClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (this.blocked) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const detail: WarFabClickDetail = { href: this.href };
    if (!this.emit('click', detail, { cancelable: true }))
      event.preventDefault();
  };

  private readonly handleSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const name = slot.name || 'content';
    const filled = slot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType !== 3 || (node.textContent ?? '').trim());
    const next = new Set(this.slotted);
    if (filled) next.add(name);
    else next.delete(name);
    if (next.size !== this.slotted.size) this.slotted = next;
  };

  private renderProgress() {
    const indeterminate = this.indeterminate;
    const value =
      typeof this.progress === 'number' && Number.isFinite(this.progress)
        ? clamp(this.progress, 0, 100)
        : undefined;
    if (!indeterminate && value === undefined) return nothing;
    const arc = indeterminate ? 25 : value;
    return html`<svg
      part="progress"
      viewBox="0 0 36 36"
      aria-hidden="true"
      ?data-indeterminate=${indeterminate}
    >
      ${svg`<circle class="track" cx="18" cy="18" r="17" pathLength="100"></circle>
      <circle class="arc" cx="18" cy="18" r="17" pathLength="100"
        stroke-dasharray="${arc} 100"></circle>`}
    </svg>`;
  }

  private get description(): string {
    const parts: string[] = [];
    if (this.badgeLabel.trim() && parseBadge(this.badge, this.badgeMax))
      parts.push(this.badgeLabel.trim());
    if (
      !this.indeterminate &&
      typeof this.progress === 'number' &&
      Number.isFinite(this.progress)
    ) {
      const percent = clamp(this.progress, 0, 100) / 100;
      try {
        parts.push(
          new Intl.NumberFormat(this.localize.locale, {
            style: 'percent',
          }).format(percent),
        );
      } catch {
        parts.push(`${Math.round(percent * 100)}%`);
      }
    }
    return parts.join(', ');
  }

  override render() {
    const label = this.label.trim();
    const badge = parseBadge(
      this.badge,
      clamp(this.badgeMax, 1, 999, DEFAULT_BADGE_MAX),
    );
    const hasActive = this.slotted.has('active-icon') || this.activeIcon !== '';
    const hasContent = this.slotted.has('content');
    const elevation = Math.round(
      clamp(this.elevation, 0, MAX_ELEVATION, DEFAULT_ELEVATION),
    );
    const styles: Record<string, string> = {
      '--war-fab-rest': `var(--war-fab-e${elevation})`,
      '--war-fab-hover': `var(--war-fab-e${Math.min(elevation + 1, MAX_ELEVATION)})`,
      '--war-fab-press': `var(--war-fab-e${Math.max(elevation - 1, 0)})`,
    };
    if (typeof this.sizePx === 'number' && Number.isFinite(this.sizePx))
      styles['--war-fab-size'] =
        `${clamp(this.sizePx, MIN_SIZE_PX, MAX_SIZE_PX)}px`;
    const tooltip = this.tooltipText;
    const description = this.description;
    const describedBy =
      [
        description ? `${this.uid}-desc` : '',
        this.tooltipOpen && tooltip && tooltip !== label
          ? `${this.uid}-tip`
          : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined;
    const contents = html`
      <span class="stack">
        <span part="icon"
          ><slot name="icon" @slotchange=${this.handleSlotChange}
            >${this.icon}</slot
          ></span
        >
        <span part="active-icon"
          ><slot name="active-icon" @slotchange=${this.handleSlotChange}
            >${this.activeIcon}</slot
          ></span
        >
      </span>
      <span part="content"
        ><slot @slotchange=${this.handleSlotChange}></slot
      ></span>
      ${
        label
          ? html`<span
              part="label"
              aria-hidden="true"
              ?data-collapsed=${!this.extended}
              >${label}</span
            >`
          : nothing
      }
      ${
        this.loading
          ? html`<span part="spinner" aria-hidden="true"></span>`
          : nothing
      }
      ${
        badge
          ? html`<span
              part="badge"
              aria-hidden="true"
              ?data-dot=${badge.kind === 'dot'}
              >${badge.kind === 'count' ? badge.text : nothing}</span
            >`
          : nothing
      }
      ${this.renderProgress()}
    `;
    const busy = String(this.loading);
    const blocked = String(this.blocked);
    const base =
      this.href !== undefined
        ? html`<a
            part="base"
            style=${styleMap(styles)}
            href=${ifDefined(this.disabled ? undefined : this.href)}
            target=${ifDefined(this.target)}
            rel=${ifDefined(this.rel ?? (this.target === '_blank' ? 'noopener' : undefined))}
            role=${ifDefined(this.disabled ? 'link' : undefined)}
            tabindex=${ifDefined(this.disabled ? -1 : undefined)}
            aria-busy=${busy}
            aria-disabled=${blocked}
            aria-label=${ifDefined(label || undefined)}
            aria-describedby=${ifDefined(describedBy)}
            ?data-extended=${this.extended}
            ?data-active=${this.active}
            ?data-morph=${hasActive}
            ?data-content=${hasContent}
            ?data-loading=${this.loading}
            @click=${this.handleClick}
            @pointerenter=${this.handlePointerEnter}
            @pointerleave=${this.handlePointerEnd}
            @pointerdown=${this.handlePointerDown}
            @pointerup=${this.handlePointerEnd}
            @pointercancel=${this.handlePointerEnd}
            @focus=${() => this.showTooltipSoon(0)}
            @blur=${this.hideTooltip}
            @keydown=${this.handleKeydown}
            >${contents}</a
          >`
        : html`<button
            part="base"
            type="button"
            style=${styleMap(styles)}
            ?disabled=${this.disabled}
            aria-busy=${busy}
            aria-disabled=${blocked}
            aria-label=${ifDefined(label || undefined)}
            aria-describedby=${ifDefined(describedBy)}
            ?data-extended=${this.extended}
            ?data-active=${this.active}
            ?data-morph=${hasActive}
            ?data-content=${hasContent}
            ?data-loading=${this.loading}
            @click=${this.handleClick}
            @pointerenter=${this.handlePointerEnter}
            @pointerleave=${this.handlePointerEnd}
            @pointerdown=${this.handlePointerDown}
            @pointerup=${this.handlePointerEnd}
            @pointercancel=${this.handlePointerEnd}
            @focus=${() => this.showTooltipSoon(0)}
            @blur=${this.hideTooltip}
            @keydown=${this.handleKeydown}
          >
            ${contents}
          </button>`;
    return html`${base}
    ${
      description
        ? html`<span class="sr-only" id="${this.uid}-desc"
            >${description}</span
          >`
        : nothing
    }
    ${
      this.tooltipOpen && tooltip
        ? html`<span
            part="tooltip"
            role="tooltip"
            id="${this.uid}-tip"
            data-placement=${this.tooltipPlacement}
            >${tooltip}</span
          >`
        : nothing
    }`;
  }
}

defineWarElement('fab', WarFab);
