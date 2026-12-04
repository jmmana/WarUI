import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type TemplateResult,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr, WAR_SHAPES } from '../../base/variants.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { parseRatio, scanSlots, type CardSlotName } from './card-regions.js';
import {
  ACCENT_POSITIONS,
  APPEARANCES,
  LIGHTS,
  VARIANTS,
  blurOf,
  levelOf,
  radiusOf,
  surfaceStyles,
  toneOf,
} from './card-surface.js';

const MEDIA_POSITIONS = ['top', 'start', 'end', 'bottom'] as const;
const OVERLAY_POSITIONS = [
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
] as const;
const META_POSITIONS = ['header', 'footer'] as const;
let counter = 0;

/**
 * Card with header, media, body, footer and actions regions.
 * @tag war-card
 * @attr {string} heading - Short title of the header; ignored when the `header` slot is used. Also the accessible name of the card.
 * @attr {string} subtitle - Secondary line under the title; ignored when the `header` slot is used.
 * @attr {string} meta - Subdued supporting text such as a date or author.
 * @attr {string} meta-position - Where `meta` appears: `header` (default) or `footer`.
 * @attr {string} body - Body text used when neither the `body` nor the default slot has content.
 * @attr {string} footer - Footer text used when the `footer` slot is empty.
 * @attr {number} heading-level - Level (1-6) of the title heading. Defaults to 3.
 * @attr {string} label - Explicit accessible name; takes precedence over the title.
 * @attr {string} media-position - Media placement: `top` (default), `start`, `end` or `bottom`.
 * @attr {string} media-ratio - Aspect ratio of the media such as `16/9`.
 * @attr {boolean} media-decorative - Hides the media from assistive technology.
 * @attr {string} media-label - Accessible name of informative media.
 * @attr {string} badge - Text of the badge overlay.
 * @attr {string} badge-label - Accessible name of the overlay group.
 * @attr {string} overlay-position - Corner of the badge: `top-end` (default), `top-start`, `bottom-start` or `bottom-end`.
 * @attr {boolean} overlay-decorative - Hides all overlays from assistive technology.
 * @attr {boolean} divided - Draws rules between consecutive present regions.
 * @attr {boolean} show-divider - Per-card switch for the rules; `show-divider="false"` turns them off.
 * @attr {boolean} collapsible - Adds a header control that shows and hides the body.
 * @attr {boolean} expanded - Open state of a collapsible card.
 * @attr {boolean} loading - Shows a skeleton and marks the card busy.
 * @attr {number} skeleton-lines - Number of skeleton body lines (default 3).
 * @attr {string} empty - Message shown when the card has no meaningful content.
 * @attr {string} empty-align - Empty state layout: `center` (default) or `stretch`.
 * @attr {string} variant - Surface treatment: `filled` (default), `outlined`, `soft` or `elevated`.
 * @attr {string} appearance - Shared fill treatment (`filled`, `outlined`, `soft`); used when `variant` is not set.
 * @attr {string} tone - Shared tone used by the soft variant, the gradient and the accent default.
 * @attr {string} elevation - Resting elevation: 0-5 or `none`, `low`, `medium`, `high`. The elevated variant defaults to 2.
 * @attr {string} hover-elevation - Elevation while the pointer hovers an interactive card.
 * @attr {string} focus-elevation - Elevation while an interactive card has focus.
 * @attr {boolean} interactive - Makes the card focusable and adds hover, press and elevation feedback.
 * @attr {string} radius - Corner radius: `none`, `sm`, `md`, `lg`, `xl`, `full` or a CSS length.
 * @attr {string} shape - Shared corner treatment (`rounded`, `square`, `pill`, `circle`); `radius` wins.
 * @attr {string} accent - Accent strip tone (`primary`, `success`...); empty or `none` turns it off.
 * @attr {string} accent-position - Accent edge: `start` (default), `end`, `top` or `bottom`.
 * @attr {boolean} selected - Selected state (exposed as `aria-selected`).
 * @attr {boolean} selectable - Exposes the card as an option so an unselected card reports `aria-selected="false"`.
 * @attr {boolean} checked - Checked state (exposed as `aria-checked`).
 * @attr {boolean} checkable - Exposes the card as a checkbox so an unchecked card reports `aria-checked="false"`.
 * @attr {boolean} disabled - Dims the card, ignores activation and removes it from the tab order.
 * @attr {boolean} read-only - Marks the card read-only; navigation stays possible.
 * @attr {string} surface - `solid` (default) or `glass` (translucent with backdrop blur).
 * @attr {string} blur-radius - Backdrop blur of the glass surface: a number of pixels or a CSS length.
 * @attr {boolean} gradient - Token based gradient from the surface to the tone container.
 * @attr {string} surface-tone - Tone of the gradient and soft surface; falls back to `tone`.
 * @attr {string} light-direction - Shadow light source: `top` (default), `bottom`, `start`, `end`, `top-start` or `top-end`.
 * @attr {string} print-variant - `simplified` (default) flattens shadows, blur and gradients when printing; `preserve` keeps them.
 * @slot header - Custom header; replaces title, subtitle and meta.
 * @slot media - Image, video or custom media.
 * @slot - Body fallback when the `body` slot is not used.
 * @slot body - Body content.
 * @slot footer - Footer content.
 * @slot actions - Buttons and links.
 * @slot badge - Overlay at `overlay-position`.
 * @slot overlay-top-start - Overlay in the top start corner.
 * @slot overlay-top-end - Overlay in the top end corner.
 * @slot overlay-bottom-start - Overlay in the bottom start corner.
 * @slot overlay-bottom-end - Overlay in the bottom end corner.
 * @slot skeleton - Custom loading placeholder.
 * @slot empty - Custom empty state.
 * @fires {CustomEvent<{expanded:boolean}>} war-expand-change - The user expanded or collapsed the body.
 * @csspart base - Card surface.
 * @csspart media - Media region.
 * @csspart header - Header region.
 * @csspart title - Title heading.
 * @csspart subtitle - Subtitle.
 * @csspart meta - Meta text.
 * @csspart body - Body region.
 * @csspart footer - Footer region.
 * @csspart actions - Actions region.
 * @csspart toggle - Expand control.
 * @csspart overlay - Overlay layer.
 * @csspart skeleton - Loading placeholder.
 * @csspart empty - Empty state.
 * @cssprop --war-card-background - Surface colour; inherited by nested cards unless overridden.
 * @cssprop --war-card-nested-background - Surface colour of nested cards.
 * @cssprop --war-card-border-color - Border colour.
 * @cssprop --war-card-radius - Corner radius.
 * @cssprop --war-card-padding - Region padding.
 * @cssprop --war-card-gap - Gap between actions.
 * @cssprop --war-card-divider-width - Width of dividers; `0` turns them off for all descendants.
 * @cssprop --war-card-divider-color - Colour of dividers.
 * @cssprop --war-card-media-ratio - Aspect ratio of the media.
 * @cssprop --war-card-shadow-1 - Shadow of elevation 1; levels 1-5 each have their own property.
 * @cssprop --war-card-accent-color - Colour of the accent strip.
 * @cssprop --war-card-accent-width - Thickness of the accent strip.
 * @cssprop --war-card-selected-color - Colour of the selected outline.
 */
export class WarCard extends WarElement {
  static override properties = {
    heading: { type: String },
    subtitle: { type: String },
    meta: { type: String },
    metaPosition: { attribute: 'meta-position', reflect: true },
    body: { type: String },
    footer: { type: String },
    headingLevel: { type: Number, attribute: 'heading-level' },
    label: { type: String },
    mediaPosition: { attribute: 'media-position', reflect: true },
    mediaRatio: { attribute: 'media-ratio' },
    mediaDecorative: { type: Boolean, attribute: 'media-decorative' },
    mediaLabel: { attribute: 'media-label' },
    badge: { type: String },
    badgeLabel: { attribute: 'badge-label' },
    overlayPosition: { attribute: 'overlay-position', reflect: true },
    overlayDecorative: { type: Boolean, attribute: 'overlay-decorative' },
    divided: { type: Boolean, reflect: true },
    showDivider: {
      attribute: 'show-divider',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    collapsible: { type: Boolean, reflect: true },
    expanded: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    skeletonLines: { type: Number, attribute: 'skeleton-lines' },
    empty: { type: String },
    emptyAlign: { attribute: 'empty-align', reflect: true },
    variant: { reflect: true },
    appearance: { reflect: true },
    tone: { reflect: true },
    elevation: { reflect: true },
    hoverElevation: { attribute: 'hover-elevation', reflect: true },
    focusElevation: { attribute: 'focus-elevation', reflect: true },
    interactive: { type: Boolean, reflect: true },
    radius: { reflect: true },
    shape: { reflect: true },
    accent: { reflect: true },
    accentPosition: { attribute: 'accent-position', reflect: true },
    selected: { type: Boolean, reflect: true },
    selectable: { type: Boolean, reflect: true },
    checked: { type: Boolean, reflect: true },
    checkable: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'read-only', reflect: true },
    surface: { reflect: true },
    blurRadius: { attribute: 'blur-radius', reflect: true },
    gradient: { type: Boolean, reflect: true },
    surfaceTone: { attribute: 'surface-tone', reflect: true },
    lightDirection: { attribute: 'light-direction', reflect: true },
    printVariant: { attribute: 'print-variant', reflect: true },
    present: { state: true },
    nested: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    surfaceStyles,
    css`
      :host {
        display: block;
        --war-card-pad: var(--war-card-padding, var(--war-space-md));
      }
      article {
        display: flex;
        flex-direction: column;
        position: relative;
        height: 100%;
        overflow: hidden;
        background: var(
          --war-card-background,
          var(--_surface, var(--war-color-surface))
        );
        border: 1px solid
          var(--war-card-border-color, var(--war-color-border-subtle));
        border-radius: var(
          --war-card-radius,
          var(--_radius, var(--war-radius-md))
        );
      }
      article[data-media='start'],
      article[data-media='end'] {
        flex-direction: row;
      }
      article[data-nested] {
        background: var(
          --war-card-nested-background,
          var(--war-card-background, var(--_surface, var(--war-color-surface)))
        );
      }
      .content {
        display: flex;
        flex: 1 1 0;
        flex-direction: column;
        min-width: 0;
      }
      [part~='media'] {
        position: relative;
        overflow: hidden;
        flex: none;
        aspect-ratio: var(--war-card-media-ratio, auto);
      }
      article[data-media='start'] [part~='media'],
      article[data-media='end'] [part~='media'] {
        width: 33%;
        aspect-ratio: auto;
      }
      ::slotted([slot='media']) {
        display: block;
        width: 100%;
        height: 100%;
        max-height: var(--war-card-media-max-height, 24rem);
        object-fit: cover;
      }
      .region {
        padding: var(--war-card-pad);
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .region[data-divider] {
        border-block-start: var(--war-card-divider-width, 1px) solid
          var(--war-card-divider-color, var(--war-color-border-subtle));
      }
      .head {
        display: flex;
        gap: var(--war-space-sm);
        align-items: flex-start;
      }
      .titles {
        flex: 1;
        min-width: 0;
      }
      [part~='title'] {
        font-weight: var(--war-font-weight-semibold, 600);
        font-size: var(--war-font-size-lg);
      }
      [part~='subtitle'],
      [part~='meta'] {
        color: var(--war-color-on-surface-subtle);
        font-size: var(--war-font-size-sm);
      }
      [part~='toggle'] {
        flex: none;
        font: inherit;
        color: inherit;
        background: transparent;
        border: 1px solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-sm);
        min-width: 2rem;
        min-height: 2rem;
        cursor: pointer;
      }
      [part~='toggle'] span {
        display: inline-block;
        transition: transform 0.15s;
      }
      [part~='toggle'][aria-expanded='true'] span {
        transform: rotate(180deg);
      }
      [part~='footer'] {
        color: var(--war-color-on-surface-subtle);
      }
      [part~='actions'] {
        display: flex;
        flex-wrap: wrap;
        gap: var(--war-card-gap, var(--war-space-sm));
        justify-content: flex-end;
      }
      [hidden] {
        display: none !important;
      }
      [part~='empty'] {
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        color: var(--war-color-on-surface-subtle);
      }
      :host([empty-align='stretch']) [part~='empty'] {
        align-items: stretch;
        justify-content: stretch;
        flex: 1;
        text-align: start;
      }
      [part~='overlay'] {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      [part~='overlay'] > * {
        position: absolute;
        pointer-events: auto;
        display: flex;
        gap: var(--war-space-xs);
        padding: var(--war-space-sm);
        max-width: 100%;
      }
      .top-start {
        inset-block-start: 0;
        inset-inline-start: 0;
      }
      .top-end {
        inset-block-start: 0;
        inset-inline-end: 0;
      }
      .bottom-start {
        inset-block-end: 0;
        inset-inline-start: 0;
      }
      .bottom-end {
        inset-block-end: 0;
        inset-inline-end: 0;
      }
      .badge-text {
        padding: 0 var(--war-space-sm);
        border-radius: var(--war-radius-full);
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
        font-size: var(--war-font-size-sm);
      }
      .bar {
        height: 0.75rem;
        margin-block-end: var(--war-space-sm);
        border-radius: var(--war-radius-sm);
        background: var(--war-color-border-subtle);
        animation: pulse 1.2s ease-in-out infinite;
      }
      .bar.block {
        height: 100%;
        min-height: 8rem;
        margin: 0;
        border-radius: 0;
      }
      @keyframes pulse {
        50% {
          opacity: 0.45;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .bar {
          animation: none;
        }
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @media (forced-colors: active) {
        article,
        .region[data-divider] {
          border-color: currentColor;
        }
      }
    `,
  ];

  /** Short heading; the accessible name of the card when `label` is absent. */
  declare heading: string;
  declare subtitle: string;
  declare meta: string;
  declare metaPosition: 'header' | 'footer';
  declare body: string;
  declare footer: string;
  declare headingLevel: number;
  declare label: string;
  declare mediaPosition: 'top' | 'start' | 'end' | 'bottom';
  declare mediaRatio: string;
  declare mediaDecorative: boolean;
  declare mediaLabel: string;
  declare badge: string;
  declare badgeLabel: string;
  declare overlayPosition:
    'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
  declare overlayDecorative: boolean;
  declare divided: boolean;
  declare showDivider: boolean;
  declare collapsible: boolean;
  declare expanded: boolean;
  declare loading: boolean;
  declare skeletonLines: number;
  declare empty: string;
  declare emptyAlign: 'center' | 'stretch';
  declare variant: 'filled' | 'outlined' | 'soft' | 'elevated';
  declare appearance: 'filled' | 'outlined' | 'soft';
  declare tone:
    'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  declare elevation: string;
  declare hoverElevation: string;
  declare focusElevation: string;
  declare interactive: boolean;
  declare radius: string;
  declare shape: 'circle' | 'rounded' | 'square' | 'pill';
  declare accent: string;
  declare accentPosition: 'start' | 'end' | 'top' | 'bottom';
  declare selected: boolean;
  declare selectable: boolean;
  declare checked: boolean;
  declare checkable: boolean;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare surface: 'solid' | 'glass';
  declare blurRadius: string;
  declare gradient: boolean;
  declare surfaceTone: string;
  declare lightDirection:
    'top' | 'bottom' | 'start' | 'end' | 'top-start' | 'top-end';
  declare printVariant: 'simplified' | 'preserve';
  declare private present: ReadonlySet<CardSlotName>;
  declare private nested: boolean;

  private readonly i18n = new LocalizeController(this);
  private readonly uid = `war-card-${++counter}`;
  private observer?: MutationObserver;

  constructor() {
    super();
    this.heading = '';
    this.subtitle = '';
    this.meta = '';
    this.metaPosition = 'header';
    this.body = '';
    this.footer = '';
    this.headingLevel = 3;
    this.label = '';
    this.mediaPosition = 'top';
    this.mediaRatio = '';
    this.mediaDecorative = false;
    this.mediaLabel = '';
    this.badge = '';
    this.badgeLabel = '';
    this.overlayPosition = 'top-end';
    this.overlayDecorative = false;
    this.divided = false;
    this.showDivider = true;
    this.collapsible = false;
    this.expanded = false;
    this.loading = false;
    this.skeletonLines = 3;
    this.empty = '';
    this.emptyAlign = 'center';
    this.variant = 'filled';
    this.appearance = 'filled';
    this.tone = 'primary';
    this.elevation = '';
    this.hoverElevation = '';
    this.focusElevation = '';
    this.interactive = false;
    this.radius = '';
    this.shape = 'rounded';
    this.accent = '';
    this.accentPosition = 'start';
    this.selected = false;
    this.selectable = false;
    this.checked = false;
    this.checkable = false;
    this.disabled = false;
    this.readOnly = false;
    this.surface = 'solid';
    this.blurRadius = '';
    this.gradient = false;
    this.surfaceTone = '';
    this.lightDirection = 'top';
    this.printVariant = 'simplified';
    this.present = new Set();
    this.nested = false;
  }

  private autoTab = false;
  private readonly guard = (event: Event): void => {
    if (!this.disabled) return;
    if (event instanceof KeyboardEvent && event.key === 'Tab') return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  private readonly activate = (event: KeyboardEvent): void => {
    if (event.target !== this || !this.interactive || this.disabled) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.click();
  };

  protected override updated(): void {
    const focusable = this.interactive && !this.disabled;
    if (focusable && !this.hasAttribute('tabindex')) {
      this.setAttribute('tabindex', '0');
      this.autoTab = true;
    } else if (!focusable && this.autoTab) {
      this.removeAttribute('tabindex');
      this.autoTab = false;
      if (this.disabled) this.blur();
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    for (const type of ['click', 'keydown', 'keyup', 'pointerdown'])
      this.addEventListener(type, this.guard, true);
    this.addEventListener('keydown', this.activate);
    this.scan();
    this.nested = !!this.parentElement?.closest('war-card');
    this.observer = new MutationObserver(() => this.scan());
    this.observer.observe(this, { childList: true });
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    for (const type of ['click', 'keydown', 'keyup', 'pointerdown'])
      this.removeEventListener(type, this.guard, true);
    this.removeEventListener('keydown', this.activate);
    super.disconnectedCallback();
  }

  private scan(): void {
    this.present = scanSlots(this);
  }

  private toggle(): void {
    this.expanded = !this.expanded;
    this.emit('expand-change', { expanded: this.expanded });
  }

  private region(
    name: 'header' | 'body' | 'footer' | 'actions',
    dividers: Set<string>,
    content: TemplateResult,
    extra = '',
  ): TemplateResult {
    return html`<div
      class="region ${extra}"
      part=${name}
      id=${`${this.uid}-${name}`}
      ?data-divider=${dividers.has(name)}
    >
      ${content}
    </div>`;
  }

  protected override render(): TemplateResult {
    const has = (name: CardSlotName): boolean => this.present.has(name);
    const loading = this.loading;
    const level = Math.min(6, Math.max(1, Math.round(this.headingLevel) || 3));
    const mediaPosition = enumOr(this.mediaPosition, MEDIA_POSITIONS, 'top');
    const overlayPosition = enumOr(
      this.overlayPosition,
      OVERLAY_POSITIONS,
      'top-end',
    );
    const metaPosition = enumOr(this.metaPosition, META_POSITIONS, 'header');
    const customHeader = has('header');
    const title = customHeader ? '' : this.heading;
    const subtitle = customHeader ? '' : this.subtitle;
    const metaInHeader =
      !customHeader && metaPosition === 'header' && this.meta;
    const metaInFooter = metaPosition === 'footer' && this.meta;
    const hasBodyContent =
      has('body') || has('default') || this.body.trim() !== '';
    const hasFooterContent =
      has('footer') || this.footer.trim() !== '' || !!metaInFooter;
    const hasActions = has('actions');
    const hasMedia = has('media');
    const toggleable = this.collapsible && hasBodyContent && !loading;
    const headerPresent =
      customHeader || !!(title || subtitle || metaInHeader) || toggleable;
    const isEmpty =
      !loading &&
      !hasBodyContent &&
      !hasMedia &&
      !hasFooterContent &&
      !hasActions &&
      (has('empty') || this.empty !== '');
    const variant = enumOr(
      this.variant,
      VARIANTS,
      enumOr(this.appearance, APPEARANCES, 'filled'),
    );
    const resting = levelOf(this.elevation, variant === 'elevated' ? 2 : 0);
    const hoverLevel =
      this.hoverElevation === ''
        ? undefined
        : levelOf(this.hoverElevation, resting);
    const focusLevel =
      this.focusElevation === ''
        ? undefined
        : levelOf(this.focusElevation, resting);
    const shape = enumOr(this.shape, WAR_SHAPES, 'rounded');
    const radius =
      radiusOf(this.radius) ??
      (shape === 'square'
        ? '0'
        : shape === 'rounded'
          ? undefined
          : 'var(--war-radius-full)');
    const tone = toneOf(this.surfaceTone) || toneOf(this.tone) || 'primary';
    const accent = this.accent.trim().toLowerCase();
    const accentTone =
      accent && accent !== 'none' ? toneOf(accent) || 'primary' : '';
    const blur = blurOf(this.blurRadius);
    const styles = [
      radius && `--_radius:${radius}`,
      `--_tone:var(--war-color-${tone}-container)`,
      `--_on-tone:var(--war-color-on-${tone}-container)`,
      accentTone && `--_accent:var(--war-color-${accentTone})`,
      blur && `--_blur:${blur}`,
    ]
      .filter(Boolean)
      .join(';');
    const role =
      this.checked || this.checkable
        ? 'checkbox'
        : this.selected || this.selectable
          ? 'option'
          : undefined;
    const bodyOpen = !this.collapsible || this.expanded;

    // Regions in visual order; dividers sit between consecutive present regions.
    const regions: string[] = [];
    if (headerPresent) regions.push('header');
    if (loading || hasBodyContent || isEmpty) regions.push('body');
    if (!loading && hasFooterContent) regions.push('footer');
    if (!loading && hasActions) regions.push('actions');
    const dividers = new Set<string>();
    if (this.divided && this.showDivider)
      regions.slice(1).forEach((name) => dividers.add(name));

    const ratio = parseRatio(this.mediaRatio);
    const name = this.label || undefined;
    const labelledBy = !name && title ? `${this.uid}-title` : undefined;
    const hasOverlay =
      !loading &&
      (!!this.badge ||
        has('badge') ||
        OVERLAY_POSITIONS.some((position) => has(`overlay-${position}`)));

    const overlay = hasOverlay
      ? html`<div
          part="overlay"
          aria-hidden=${ifDefined(this.overlayDecorative ? 'true' : undefined)}
        >
          <div
            class=${overlayPosition}
            role=${ifDefined(this.badgeLabel ? 'group' : undefined)}
            aria-label=${ifDefined(this.badgeLabel || undefined)}
          >
            ${this.badge ? html`<span class="badge-text">${this.badge}</span>` : nothing}
            <slot name="badge"></slot>
          </div>
          ${OVERLAY_POSITIONS.map(
            (position) =>
              html`<div class=${position}>
                <slot name=${`overlay-${position}`}></slot>
              </div>`,
          )}
        </div>`
      : nothing;

    const mediaTemplate =
      hasMedia || (loading && ratio)
        ? html`<div
            part="media"
            style=${ifDefined(ratio ? `--war-card-media-ratio:${ratio}` : undefined)}
            aria-hidden=${ifDefined(
              this.mediaDecorative || loading ? 'true' : undefined,
            )}
            role=${ifDefined(
              this.mediaLabel && !this.mediaDecorative && !loading
                ? 'group'
                : undefined,
            )}
            aria-label=${ifDefined(
              !this.mediaDecorative && !loading && this.mediaLabel
                ? this.mediaLabel
                : undefined,
            )}
          >
            ${
              loading
                ? html`<div class="bar block" part="skeleton"></div>`
                : html`<slot name="media"></slot>`
            }
            ${overlay}
          </div>`
        : nothing;

    const toggleName = title
      ? this.i18n.message('cardToggleNamed', { title })
      : this.i18n.message('cardToggle');

    const header = headerPresent
      ? this.region(
          'header',
          dividers,
          html`<div class="head">
            <div class="titles">
              ${
                customHeader
                  ? html`<slot name="header"></slot>`
                  : html`${
                      title
                        ? html`<div
                            part="title"
                            id=${`${this.uid}-title`}
                            role="heading"
                            aria-level=${level}
                          >
                            ${title}
                          </div>`
                        : nothing
                    }
                    ${
                      subtitle
                        ? html`<div part="subtitle">${subtitle}</div>`
                        : nothing
                    }
                    ${
                      metaInHeader
                        ? html`<div part="meta">${this.meta}</div>`
                        : nothing
                    }`
              }
            </div>
            ${
              toggleable
                ? html`<button
                    type="button"
                    part="toggle"
                    aria-expanded=${bodyOpen ? 'true' : 'false'}
                    aria-controls=${`${this.uid}-body`}
                    aria-label=${toggleName}
                    @click=${() => this.toggle()}
                  >
                    <span aria-hidden="true">▾</span>
                  </button>`
                : nothing
            }
          </div>`,
        )
      : nothing;

    const lines = Math.min(
      12,
      Math.max(1, Math.round(this.skeletonLines) || 3),
    );
    const skeleton = has('skeleton')
      ? html`<slot name="skeleton"></slot>`
      : html`${Array.from(
          { length: lines },
          (_, index) =>
            html`<div
              class="bar"
              style=${index === lines - 1 ? 'width:60%' : ''}
            ></div>`,
        )}`;

    let bodyContent: TemplateResult;
    if (loading)
      bodyContent = html`<div part="skeleton" aria-hidden="true">
        ${skeleton}
      </div>`;
    else if (hasBodyContent)
      bodyContent = html`<slot name="body"></slot>${
          has('body') ? nothing : html`<slot></slot>`
        }${has('body') || has('default') ? nothing : this.body}`;
    else bodyContent = html``;

    const body =
      loading || hasBodyContent
        ? html`<div
            class="region"
            part="body"
            id=${`${this.uid}-body`}
            ?hidden=${!loading && !bodyOpen}
            ?data-divider=${dividers.has('body')}
          >
            ${bodyContent}
          </div>`
        : nothing;

    const emptyState = isEmpty
      ? html`<div class="region" ?data-divider=${dividers.has('body')}>
          <div part="empty"><slot name="empty">${this.empty}</slot></div>
        </div>`
      : nothing;

    const footer =
      !loading && hasFooterContent
        ? this.region(
            'footer',
            dividers,
            html`<slot name="footer"></slot
              >${has('footer') ? nothing : this.footer}${
                metaInFooter
                  ? html`<div part="meta">${this.meta}</div>`
                  : nothing
              }`,
          )
        : nothing;

    const actions =
      !loading && hasActions
        ? this.region('actions', dividers, html`<slot name="actions"></slot>`)
        : nothing;

    const content = html`<div class="content">
      ${header}${isEmpty ? nothing : body}
      <div role="status">${emptyState}</div>
      ${footer}${actions}
    </div>`;
    const mediaFirst = mediaPosition === 'top' || mediaPosition === 'start';
    // Without media the overlay sits on the card surface instead.
    const surfaceOverlay = mediaTemplate === nothing ? overlay : nothing;

    return html`<article
        part="base"
        data-media=${mediaPosition}
        data-variant=${variant}
        data-elevation=${resting}
        data-hover-elevation=${ifDefined(hoverLevel)}
        data-focus-elevation=${ifDefined(focusLevel)}
        data-light=${enumOr(this.lightDirection, LIGHTS, 'top')}
        data-surface=${this.surface === 'glass' ? 'glass' : 'solid'}
        ?data-gradient=${this.gradient}
        ?data-selected=${this.selected || this.checked}
        data-accent=${ifDefined(accentTone || undefined)}
        data-accent-position=${enumOr(this.accentPosition, ACCENT_POSITIONS, 'start')}
        data-read-only=${ifDefined(this.readOnly ? '' : undefined)}
        style=${ifDefined(styles || undefined)}
        role=${ifDefined(role)}
        aria-selected=${ifDefined(role === 'option' ? String(this.selected) : undefined)}
        aria-checked=${ifDefined(role === 'checkbox' ? String(this.checked) : undefined)}
        aria-disabled=${ifDefined(this.disabled ? 'true' : undefined)}
        ?data-nested=${this.nested}
        aria-label=${ifDefined(name)}
        aria-labelledby=${ifDefined(labelledBy)}
        aria-describedby=${ifDefined(
          hasBodyContent && !loading ? `${this.uid}-body` : undefined,
        )}
        aria-busy=${loading ? 'true' : 'false'}
      >
        ${mediaFirst ? mediaTemplate : nothing}${content}${
          mediaFirst ? nothing : mediaTemplate
        }${surfaceOverlay}
      </article>
      <span class="sr-only" role="status"
        >${loading ? this.i18n.message('cardLoading') : ''}</span
      >`;
  }
}

defineWarElement('card', WarCard);
