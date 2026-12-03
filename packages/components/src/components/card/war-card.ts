import {
  css,
  html,
  type PropertyDeclaration,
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
  dropIndex,
  fromNestedControl,
  groupOf,
  interactionStyles,
  safeHref,
} from './card-interaction.js';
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
 * @attr {boolean} selected - Selected state; exposed as `aria-pressed` (button) or `aria-checked` (radio when `name` is set).
 * @attr {boolean} selectable - Clicking or pressing Enter/Space toggles `selected`. Standalone cards are exposed as a toggle button, cards with a `name` as radios (wrap them in `role="radiogroup"`).
 * @attr {string} name - Group name: only one selectable card per name is selected, and name groups share roving focus and exclusive expansion.
 * @attr {string} href - Turns the card into a link (role `link`); unsafe schemes such as `javascript:` are ignored.
 * @attr {string} target - `_self` (default) or `_blank` for `href`.
 * @attr {boolean} roving-tabindex - Only one card of the group is in the tab order; arrow keys, Home and End move focus.
 * @attr {string} orientation - Arrow keys used by the roving group and the drop indicator: `both` (default), `horizontal` or `vertical`.
 * @attr {boolean} favouritable - Shows the favourite toggle in the header.
 * @attr {boolean} favourited - Favourite state.
 * @attr {boolean} pending - An action started from the card is running: shows a spinner, sets `aria-busy` and ignores activation.
 * @attr {boolean} reorderable - Cards of the same parent can be reordered by dragging or with Alt+Arrow keys.
 * @attr {number} long-press-delay - Milliseconds a touch or pen press must last to count as a long press (default 500, 0 turns it off).
 * @attr {number} double-activate-delay - Milliseconds within which a second activation is a double activation (default 0 = off).
 * @attr {string} focus-ring - `auto` (default, keyboard focus only) or `always`.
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
 * @slot context-menu - Extra items of the context menu (buttons).
 * @fires {CustomEvent<{expanded:boolean}>} war-expand-change - The user expanded or collapsed the body.
 * @fires {CustomEvent<{source:'pointer'|'keyboard';href:string}>} war-activate - Cancelable. The card was clicked or activated with Enter or Space.
 * @fires {CustomEvent<{source:'pointer'|'keyboard'}>} war-double-activate - A second activation within `double-activate-delay`, or Shift+Enter.
 * @fires {CustomEvent<{selected:boolean;name:string}>} war-select-change - Cancelable. The user (or the group) changed `selected`.
 * @fires {CustomEvent<{favourited:boolean}>} war-favourite-change - Cancelable. The user toggled the favourite control.
 * @fires {CustomEvent<{index:number}>} war-drag-start - A reorderable card was picked up.
 * @fires {CustomEvent<{from:number;to:number;source:'pointer'|'keyboard'}>} war-drop - Cancelable. A card is dropped at a new index; unless canceled the card is moved in the DOM.
 * @fires {CustomEvent<{x:number;y:number}>} war-long-press - A touch or pen press lasted `long-press-delay`.
 * @fires {CustomEvent<{open:boolean}>} war-context-menu-change - The context menu opened or closed.
 * @fires {CustomEvent<{id:string}>} war-context-action - A context action was chosen.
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
 * @csspart favourite - Favourite toggle.
 * @csspart spinner - Pending indicator.
 * @csspart drop-indicator - Line marking where a dragged card will land.
 * @csspart context-menu - Context menu.
 * @csspart context-item - Item of the context menu.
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
 * @cssprop --war-card-focus-ring-color - Colour of the keyboard focus ring.
 * @cssprop --war-card-focus-ring-width - Width of the keyboard focus ring.
 * @cssprop --war-card-focus-ring-offset - Offset of the keyboard focus ring.
 * @cssprop --war-card-favourite-color - Colour of the favourite toggle.
 * @cssprop --war-card-drop-color - Colour of the drop indicator.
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
    name: { reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rovingTabindex: { type: Boolean, attribute: 'roving-tabindex', reflect: true },
    orientation: { reflect: true },
    favouritable: { type: Boolean, reflect: true },
    favourited: { type: Boolean, reflect: true },
    pending: { type: Boolean, reflect: true },
    reorderable: { type: Boolean, reflect: true },
    longPressDelay: { type: Number, attribute: 'long-press-delay' },
    doubleActivateDelay: { type: Number, attribute: 'double-activate-delay' },
    focusRing: { attribute: 'focus-ring', reflect: true },
    contextActions: { attribute: false },
    menu: { state: true },
    announcement: { state: true },
    dropEdge: { state: true },
    dragging: { state: true },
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
    interactionStyles,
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
  declare name: string;
  declare href: string;
  declare target: '_self' | '_blank';
  declare rovingTabindex: boolean;
  declare orientation: 'both' | 'horizontal' | 'vertical';
  declare favouritable: boolean;
  declare favourited: boolean;
  declare pending: boolean;
  declare reorderable: boolean;
  declare longPressDelay: number;
  declare doubleActivateDelay: number;
  declare focusRing: 'auto' | 'always';
  declare contextActions: Array<{
    id: string;
    label: string;
    disabled?: boolean;
  }>;
  declare private menu: { left: number; top: number } | undefined;
  declare private announcement: string;
  declare private dropEdge: '' | 'before' | 'after';
  declare private dragging: boolean;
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
    this.name = '';
    this.href = '';
    this.target = '_self';
    this.rovingTabindex = false;
    this.orientation = 'both';
    this.favouritable = false;
    this.favourited = false;
    this.pending = false;
    this.reorderable = false;
    this.longPressDelay = 500;
    this.doubleActivateDelay = 0;
    this.focusRing = 'auto';
    this.contextActions = [];
    this.menu = undefined;
    this.announcement = '';
    this.dropEdge = '';
    this.dragging = false;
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

  private static dragSource: WarCard | undefined;
  private autoTab = false;
  private autoDrag = false;
  private static stamp = 0;
  private selectedAt = 0;
  private initialized = false;
  private current = false;
  private peers: WarCard[] = [];
  private viaKey = false;
  private suppressClick = false;
  private lastActivate = -Infinity;
  private pressTimer: ReturnType<typeof setTimeout> | undefined;
  private pressX = 0;
  private pressY = 0;
  private outside?: (event: Event) => void;

  private get busy(): boolean {
    return this.loading || this.pending;
  }
  private get blocked(): boolean {
    return this.disabled || this.busy;
  }
  /** A card that reacts to click and keyboard activation. */
  private get actionable(): boolean {
    return this.interactive || this.selectable || this.href !== '';
  }
  private get linkTarget(): string {
    return this.href === '' ? '' : safeHref(this.href);
  }

  private readonly guard = (event: Event): void => {
    if (!this.blocked) return;
    if (event instanceof KeyboardEvent && event.key === 'Tab') return;
    if (!this.disabled) {
      // A busy card still allows focus movement; only activation is ignored.
      const press =
        event instanceof KeyboardEvent
          ? event.key === 'Enter' || event.key === ' '
          : event.type === 'click' || event.type === 'pointerdown';
      if (!press) return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  private readonly onKey = (event: KeyboardEvent): void => {
    if (event.target !== this || this.disabled) return;
    const key = event.key;
    if (event.altKey && this.reorderable && this.reorderKey(event)) return;
    if ((key === 'ContextMenu' || (key === 'F10' && event.shiftKey)) && this.hasContext()) {
      event.preventDefault();
      this.openMenu(undefined, undefined);
      return;
    }
    if (
      this.actionable &&
      !this.busy &&
      (key === 'Enter' || (key === ' ' && !this.linkTarget))
    ) {
      event.preventDefault();
      if (key === 'Enter' && event.shiftKey) {
        this.emit('double-activate', { source: 'keyboard' });
        return;
      }
      this.viaKey = true;
      try {
        this.click();
      } finally {
        this.viaKey = false;
      }
      return;
    }
    this.rove(event);
  };
  private readonly onClick = (event: MouseEvent): void => {
    if (!this.actionable || this.blocked) return;
    if (event.defaultPrevented || fromNestedControl(event, this)) return;
    if (this.suppressClick) {
      this.suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const newTab =
      !this.viaKey && (event.ctrlKey || event.metaKey || event.shiftKey);
    this.activateCard(this.viaKey ? 'keyboard' : 'pointer', newTab);
  };
  private readonly onAuxClick = (event: MouseEvent): void => {
    if (event.button !== 1 || !this.actionable || this.blocked) return;
    if (!this.linkTarget || fromNestedControl(event, this)) return;
    this.navigate(this.linkTarget, true);
  };
  private readonly onFocus = (): void => {
    if (!this.rovingTabindex) return;
    for (const peer of groupOf(this)) peer.current = peer === this;
    this.refreshGroup();
  };
  private readonly onPointerDown = (event: PointerEvent): void => {
    this.suppressClick = false;
    this.cancelPress();
    if (
      this.blocked ||
      event.button > 0 ||
      event.pointerType === 'mouse' ||
      this.longPressDelay <= 0 ||
      fromNestedControl(event, this)
    )
      return;
    this.pressX = event.clientX;
    this.pressY = event.clientY;
    this.pressTimer = setTimeout(() => {
      this.pressTimer = undefined;
      this.suppressClick = true;
      this.emit('long-press', { x: this.pressX, y: this.pressY });
      if (this.hasContext()) this.openMenu(this.pressX, this.pressY);
    }, this.longPressDelay);
  };
  private readonly onPointerMove = (event: PointerEvent): void => {
    if (
      this.pressTimer &&
      Math.hypot(event.clientX - this.pressX, event.clientY - this.pressY) > 10
    )
      this.cancelPress();
  };
  private readonly cancelPress = (): void => {
    clearTimeout(this.pressTimer);
    this.pressTimer = undefined;
  };
  private readonly onContextMenu = (event: MouseEvent): void => {
    if (this.blocked || !this.hasContext() || fromNestedControl(event, this))
      return;
    event.preventDefault();
    this.openMenu(event.clientX, event.clientY);
  };
  private readonly onDragStart = (event: DragEvent): void => {
    if (event.target !== this) return;
    if (!this.reorderable || this.disabled || this.readOnly) {
      event.preventDefault();
      return;
    }
    this.cancelPress();
    WarCard.dragSource = this;
    this.dragging = true;
    this.setAttribute('data-dragging', '');
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', '');
    }
    const list = this.siblings();
    this.emit('drag-start', { index: list.indexOf(this) });
    this.announcement = this.i18n.message('cardPickedUp', {
      title: this.displayName(),
      position: list.indexOf(this) + 1,
      total: list.length,
    });
  };
  private readonly onDragOver = (event: DragEvent): void => {
    const source = WarCard.dragSource;
    if (!source || !this.canDropOn(source)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    this.dropEdge = this.edgeOf(event);
  };
  private readonly onDragLeave = (): void => {
    this.dropEdge = '';
  };
  private readonly onDrop = (event: DragEvent): void => {
    const source = WarCard.dragSource;
    if (!source || !this.canDropOn(source)) return;
    event.preventDefault();
    const edge = this.dropEdge || this.edgeOf(event);
    this.dropEdge = '';
    const list = this.siblings();
    const others = list.filter((card) => card !== source);
    const to = dropIndex(others.indexOf(this), edge);
    const from = list.indexOf(source);
    source.finishDrag();
    source.moveTo(from, to, 'pointer');
  };
  private readonly onDragEnd = (): void => {
    this.finishDrag();
  };

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
  ): void {
    if (name === 'selected') this.selectedAt = ++WarCard.stamp;
    super.requestUpdate(name, oldValue, options);
  }

  protected override updated(changed: Map<PropertyKey, unknown>): void {
    // The most recently selected card of a named group wins.
    if (changed.has('selected') && this.selected && this.selectable && this.name)
      for (const peer of groupOf(this))
        if (peer !== this && peer.selectable && peer.selected && peer.selectedAt < this.selectedAt) {
          peer.selected = false;
          if (peer.initialized)
            peer.emit('select-change', { selected: false, name: peer.name });
        }
    if (changed.has('expanded') && this.expanded && this.collapsible && this.name && !this.selectable)
      for (const peer of groupOf(this))
        if (peer !== this && peer.collapsible && !peer.selectable && peer.expanded) {
          peer.expanded = false;
          peer.emit('expand-change', { expanded: false });
        }
    this.applyTab();
    if (this.rovingTabindex) this.refreshGroup();
    const drag = this.reorderable && !this.disabled && !this.readOnly;
    if (drag) {
      this.setAttribute('draggable', 'true');
      this.autoDrag = true;
    } else if (this.autoDrag) {
      this.removeAttribute('draggable');
      this.autoDrag = false;
    }
    this.initialized = true;
  }

  private applyTab(): void {
    if (this.disabled && this.ownerDocument.activeElement === this) this.blur();
    if (!this.actionable || this.disabled) {
      if (this.autoTab) {
        this.removeAttribute('tabindex');
        this.autoTab = false;
      }
      return;
    }
    if (this.hasAttribute('tabindex') && !this.autoTab) return;
    const value = this.rovingTabindex && !this.isTabStop() ? '-1' : '0';
    if (this.getAttribute('tabindex') !== value)
      this.setAttribute('tabindex', value);
    this.autoTab = true;
  }

  private rovers(): WarCard[] {
    return groupOf(this).filter(
      (peer) => peer.rovingTabindex && peer.actionable && !peer.disabled,
    );
  }
  private isTabStop(): boolean {
    const list = this.rovers();
    return (
      (list.find((peer) => peer.current) ??
        list.find((peer) => peer.selected) ??
        list[0]) === this
    );
  }
  private refreshGroup(): void {
    this.peers = groupOf(this);
    for (const peer of this.peers) peer.applyTab();
  }

  private rove(event: KeyboardEvent): void {
    if (
      !this.rovingTabindex ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return;
    const rtl = this.direction === 'rtl';
    const horizontal = this.orientation !== 'vertical';
    const vertical = this.orientation !== 'horizontal';
    let step = 0;
    let edge = '';
    switch (event.key) {
      case 'ArrowRight':
        if (horizontal) step = rtl ? -1 : 1;
        break;
      case 'ArrowLeft':
        if (horizontal) step = rtl ? 1 : -1;
        break;
      case 'ArrowDown':
        if (vertical) step = 1;
        break;
      case 'ArrowUp':
        if (vertical) step = -1;
        break;
      case 'Home':
        edge = 'first';
        break;
      case 'End':
        edge = 'last';
        break;
    }
    if (!step && !edge) return;
    const list = this.rovers();
    const index = list.indexOf(this);
    if (index < 0) return;
    event.preventDefault();
    const next =
      edge === 'first'
        ? list[0]
        : edge === 'last'
          ? list[list.length - 1]
          : list[(index + step + list.length) % list.length];
    if (!next || next === this) return;
    next.focus();
    if (next.selectable && next.name) next.userSelect(true);
  }

  private activateCard(source: 'pointer' | 'keyboard', newTab: boolean): void {
    const now = Date.now();
    if (
      this.doubleActivateDelay > 0 &&
      now - this.lastActivate <= this.doubleActivateDelay
    ) {
      this.lastActivate = -Infinity;
      this.emit('double-activate', { source });
      return;
    }
    this.lastActivate = now;
    if (!this.emit('activate', { source, href: this.href }, { cancelable: true }))
      return;
    if (this.selectable && !(this.name && this.selected))
      this.userSelect(!this.selected);
    const url = this.linkTarget;
    if (url) this.navigate(url, newTab || this.target === '_blank');
  }

  /** Navigates to a link card's URL; separated so applications and tests can intercept it. */
  protected navigate(url: string, newTab: boolean): void {
    const view = this.ownerDocument.defaultView;
    if (!view) return;
    if (newTab) view.open(url, '_blank', 'noopener,noreferrer');
    else view.location.assign(url);
  }

  private userSelect(next: boolean): void {
    if (this.readOnly || this.selected === next) return;
    this.selected = next;
    if (!this.emit('select-change', { selected: next, name: this.name }, { cancelable: true })) {
      this.selected = !next;
      return;
    }
    if (!this.name) {
      const group = groupOf(this).filter((peer) => peer.selectable);
      this.announcement = this.i18n.message('cardSelectedCount', {
        count: group.filter((peer) => peer.selected).length,
        total: group.length,
      });
    }
  }

  private toggleFavourite(): void {
    if (this.readOnly || this.disabled) return;
    this.favourited = !this.favourited;
    if (!this.emit('favourite-change', { favourited: this.favourited }, { cancelable: true }))
      this.favourited = !this.favourited;
  }

  /** Keeps the card pending while `task` runs, whether it resolves or rejects. */
  async runPending<T>(task: () => Promise<T>): Promise<T> {
    this.pending = true;
    try {
      return await task();
    } finally {
      this.pending = false;
    }
  }

  private displayName(): string {
    return this.label || this.heading || this.i18n.message('cardUntitled');
  }

  // Reordering
  private siblings(): WarCard[] {
    return [...(this.parentElement?.children ?? [])].filter(
      (child): child is WarCard => child instanceof WarCard && child.reorderable,
    );
  }
  private canDropOn(source: WarCard): boolean {
    return (
      source !== this &&
      this.reorderable &&
      !this.disabled &&
      source.parentElement === this.parentElement
    );
  }
  private edgeOf(event: DragEvent): 'before' | 'after' {
    const rect = this.getBoundingClientRect();
    const first =
      this.orientation === 'horizontal'
        ? this.direction === 'rtl'
          ? event.clientX >= rect.left + rect.width / 2
          : event.clientX < rect.left + rect.width / 2
        : event.clientY < rect.top + rect.height / 2;
    return first ? 'before' : 'after';
  }
  private finishDrag(): void {
    WarCard.dragSource = undefined;
    this.dragging = false;
    this.removeAttribute('data-dragging');
    for (const card of this.siblings()) card.dropEdge = '';
  }
  private reorderKey(event: KeyboardEvent): boolean {
    const rtl = this.direction === 'rtl';
    const steps: Record<string, number> = {
      ArrowUp: -1,
      ArrowDown: 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowRight: rtl ? -1 : 1,
    };
    const step = steps[event.key];
    if (!step) return false;
    event.preventDefault();
    const from = this.siblings().indexOf(this);
    this.moveTo(from, from + step, 'keyboard');
    return true;
  }
  private moveTo(from: number, to: number, source: 'pointer' | 'keyboard'): void {
    const list = this.siblings();
    if (from < 0 || to < 0 || to >= list.length || from === to) return;
    if (!this.emit('drop', { from, to, source }, { cancelable: true })) return;
    const others = list.filter((card) => card !== this);
    const ref = others[to];
    if (ref) ref.before(this);
    else others[others.length - 1]?.after(this);
    if (source === 'keyboard') this.focus();
    this.announcement = this.i18n.message(
      source === 'keyboard' ? 'cardMoved' : 'cardDropped',
      { title: this.displayName(), position: to + 1, total: list.length },
    );
  }

  // Context menu
  private hasContext(): boolean {
    return this.contextActions.length > 0 || this.present.has('context-menu');
  }
  private openMenu(x: number | undefined, y: number | undefined): void {
    const rect = this.getBoundingClientRect();
    this.menu = {
      left: x === undefined ? 16 : Math.max(0, x - rect.left),
      top: y === undefined ? 16 : Math.max(0, y - rect.top),
    };
    this.outside = (event: Event): void => {
      if (!event.composedPath().includes(this)) this.closeMenu(false);
    };
    this.ownerDocument.addEventListener('pointerdown', this.outside, true);
    this.emit('context-menu-change', { open: true });
    void this.updateComplete.then(() => this.menuItems()[0]?.focus());
  }
  private closeMenu(restoreFocus: boolean): void {
    if (!this.menu) return;
    this.menu = undefined;
    if (this.outside)
      this.ownerDocument.removeEventListener('pointerdown', this.outside, true);
    this.outside = undefined;
    this.emit('context-menu-change', { open: false });
    if (restoreFocus) this.focus();
  }
  private menuItems(): HTMLElement[] {
    const root = this.shadowRoot;
    const own = [
      ...(root?.querySelectorAll<HTMLElement>('[part~="context-item"]:not(:disabled)') ?? []),
    ];
    const slot = root?.querySelector<HTMLSlotElement>('slot[name="context-menu"]');
    return [...own, ...((slot?.assignedElements({ flatten: true }) ?? []) as HTMLElement[])];
  }
  private onMenuKey(event: KeyboardEvent): void {
    const items = this.menuItems();
    const index = items.indexOf(
      (event.composedPath().find((node) => items.includes(node as HTMLElement)) ??
        null) as HTMLElement,
    );
    let next: HTMLElement | undefined;
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.closeMenu(true);
        return;
      case 'Tab':
        this.closeMenu(false);
        return;
      case 'ArrowDown':
        next = items[(index + 1) % items.length];
        break;
      case 'ArrowUp':
        next = items[(index - 1 + items.length) % items.length];
        break;
      case 'Home':
        next = items[0];
        break;
      case 'End':
        next = items[items.length - 1];
        break;
      default:
        return;
    }
    event.preventDefault();
    next?.focus();
  }
  private onMenuClick(event: MouseEvent): void {
    const menu = event.currentTarget as HTMLElement;
    const target = event.composedPath().find(
      (node) => node instanceof HTMLElement && node !== menu && (node.hasAttribute('data-action') || node.parentElement === this),
    ) as HTMLElement | undefined;
    if (!target) return;
    const id = target.getAttribute('data-action');
    if (id !== null && !(target as HTMLButtonElement).disabled)
      this.emit('context-action', { id });
    this.closeMenu(true);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    for (const type of ['click', 'keydown', 'keyup', 'pointerdown'])
      this.addEventListener(type, this.guard, true);
    this.addEventListener('keydown', this.onKey);
    this.addEventListener('click', this.onClick);
    this.addEventListener('auxclick', this.onAuxClick);
    this.addEventListener('focus', this.onFocus);
    this.addEventListener('pointerdown', this.onPointerDown);
    this.addEventListener('pointermove', this.onPointerMove);
    for (const type of ['pointerup', 'pointercancel', 'pointerleave'])
      this.addEventListener(type, this.cancelPress);
    this.addEventListener('contextmenu', this.onContextMenu);
    this.addEventListener('dragstart', this.onDragStart);
    this.addEventListener('dragover', this.onDragOver);
    this.addEventListener('dragleave', this.onDragLeave);
    this.addEventListener('drop', this.onDrop);
    this.addEventListener('dragend', this.onDragEnd);
    this.scan();
    this.nested = !!this.parentElement?.closest('war-card');
    this.observer = new MutationObserver(() => this.scan());
    this.observer.observe(this, { childList: true });
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    this.cancelPress();
    if (this.menu) this.closeMenu(false);
    for (const type of ['click', 'keydown', 'keyup', 'pointerdown'])
      this.removeEventListener(type, this.guard, true);
    this.removeEventListener('keydown', this.onKey);
    this.removeEventListener('click', this.onClick);
    this.removeEventListener('auxclick', this.onAuxClick);
    this.removeEventListener('focus', this.onFocus);
    this.removeEventListener('pointerdown', this.onPointerDown);
    this.removeEventListener('pointermove', this.onPointerMove);
    for (const type of ['pointerup', 'pointercancel', 'pointerleave'])
      this.removeEventListener(type, this.cancelPress);
    this.removeEventListener('contextmenu', this.onContextMenu);
    this.removeEventListener('dragstart', this.onDragStart);
    this.removeEventListener('dragover', this.onDragOver);
    this.removeEventListener('dragleave', this.onDragLeave);
    this.removeEventListener('drop', this.onDrop);
    this.removeEventListener('dragend', this.onDragEnd);
    const peers = this.peers.filter((peer) => peer !== this && peer.isConnected);
    this.peers = [];
    for (const peer of peers) peer.applyTab();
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
      customHeader ||
      !!(title || subtitle || metaInHeader) ||
      toggleable ||
      this.favouritable;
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
    // A native-like role per interaction. `option` needs a listbox parent, so
    // selection is a toggle button (radio inside a named group). Cards with
    // nested actions stay a plain group: a button or link may not contain controls.
    const selection = this.selected || this.selectable;
    const role =
      this.checked || this.checkable
        ? 'checkbox'
        : selection
          ? this.name
            ? 'radio'
            : 'button'
          : has('actions')
            ? undefined
            : this.linkTarget
              ? 'link'
              : this.interactive
                ? 'button'
                : undefined;
    const hasContext = this.hasContext();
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
              this.favouritable
                ? html`<button
                    type="button"
                    part="favourite"
                    aria-label=${this.i18n.message(
                      this.favourited ? 'cardUnfavourite' : 'cardFavourite',
                    )}
                    ?data-on=${this.favourited}
                    ?disabled=${this.disabled}
                    @click=${() => this.toggleFavourite()}
                  >
                    <span aria-hidden="true">${this.favourited ? '★' : '☆'}</span>
                  </button>`
                : nothing
            }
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
        aria-pressed=${ifDefined(
          role === 'button' && selection ? String(this.selected) : undefined,
        )}
        aria-checked=${ifDefined(
          role === 'checkbox'
            ? String(this.checked)
            : role === 'radio'
              ? String(this.selected)
              : undefined,
        )}
        aria-haspopup=${ifDefined(
          hasContext && (role === 'button' || role === 'link')
            ? 'menu'
            : undefined,
        )}
        aria-grabbed=${ifDefined(
          this.reorderable ? String(this.dragging) : undefined,
        )}
        aria-keyshortcuts=${ifDefined(
          this.reorderable
            ? 'Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight'
            : undefined,
        )}
        ?data-pending=${this.pending}
        aria-disabled=${ifDefined(this.disabled ? 'true' : undefined)}
        ?data-nested=${this.nested}
        aria-label=${ifDefined(name)}
        aria-labelledby=${ifDefined(labelledBy)}
        aria-describedby=${ifDefined(
          hasBodyContent && !loading ? `${this.uid}-body` : undefined,
        )}
        aria-busy=${loading || this.pending ? 'true' : 'false'}
      >
        ${mediaFirst ? mediaTemplate : nothing}${content}${
          mediaFirst ? nothing : mediaTemplate
        }${surfaceOverlay}${
          this.pending ? html`<div part="spinner" aria-hidden="true"></div>` : nothing
        }
      </article>
      ${
        this.dropEdge
          ? html`<div
              part="drop-indicator"
              data-edge=${this.dropEdge}
              data-axis=${this.orientation === 'horizontal' ? 'horizontal' : 'vertical'}
            ></div>`
          : nothing
      }
      ${
        this.menu
          ? html`<div
              part="context-menu"
              role="menu"
              aria-label=${this.i18n.message('cardContextMenu')}
              style=${`left:${this.menu.left}px;top:${this.menu.top}px`}
              @keydown=${(event: KeyboardEvent) => this.onMenuKey(event)}
              @click=${(event: MouseEvent) => this.onMenuClick(event)}
            >
              ${this.contextActions.map(
                (action) =>
                  html`<button
                    type="button"
                    part="context-item"
                    role="menuitem"
                    data-action=${action.id}
                    ?disabled=${action.disabled}
                  >
                    ${action.label}
                  </button>`,
              )}
              <slot name="context-menu"></slot>
            </div>`
          : nothing
      }
      <span class="sr-only" role="status"
        >${
          loading || this.pending
            ? this.i18n.message('cardLoading')
            : this.announcement
        }</span
      >`;
  }
}

defineWarElement('card', WarCard);
