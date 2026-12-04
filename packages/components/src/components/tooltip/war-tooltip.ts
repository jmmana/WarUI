import type { VirtualElement } from '@floating-ui/dom';
import { css, html, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  isComposedAncestor,
  isWarm,
  milliseconds,
  resolveTooltipElement,
  warmGroup,
} from './tooltip-geometry.js';

import { defaultTrue, virtualReference } from './tooltip-placement.js';
import { TooltipPosition } from './tooltip-position.js';
import { tooltipSurfaceStyles } from './tooltip-surface.js';

export type {
  WarTooltipRectangle,
  WarTooltipVirtualAnchor,
} from './tooltip-placement.js';
export type { WarTooltipPoint } from './tooltip-geometry.js';

export type WarTooltipCause =
  | 'property'
  | 'api'
  | 'hover'
  | 'focus'
  | 'click'
  | 'touch'
  | 'longpress'
  | 'escape'
  | 'outside'
  | 'scroll'
  | 'activation'
  | 'truncation'
  | 'target'
  | 'collision';

export interface WarTooltipVisibilityDetail {
  open: boolean;
  cause: WarTooltipCause;
  target: HTMLElement | null;
}

export type WarTooltipType = WarTooltip['type'];
export type WarTooltipFormat = WarTooltip['format'];

export interface WarTooltipRule {
  key: string;
  value: string | number | boolean;
  content: string;
}

interface TouchPress {
  id: number;
  x: number;
  y: number;
  opened: boolean;
}

const defaultTriggers = 'hover focus';
const defaultDismissal = 'escape outside';
const positioningProperties = [
  'anchor',
  'target',
  'placement',
  'logical',
  'flip',
  'shift',
  'padding',
  'fallbackPlacements',
  'gap',
  'offset',
  'arrow',
  'arrowSize',
  'arrowShape',
  'arrowOffset',
  'followCursor',
  'boundary',
  'container',
  'virtualAnchor',
  'matchWidth',
  'maxWidth',
  'avoid',
  'stacking',
  'autoUpdate',
] as const;
const disabledControl = ':disabled, [aria-disabled="true"]';
let descriptionId = 0;

function words(value: string, fallback: string): Set<string> {
  return new Set(
    (typeof value === 'string' ? value : fallback).trim().split(/[\s,]+/),
  );
}

function formatShortcut(value: string): string {
  if (!value) return '';
  const platform = globalThis.navigator?.platform ?? '';
  const modifier = /Mac|iPhone|iPad/i.test(platform) ? '⌘' : 'Ctrl';
  return value
    .split('+')
    .map((part) => {
      const key = part.trim();
      if (/^(mod|cmd|command)$/i.test(key)) return modifier;
      if (/^(ctrl|control)$/i.test(key)) return 'Ctrl';
      if (/^(alt|option)$/i.test(key))
        return /Mac|iPhone|iPad/i.test(platform) ? '⌥' : 'Alt';
      if (/^shift$/i.test(key)) return 'Shift';
      return key.length === 1 ? key.toUpperCase() : key;
    })
    .join(' + ');
}

/**
 * Nonmodal tooltip with pointer, keyboard, touch and programmatic triggers.
 * @tag war-tooltip
 * @slot - Trigger element.
 * @slot content - Plain or rich tooltip content; interactive content requires `interactive`.
 * @slot actions - Labelled actions shown when `interactive` is enabled.
 * @csspart trigger - Trigger wrapper, optionally keyboard-focusable for a disabled child.
 * @csspart tooltip - Visible tooltip in the component layer.
 * @csspart arrow - Decorative pointer.
 * @cssprop --war-tooltip-gap - Default gap, any CSS length.
 * @cssprop --war-tooltip-offset - Default cross-axis offset, any CSS length.
 * @cssprop --war-tooltip-background - Tooltip surface colour.
 * @cssprop --war-tooltip-color - Tooltip text colour.
 * @cssprop --war-tooltip-max-width - Tooltip inline-size limit.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-before-show - Cancelable event before display.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-show - Tooltip shown.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-before-hide - Cancelable event before hiding.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-hide - Tooltip hidden.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-open-request - Controlled state request.
 */
export class WarTooltip extends WarElement {
  static override properties = {
    trigger: { type: String },
    content: { type: String },
    open: { type: Boolean, reflect: true, noAccessor: true },
    openDelay: { type: Number, attribute: 'open-delay' },
    closeDelay: { type: Number, attribute: 'close-delay' },
    longPressDelay: { type: Number, attribute: 'long-press-delay' },
    focusVisibleOnly: { type: Boolean, attribute: 'focus-visible-only' },
    controlled: { type: Boolean },
    dismissOn: { type: String, attribute: 'dismiss-on' },
    wrapDisabled: { type: Boolean, attribute: 'wrap-disabled' },
    onlyWhenTruncated: { type: Boolean, attribute: 'only-when-truncated' },
    group: { type: String },
    warmup: { type: Number },
    target: {},
    anchor: { attribute: false },
    placement: { type: String },
    logical: { type: Boolean, converter: defaultTrue },
    flip: { type: Boolean, converter: defaultTrue },
    shift: { type: Boolean, converter: defaultTrue },
    padding: { type: Number },
    fallbackPlacements: { type: String, attribute: 'fallback-placements' },
    gap: { type: Number },
    offset: { type: Number },
    arrow: { type: Boolean },
    arrowSize: { type: Number, attribute: 'arrow-size' },
    arrowShape: { type: String, attribute: 'arrow-shape' },
    arrowOffset: { type: Number, attribute: 'arrow-offset' },
    followCursor: { type: Boolean, attribute: 'follow-cursor' },
    cursorSmoothing: { type: Number, attribute: 'cursor-smoothing' },
    boundary: {},
    container: {},
    virtualAnchor: { attribute: false },
    matchWidth: { type: String, attribute: 'match-width' },
    maxWidth: { attribute: 'max-width' },
    avoid: {},
    stacking: { type: String },
    animation: { type: String },
    duration: { type: Number },
    easing: { type: String },
    autoUpdate: {
      type: Boolean,
      converter: defaultTrue,
      attribute: 'auto-update',
    },
    touch: { type: String },
    title: { type: String },
    shortcut: { type: String },
    type: { type: String },
    icon: { type: String },
    interactive: { type: Boolean, reflect: true },
    image: { type: String },
    imageAlt: { type: String, attribute: 'image-alt' },
    loading: { type: Boolean, reflect: true },
    maxLines: { type: Number, attribute: 'max-lines' },
    maxHeight: { type: String, attribute: 'max-height' },
    showMore: { type: Boolean, attribute: 'show-more' },
    value: { type: Number },
    format: { type: String },
    locale: { type: String },
    currency: { type: String },
    unit: { type: String },
    rules: { type: String },
    context: { attribute: false },
    cache: { type: Boolean },
  };

  static override styles = [
    WarElement.styles,
    tooltipSurfaceStyles,
    css`
      :host {
        display: inline;
      }
      [part='trigger'] {
        display: contents;
      }
      [part='trigger'][data-disabled] {
        display: inline-block;
      }
      [part='trigger'][data-disabled] ::slotted([disabled]),
      [part='trigger'][data-disabled] ::slotted([aria-disabled='true']) {
        pointer-events: none;
      }
      [part='tooltip'] {
        position: fixed;
        z-index: var(--war-z-tooltip, 1600);
        inset: auto;
        margin: 0;
        padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
        max-inline-size: min(
          var(--war-tooltip-max-width, 22rem),
          calc(100vw - 16px)
        );
        border: 1px solid transparent;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(
          --war-tooltip-background,
          var(--war-color-on-surface, CanvasText)
        );
        color: var(--war-tooltip-color, var(--war-color-surface, Canvas));
        font-size: var(--war-font-size-sm, 0.875rem);
        overflow: visible;
        overflow-wrap: anywhere;
        pointer-events: auto;
        overflow-wrap: anywhere;
      }
      [part='tooltip'][data-type='success'] {
        border-color: var(--war-color-success, currentColor);
      }
      [part='tooltip'][data-type='warning'] {
        border-color: var(--war-color-warning, currentColor);
      }
      [part='tooltip'][data-type='error'] {
        border-color: var(--war-color-danger, currentColor);
      }
      [part='tooltip'][data-type='info'] {
        border-color: var(--war-color-info, currentColor);
      }
      [data-header] {
        display: flex;
        align-items: baseline;
        gap: var(--war-space-xs, 0.25rem);
        font-weight: 600;
      }
      [data-image] {
        display: block;
        max-inline-size: 100%;
        block-size: auto;
      }
      [data-content][data-clamped] {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: var(--war-tooltip-max-lines, 4);
        overflow: hidden;
      }
      [data-content][data-scrollable] {
        overflow: auto;
      }
      [data-state],
      [data-error] {
        display: block;
      }
      [data-actions] {
        display: flex;
        gap: var(--war-space-xs, 0.25rem);
      }
      [part='tooltip'][hidden],
      [part='tooltip'][data-positioning] {
        visibility: hidden;
      }
      [part='tooltip']::before {
        content: '';
        position: absolute;
        inset: -8px;
        z-index: -1;
      }
      @media print {
        [part='tooltip'] {
          display: none !important;
        }
      }
      @media (forced-colors: active) {
        [part='tooltip'] {
          color: CanvasText;
          background: Canvas;
          border-color: CanvasText;
        }
      }
    `,
  ];

  /** Space- or comma-separated hover, focus, click, longpress, or manual modes. */
  declare trigger: string;
  /** Plain text override. Otherwise uses the named slot or the full truncated label. */
  declare content: string;
  /** Delay for pointer hover, in milliseconds. */
  declare openDelay: number;
  /** Hover exit grace period, in milliseconds. */
  declare closeDelay: number;
  /** Minimum stationary touch press, in milliseconds. */
  declare longPressDelay: number;
  /** Restricts the focus trigger to focus-visible interaction. */
  declare focusVisibleOnly: boolean;
  /** Requests user-driven changes for the owner to accept by writing open. */
  declare controlled: boolean;
  /** Space- or comma-separated escape, outside, scroll and activation dismissals. */
  declare dismissOn: string;
  /** Lets the wrapper receive pointer and keyboard events for a disabled slotted control. */
  declare wrapDisabled: boolean;
  /** Displays when the text overflows its trigger box. */
  declare onlyWhenTruncated: boolean;
  /** Name of a group sharing recent hover activity. */
  declare group: string;
  /** Reuse window for the group's instant hover opening, in milliseconds. */
  declare warmup: number;
  /** Trigger element or selector, when the trigger is external. */
  declare target: string | HTMLElement | null;
  /** Optional element or viewport-coordinate anchor for positioning. */
  declare anchor: HTMLElement | { x: number; y: number } | null;
  /** Preferred physical or logical side and optional start/end alignment. */
  declare placement: string;
  /** Align to direction and writing mode. */
  declare logical: boolean;
  /** Use another side when the preferred side overflows. */
  declare flip: boolean;
  /** Move along the boundary edge. */
  declare shift: boolean;
  /** Boundary inset in CSS pixels. */
  declare padding: number;
  /** Ordered fallback placements, separated by spaces or commas. */
  declare fallbackPlacements: string;
  /** Distance along the placement axis, before arrow clearance. */
  declare gap: number | null;
  /** Cross-axis displacement in CSS pixels. */
  declare offset: number | null;
  /** Show a decorative arrow. */
  declare arrow: boolean;
  /** Arrow side length in CSS pixels. */
  declare arrowSize: number;
  /** Arrow silhouette. */
  declare arrowShape: 'triangle' | 'diamond';
  /** Distance from the surface corners. */
  declare arrowOffset: number;
  /** Follow a hover pointer. Keyboard focus uses the element. */
  declare followCursor: boolean;
  /** Pointer smoothing between zero and 0.95. */
  declare cursorSmoothing: number;
  /** Viewport, clipping ancestors, or a boundary element or selector. */
  declare boundary: string | HTMLElement;
  /** Select a viewport, local, or portal container layer. */
  declare container: string | HTMLElement;
  /** Viewport rectangle, Range or union of element bounds. */
  declare virtualAnchor:
    | { x: number; y: number; width?: number; height?: number }
    | Range
    | readonly HTMLElement[]
    | null;
  /** Match the anchor width exactly or as a minimum. */
  declare matchWidth: 'none' | 'exact' | 'minimum';
  /** Maximum width as CSS length or pixels. */
  declare maxWidth: string | number | null;
  /** Elements or selector the tooltip should avoid covering. */
  declare avoid: string | readonly HTMLElement[];
  /** Control collisions with earlier tooltips. */
  declare stacking: 'allow' | 'avoid' | 'close-oldest';
  /** Optional entrance and exit motion. */
  declare animation: 'none' | 'fade' | 'scale';
  /** Animation time in milliseconds. */
  declare duration: number;
  /** CSS timing function for animation. */
  declare easing: string;
  /** Observe anchor geometry while open. */
  declare autoUpdate: boolean;
  /** Tap mode keeps the native click. 'none' disables implicit touch tooltips. */
  declare touch: 'tap' | 'none';
  /** Optional heading above the content. */
  declare title: string;
  /** Shortcut such as `mod+s`; platform aliases adapt to Meta or Ctrl. */
  declare shortcut: string;
  /** Status type; the visible label keeps meaning in forced-colour modes. */
  declare type: 'default' | 'info' | 'success' | 'warning' | 'error';
  /** Optional text icon. If omitted, status types use a text symbol. */
  declare icon: string;
  /** Enables a nonmodal dialog tooltip with reachable links and actions. */
  declare interactive: boolean;
  /** Optional media preview URL. */
  declare image: string;
  /** Required text alternative for the media preview. */
  declare imageAlt: string;
  /** Shows a polite loading status while async content is being fetched. */
  declare loading: boolean;
  /** Number of lines shown before the optional show-more control. */
  declare maxLines: number;
  /** Maximum content height; overflow is scrollable. */
  declare maxHeight: string;
  /** Enables the accessible show-more control for clamped content. */
  declare showMore: boolean;
  /** Numeric value used by `format`. */
  declare value: number;
  /** Intl value format. */
  declare format: 'number' | 'currency' | 'percent' | 'date';
  /** BCP 47 locale for formatted values. */
  declare locale: string;
  /** ISO 4217 currency code when format is `currency`. */
  declare currency: string;
  /** Text unit appended to formatted values. */
  declare unit: string;
  /** JSON array of exact-match contextual rules; never evaluated as code. */
  declare rules: string;
  /** Context values read by exact-match rules. */
  declare context: Readonly<Record<string, string | number | boolean>>;
  /** Caches the most recently loaded async value for this instance. */
  declare cache: boolean;

  #open = false;
  #visible = false;
  #emitting = false;
  #stateRevision = 0;
  #source?: HTMLElement;
  #listener?: HTMLElement;
  #binding?: AbortController;
  #sourceObserver?: MutationObserver;
  #layoutObserver?: ResizeObserver;
  #contentObserver?: MutationObserver;
  #targetObserver?: MutationObserver;
  #description?: HTMLElement;
  #described?: HTMLElement;
  #ariaExpanded: string | null = null;
  #describedId = `war-tooltip-description-${++descriptionId}`;
  #position = new TooltipPosition(this);
  #releaseGroup?: () => void;
  #timer?: ReturnType<typeof setTimeout>;
  #pressTimer?: ReturnType<typeof setTimeout>;
  #press?: TouchPress;
  #suppressClickUntil = -Infinity;
  #recentTouch = -Infinity;
  #overTrigger = false;
  #overTip = false;
  #focused = false;
  #pinned = false;
  #usingPopover = false;
  #asyncContent = '';
  #asyncError = '';
  #actionFeedback = '';
  #asyncLoader?: (signal: AbortSignal) => Promise<string>;
  #loadController?: AbortController;
  #loadRevision = 0;
  #expanded = false;
  #cachedContent: string | undefined;
  private readonly localize = new LocalizeController(this);

  constructor() {
    super();
    this.trigger = defaultTriggers;
    this.content = '';
    this.openDelay = 400;
    this.closeDelay = 120;
    this.longPressDelay = 500;
    this.focusVisibleOnly = false;
    this.controlled = false;
    this.dismissOn = defaultDismissal;
    this.wrapDisabled = false;
    this.onlyWhenTruncated = false;
    this.group = '';
    this.warmup = 700;
    this.target = null;
    this.anchor = null;
    this.placement = 'top';
    this.logical = true;
    this.flip = true;
    this.shift = true;
    this.padding = 8;
    this.fallbackPlacements = '';
    this.gap = null;
    this.offset = null;
    this.arrow = false;
    this.arrowSize = 8;
    this.arrowShape = 'triangle';
    this.arrowOffset = 4;
    this.followCursor = false;
    this.cursorSmoothing = 0;
    this.boundary = 'viewport';
    this.container = 'viewport';
    this.virtualAnchor = null;
    this.matchWidth = 'none';
    this.maxWidth = null;
    this.avoid = '';
    this.stacking = 'allow';
    this.animation = 'none';
    this.duration = 140;
    this.easing = 'ease-out';
    this.autoUpdate = true;
    this.touch = 'tap';
    this.title = '';
    this.shortcut = '';
    this.type = 'default';
    this.icon = '';
    this.interactive = false;
    this.image = '';
    this.imageAlt = '';
    this.loading = false;
    this.maxLines = 0;
    this.maxHeight = '';
    this.showMore = false;
    this.value = Number.NaN;
    this.format = 'number';
    this.locale = 'en';
    this.currency = 'USD';
    this.unit = '';
    this.rules = '';
    this.context = {};
    this.cache = true;
  }

  /** Requested visibility. Assign while detached to show on connection. */
  get open(): boolean {
    return this.#open;
  }
  set open(value: boolean) {
    if (this.#emitting) return;
    const next = value === true;
    if (next === this.#open) return;
    const previous = this.#open;
    this.#open = next;
    this.requestUpdate('open', previous);
    if (this.isConnected && this.hasUpdated) this.#apply(next, 'property');
  }

  /** Requests display, or emits a request if controlled. */
  show(): boolean {
    return this.#request(true, 'api');
  }

  /** Requests hiding, or emits a request if controlled. */
  hide(): boolean {
    return this.#request(false, 'api');
  }

  /** Repositions an open tooltip, including when observation is disabled. */
  refreshPosition(): void {
    this.#position.refresh();
  }

  /** Load dynamic content with cancellation, in-instance caching, and recoverable errors. */
  async loadContent(
    loader?: (signal: AbortSignal) => Promise<string>,
  ): Promise<string> {
    if (loader && loader !== this.#asyncLoader) {
      this.#asyncLoader = loader;
      this.#cachedContent = undefined;
    }
    if (!this.#asyncLoader) return this.#asyncContent;
    if (this.cache && this.#cachedContent !== undefined) {
      this.#asyncContent = this.#cachedContent;
      this.#asyncError = '';
      this.loading = false;
      this.#syncText();
      return this.#asyncContent;
    }
    this.#loadController?.abort();
    const controller = (this.#loadController = new AbortController());
    const revision = ++this.#loadRevision;
    this.#asyncError = '';
    this.loading = true;
    this.requestUpdate();
    this.#syncText();
    try {
      const value = await this.#asyncLoader(controller.signal);
      if (revision !== this.#loadRevision || controller.signal.aborted)
        return this.#asyncContent;
      this.#asyncContent = String(value ?? '');
      if (this.cache) {
        this.#cachedContent = this.#asyncContent;
      }
      this.#asyncError = '';
      return this.#asyncContent;
    } catch (error) {
      if (revision !== this.#loadRevision || controller.signal.aborted)
        return this.#asyncContent;
      this.#asyncError =
        error instanceof Error && error.message
          ? error.message
          : this.localize.message('tooltipLoadFailed');
      this.emit('content-error', { message: this.#asyncError });
      return '';
    } finally {
      if (revision === this.#loadRevision) {
        this.loading = false;
        this.#loadController = undefined;
        this.requestUpdate();
        this.#syncText();
      }
    }
  }

  /** Repeats the most recent async content load after an error. */
  async retry(): Promise<boolean> {
    if (!this.#asyncLoader) return false;
    this.#cachedContent = undefined;
    await this.loadContent();
    return this.#asyncError === '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this.#onActionClick);
    this.#contentObserver = new MutationObserver(this.#onSlotChange);
    this.#contentObserver.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
    });
    if (this.hasUpdated) this.requestUpdate();
  }

  override disconnectedCallback(): void {
    this.removeEventListener('click', this.#onActionClick);
    this.#loadRevision++;
    this.#loadController?.abort();
    this.#loadController = undefined;
    this.#clearDelay();
    this.#endPress(false);
    this.#detachBinding();
    this.#targetObserver?.disconnect();
    this.#targetObserver = undefined;
    this.#contentObserver?.disconnect();
    this.#contentObserver = undefined;
    this.#position.stop();
    this.#releaseGroup?.();
    this.#releaseGroup = undefined;
    this.#visible = false;
    super.disconnectedCallback();
  }

  override render() {
    return html`<span part="trigger"
        ><slot @slotchange=${this.#onSlotChange}></slot
      ></span>
      <div
        part="tooltip"
        role="tooltip"
        hidden
        tabindex="-1"
        data-type="${this.type || 'default'}"
        data-interactive="${this.interactive ? 'true' : 'false'}"
        @pointerenter=${this.#enterTip}
        @pointerleave=${this.#leaveTip}
        @pointercancel=${this.#leaveTip}
        @click=${this.#onActionClick}
        @keydown=${this.#onPanelKeydown}
      >
        <span data-header hidden
          ><span data-icon aria-hidden="true"></span><strong data-title></strong
          ><kbd data-shortcut></kbd></span
        ><img data-image hidden /><span data-content data-clamped="false"
          ><slot name="content" @slotchange=${this.#onSlotChange}></slot
          ><span data-text></span><span data-async></span></span
        ><span data-state role="status" aria-live="polite" hidden></span
        ><span data-error role="alert" hidden></span
        ><button
          type="button"
          data-more
          hidden
          aria-expanded="false"
          @click=${this.#toggleExpanded}
        ></button
        ><span data-actions
          ><slot name="actions" @slotchange=${this.#onSlotChange}></slot
        ></span
        ><span part="arrow" aria-hidden="true" hidden></span>
      </div>
      <span data-tooltip-measure aria-hidden="true"></span>`;
  }

  protected override updated(changes: PropertyValues<this>): void {
    this.#bind();
    if (changes.has('target') || changes.has('anchor') || !this.#targetObserver)
      this.#observeTarget();
    this.#syncText();
    this.#syncContentPresentation();
    if (this.#open && !this.#visible) this.#apply(true, 'property');
    else if (
      this.#visible &&
      positioningProperties.some((key) => changes.has(key))
    )
      this.#startPositioning();
    if (this.#visible && this.onlyWhenTruncated && !this.#truncated())
      this.#request(false, 'truncation');
  }

  #panel(): HTMLElement | undefined {
    return (
      this.renderRoot.querySelector<HTMLElement>('[part=tooltip]') ?? undefined
    );
  }

  #wrapper(): HTMLElement | undefined {
    return (
      this.renderRoot.querySelector<HTMLElement>('[part=trigger]') ?? undefined
    );
  }

  #anchorReference(): HTMLElement | VirtualElement | undefined {
    if (this.virtualAnchor)
      return virtualReference(this.virtualAnchor, this.#source);
    const anchor = this.anchor;
    if (
      anchor &&
      typeof anchor === 'object' &&
      'x' in anchor &&
      'y' in anchor &&
      !(anchor instanceof HTMLElement)
    ) {
      if (!Number.isFinite(anchor.x) || !Number.isFinite(anchor.y))
        return undefined;
      return {
        getBoundingClientRect: () =>
          DOMRect.fromRect({ x: anchor.x, y: anchor.y }),
      };
    }
    return anchor instanceof HTMLElement
      ? resolveTooltipElement(this, anchor)
      : this.#source;
  }

  #resolveSource(): HTMLElement | undefined {
    if (this.target !== null && this.target !== '')
      return resolveTooltipElement(this, this.target);
    const slot = this.#wrapper()?.querySelector<HTMLSlotElement>('slot');
    const child = slot
      ?.assignedElements({ flatten: true })
      .find(
        (element): element is HTMLElement => element instanceof HTMLElement,
      );
    return (
      child ??
      (this.anchor instanceof HTMLElement
        ? resolveTooltipElement(this, this.anchor)
        : undefined)
    );
  }

  #onSlotChange = (): void => {
    if (!this.isConnected) return;
    this.#bind();
    this.#syncText();
    this.#layoutChanged();
  };

  #observeTarget(): void {
    this.#targetObserver?.disconnect();
    this.#targetObserver = undefined;
    if (!this.target && !(this.anchor instanceof HTMLElement)) return;
    const observer = new MutationObserver(() => {
      this.#bind();
      if (!this.#anchorReference()) this.#apply(false, 'target', true);
    });
    const root = this.getRootNode();
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['id'],
    });
    if (root !== this.ownerDocument)
      observer.observe(this.ownerDocument, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['id'],
      });
    this.#targetObserver = observer;
  }

  #bind(): void {
    const source = this.#resolveSource();
    const wrapper = this.#wrapper();
    const disabledWrapper =
      this.wrapDisabled &&
      source?.parentElement === this &&
      source.matches(disabledControl);
    const listener = disabledWrapper ? wrapper : source;
    if (source === this.#source && listener === this.#listener && this.#binding)
      return;
    const previous = this.#source;
    this.#clearDelay();
    this.#endPress(false);
    this.#detachBinding();
    this.#source = source;
    this.#listener = listener;
    if (disabledWrapper) {
      wrapper?.setAttribute('data-disabled', '');
      wrapper?.setAttribute('tabindex', '0');
      wrapper?.setAttribute('role', 'group');
      wrapper?.setAttribute('aria-disabled', 'true');
      const label =
        source.getAttribute('aria-label') || source.textContent?.trim();
      if (label) wrapper?.setAttribute('aria-label', label);
    }
    if (!this.isConnected) return;
    const binding = (this.#binding = new AbortController());
    const options = { signal: binding.signal };
    listener?.addEventListener('pointerenter', this.#enterTrigger, options);
    listener?.addEventListener('pointerleave', this.#leaveTrigger, options);
    listener?.addEventListener('focusin', this.#focusTrigger, options);
    listener?.addEventListener('focusout', this.#blurTrigger, options);
    listener?.addEventListener('pointerdown', this.#pointerDown, options);
    listener?.addEventListener('click', this.#click, {
      ...options,
      capture: true,
    });
    listener?.addEventListener('contextmenu', this.#contextMenu, options);
    const doc = this.ownerDocument;
    const view = doc.defaultView;
    doc.addEventListener('pointerdown', this.#outside, {
      ...options,
      capture: true,
    });
    doc.addEventListener('pointermove', this.#pointerMove, {
      ...options,
      capture: true,
    });
    doc.addEventListener('pointerup', this.#pointerUp, {
      ...options,
      capture: true,
    });
    doc.addEventListener('pointercancel', this.#pointerCancel, {
      ...options,
      capture: true,
    });
    doc.addEventListener('keydown', this.#key, { ...options, capture: true });
    doc.addEventListener('scroll', this.#scroll, { ...options, capture: true });
    view?.addEventListener('scroll', this.#scroll, options);
    view?.addEventListener('resize', this.#layoutChanged, options);
    doc.fonts?.addEventListener('loadingdone', this.#layoutChanged, options);
    if (source) {
      this.#sourceObserver = new MutationObserver(this.#onSlotChange);
      this.#sourceObserver.observe(source, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['disabled', 'aria-disabled', 'style', 'class'],
      });
      const Resize = view?.ResizeObserver;
      if (Resize) {
        this.#layoutObserver = new Resize(this.#layoutChanged);
        this.#layoutObserver.observe(source);
      }
    }
    this.#syncText();
    if (this.#visible && previous !== source) {
      if (this.#anchorReference()) this.#startPositioning();
      else this.#apply(false, 'target', true);
    }
  }

  #detachBinding(): void {
    this.#binding?.abort();
    this.#binding = undefined;
    this.#sourceObserver?.disconnect();
    this.#layoutObserver?.disconnect();
    this.#wrapper()?.removeAttribute('data-disabled');
    this.#wrapper()?.removeAttribute('tabindex');
    this.#wrapper()?.removeAttribute('role');
    this.#wrapper()?.removeAttribute('aria-disabled');
    this.#wrapper()?.removeAttribute('aria-label');
    if (this.#described) {
      this.#removeDescription(this.#described);
      if (this.#ariaExpanded === null)
        this.#described.removeAttribute('aria-expanded');
      else this.#described.setAttribute('aria-expanded', this.#ariaExpanded);
    }
    this.#description?.remove();
    this.#description = undefined;
    this.#described = undefined;
    this.#listener = undefined;
    this.#source = undefined;
    this.#overTrigger = this.#overTip = this.#focused = this.#pinned = false;
  }

  #removeDescription(target: HTMLElement): void {
    const values = (target.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter((value) => value && value !== this.#describedId);
    if (values.length)
      target.setAttribute('aria-describedby', values.join(' '));
    else target.removeAttribute('aria-describedby');
  }

  #syncText(): void {
    const slot = this.#panel()?.querySelector<HTMLSlotElement>('slot');
    const content = slot
      ?.assignedNodes({ flatten: true })
      .map((node) => node.textContent ?? '')
      .join(' ')
      .trim();
    const plain =
      this.#ruleContent() ||
      this.#asyncContent ||
      this.#formatValue() ||
      (typeof this.content === 'string' ? this.content.trim() : '');
    const fallback =
      this.onlyWhenTruncated && !content
        ? this.#source?.textContent?.trim()
        : undefined;
    const text = content || plain || fallback || '';
    const textNode = this.#panel()?.querySelector('[data-text]');
    if (textNode && textNode.textContent !== (content ? '' : text))
      textNode.textContent = content ? '' : text;
    this.#position.syncContent(this.#panel());
    const target = this.#listener;
    if (!target) return;
    if (!this.#described) {
      this.#described = target;
      this.#ariaExpanded = target.getAttribute('aria-expanded');
    }
    const descriptionText = [
      this.type !== 'default'
        ? `${this.localize.message(`tooltipType${this.type[0]?.toUpperCase()}${this.type.slice(1)}`)}.`
        : '',
      this.title.trim(),
      this.shortcut ? `Shortcut ${formatShortcut(this.shortcut)}.` : '',
      text,
      this.image ? this.imageAlt.trim() : '',
      this.loading ? `${this.localize.message('tooltipLoading')}.` : '',
    ]
      .filter(Boolean)
      .join(' ');
    if (descriptionText && !this.#description) {
      const description = (this.#description =
        this.ownerDocument.createElement('span'));
      description.id = this.#describedId;
      description.hidden = true;
      const root = target.getRootNode();
      (root instanceof ShadowRoot ? root : this.ownerDocument.body).append(
        description,
      );
    }
    if (this.#description && this.#description.textContent !== descriptionText)
      this.#description.textContent = descriptionText;
    const current = (target.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter(Boolean);
    if (descriptionText && !current.includes(this.#describedId))
      target.setAttribute(
        'aria-describedby',
        [...current, this.#describedId].join(' '),
      );
    else if (!descriptionText && current.includes(this.#describedId))
      this.#removeDescription(target);
    const expanded =
      this.interactive ||
      this.#triggers('click') ||
      (this.touch === 'tap' && !this.#triggers('manual'));
    if (expanded) target.setAttribute('aria-expanded', String(this.#visible));
    else if (this.#ariaExpanded === null)
      target.removeAttribute('aria-expanded');
    else target.setAttribute('aria-expanded', this.#ariaExpanded);
  }

  #formatValue(): string {
    if (!Number.isFinite(this.value)) return '';
    try {
      const locale = this.locale || 'en';
      const formatted =
        this.format === 'date'
          ? new Intl.DateTimeFormat(locale).format(new Date(this.value))
          : new Intl.NumberFormat(
              locale,
              this.format === 'currency'
                ? { style: 'currency', currency: this.currency || 'USD' }
                : this.format === 'percent'
                  ? { style: 'percent' }
                  : undefined,
            ).format(this.value);
      return this.unit ? `${formatted} ${this.unit}` : formatted;
    } catch {
      return String(this.value);
    }
  }

  #ruleContent(): string {
    if (!this.rules) return '';
    try {
      const rules: unknown = JSON.parse(this.rules);
      if (!Array.isArray(rules)) return '';
      for (const entry of rules) {
        if (!entry || typeof entry !== 'object') continue;
        const rule = entry as {
          key?: unknown;
          value?: unknown;
          content?: unknown;
        };
        if (typeof rule.key !== 'string' || typeof rule.content !== 'string')
          continue;
        if (this.context?.[rule.key] === rule.value) return rule.content;
      }
    } catch {
      return '';
    }
    return '';
  }

  #syncContentPresentation(): void {
    const panel = this.#panel();
    if (!panel) return;
    const type = ['default', 'info', 'success', 'warning', 'error'].includes(
      this.type,
    )
      ? this.type
      : 'default';
    panel.setAttribute('data-type', type);
    panel.setAttribute('role', this.interactive ? 'dialog' : 'tooltip');
    panel.toggleAttribute('aria-modal', false);
    const header = panel.querySelector<HTMLElement>('[data-header]');
    const icon = panel.querySelector<HTMLElement>('[data-icon]');
    const title = panel.querySelector<HTMLElement>('[data-title]');
    const shortcut = panel.querySelector<HTMLElement>('[data-shortcut]');
    if (header)
      header.hidden = !(
        this.title ||
        this.icon ||
        type !== 'default' ||
        this.shortcut
      );
    if (icon)
      icon.textContent =
        this.icon ||
        ((
          { info: 'i', success: '✓', warning: '!', error: '×' } as Record<
            string,
            string
          >
        )[type] ??
          '');
    if (title)
      title.textContent =
        this.title ||
        (type !== 'default'
          ? this.localize.message(
              `tooltipType${type[0]!.toUpperCase()}${type.slice(1)}`,
            )
          : '');
    if (shortcut) {
      shortcut.textContent = formatShortcut(this.shortcut);
      shortcut.hidden = !this.shortcut;
    }
    const image = panel.querySelector<HTMLImageElement>('[data-image]');
    const safeImage = /^(https?:|blob:|data:image\/)/i.test(this.image || '');
    if (image) {
      image.hidden = !safeImage;
      image.alt = this.imageAlt || this.localize.message('tooltipPreview');
      if (safeImage && image.getAttribute('src') !== this.image)
        image.src = this.image;
      else if (!safeImage) image.removeAttribute('src');
      image.loading = 'lazy';
    }
    const state = panel.querySelector<HTMLElement>('[data-state]');
    if (state) {
      state.hidden = !this.loading && !this.#actionFeedback;
      state.textContent = this.loading
        ? this.localize.message('tooltipLoading')
        : this.#actionFeedback;
    }
    const error = panel.querySelector<HTMLElement>('[data-error]');
    if (error) {
      error.hidden = !this.#asyncError;
      error.textContent = this.#asyncError;
    }
    const content = panel.querySelector<HTMLElement>('[data-content]');
    const maxLines = Math.max(0, Math.min(20, Math.floor(this.maxLines || 0)));
    if (content) {
      content.toggleAttribute('data-clamped', maxLines > 0 && !this.#expanded);
      content.toggleAttribute('data-scrollable', Boolean(this.maxHeight));
      if (maxLines)
        panel.style.setProperty('--war-tooltip-max-lines', String(maxLines));
      else panel.style.removeProperty('--war-tooltip-max-lines');
      content.style.maxBlockSize = this.maxHeight || '';
    }
    const more = panel.querySelector<HTMLButtonElement>('[data-more]');
    if (more) {
      const visible = this.showMore && maxLines > 0;
      more.hidden = !visible;
      more.setAttribute('aria-expanded', String(this.#expanded));
      more.textContent = visible
        ? this.localize.message(
            this.#expanded ? 'tooltipShowLess' : 'tooltipShowMore',
          )
        : '';
    }
  }

  #toggleExpanded = (event: Event): void => {
    event.stopPropagation();
    this.#expanded = !this.#expanded;
    this.#syncContentPresentation();
  };

  #onActionClick = (event: MouseEvent): void => {
    const target = event
      .composedPath()
      .find(
        (node): node is HTMLElement =>
          node instanceof HTMLElement &&
          node.matches('button, a[href], [role="button"]'),
      );
    if (target && target.slot === 'actions') {
      const label =
        target.getAttribute('aria-label') ||
        target.textContent?.trim() ||
        this.localize.message('tooltipAction');
      this.#actionFeedback = this.localize.message(
        'tooltipActionActivated',
        { action: label },
      );
      this.#syncContentPresentation();
      this.emit('action', {
        label,
        target,
      });
    }
  };

  #onPanelKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.interactive) this.#source?.focus();
  };

  #truncated(): boolean {
    const source = this.#source;
    return (
      !!source &&
      (source.scrollWidth > source.clientWidth ||
        source.scrollHeight > source.clientHeight)
    );
  }

  #layoutChanged = (): void => {
    if (!this.onlyWhenTruncated) return;
    this.#syncText();
    if (!this.#truncated()) this.#request(false, 'truncation');
    else if (this.#overTrigger || this.#focused)
      this.#request(true, this.#focused ? 'focus' : 'hover');
  };

  #startPositioning(enter = false): void {
    const natural = this.#panel();
    if (!natural) return;
    this.#position.start(
      {
        natural,
        anchor: () => this.#anchorReference(),
        visible: () => this.#visible,
        missing: () => {
          this.#apply(false, 'target', true);
        },
        dismiss: () => this.#request(false, 'collision'),
        scroll: this.#scroll,
        enter: this.#enterTip,
        leave: this.#leaveTip,
      },
      enter,
    );
  }

  #apply(next: boolean, cause: WarTooltipCause, force = false): boolean {
    if (this.#emitting || !this.isConnected || next === this.#visible)
      return false;
    if (
      next &&
      (!this.#anchorReference() ||
        (this.onlyWhenTruncated && !this.#truncated()) ||
        !this.#hasContent())
    ) {
      this.#writeOpen(false);
      return false;
    }
    const detail = { open: next, cause, target: this.#source ?? null };
    this.#emitting = true;
    let allowed = true;
    try {
      if (!force)
        allowed = this.emit(
          next ? 'before-show' : 'before-hide',
          { ...detail },
          { cancelable: true },
        );
    } finally {
      this.#emitting = false;
    }
    if (!allowed || !this.isConnected) {
      this.#writeOpen(this.#visible);
      return false;
    }
    this.#clearDelay();
    this.#visible = next;
    this.#writeOpen(next);
    this.#syncText();
    if (next) {
      if (cause === 'hover')
        this.#releaseGroup = warmGroup(
          this.ownerDocument,
          this.group,
          milliseconds(this.warmup, 700),
        );
      this.#startPositioning(true);
      if (this.interactive && cause !== 'hover')
        queueMicrotask(() => {
          if (!this.#visible) return;
          const slot = this.#panel()?.querySelector<HTMLSlotElement>(
            'slot[name="content"]',
          );
          const assigned = slot?.assignedElements({ flatten: true }) ?? [];
          const focusable =
            assigned
              .flatMap((element) => [
                ...(element.matches(
                  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
                )
                  ? [element]
                  : []),
                ...Array.from(
                  element.querySelectorAll<HTMLElement>(
                    'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
                  ),
                ),
              ])
              .find(
                (element): element is HTMLElement =>
                  element instanceof HTMLElement,
              ) ??
            this.#panel()?.querySelector<HTMLElement>(
              'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
            );
          (focusable ?? this.#panel())?.focus();
        });
    } else {
      this.#pinned = false;
      this.#releaseGroup?.();
      this.#releaseGroup = undefined;
      this.#position.stop(true, true);
    }
    const revision = ++this.#stateRevision;
    queueMicrotask(() => {
      if (
        revision === this.#stateRevision &&
        this.isConnected &&
        this.#visible === next
      )
        this.emit(next ? 'show' : 'hide', detail);
    });
    return true;
  }

  #hasContent(): boolean {
    return (
      !!this.#description?.textContent ||
      !!this.#panel()?.querySelector('[data-text]')?.textContent ||
      !!this.#panel()
        ?.querySelector<HTMLSlotElement>('slot')
        ?.assignedNodes({ flatten: true }).length ||
      Boolean(this.title || this.image || this.loading || this.#asyncError) ||
      Boolean(this.#panel()?.querySelector('[slot="actions"]'))
    );
  }

  #writeOpen(value: boolean): void {
    if (value === this.#open) return;
    const old = this.#open;
    this.#open = value;
    this.requestUpdate('open', old);
  }

  #request(next: boolean, cause: WarTooltipCause): boolean {
    if (this.#emitting) return false;
    if (!this.isConnected || !this.hasUpdated) {
      this.open = next;
      return true;
    }
    if (next === this.#visible) return false;
    if (this.controlled) {
      this.emit('open-request', {
        open: next,
        cause,
        target: this.#source ?? null,
      });
      return this.#visible === next;
    }
    return this.#apply(next, cause);
  }

  #triggers(mode: string): boolean {
    const selected = words(this.trigger, defaultTriggers);
    return mode === 'manual'
      ? selected.has(mode)
      : selected.has(mode) && !selected.has('manual');
  }

  #dismisses(mode: string): boolean {
    return words(this.dismissOn, defaultDismissal).has(mode);
  }

  #clearDelay(): void {
    clearTimeout(this.#timer);
    this.#timer = undefined;
  }

  #delay(next: boolean, duration: number, cause: WarTooltipCause): void {
    this.#clearDelay();
    if (duration)
      this.#timer = setTimeout(() => this.#request(next, cause), duration);
    else this.#request(next, cause);
  }

  #enterTrigger = (event: PointerEvent): void => {
    if (event.pointerType === 'touch' || !this.#triggers('hover')) return;
    this.#overTrigger = true;
    if (this.followCursor && !this.#focused) {
      this.#position.pointer(event, true);
      if (this.#visible) this.#startPositioning();
    }
    this.#delay(
      true,
      isWarm(this.ownerDocument, this.group)
        ? 0
        : milliseconds(this.openDelay, 400),
      'hover',
    );
  };

  #leaveTrigger = (event: PointerEvent): void => {
    if (event.pointerType === 'touch' || !this.#overTrigger) return;
    this.#overTrigger = false;
    this.#maybeClose('hover', milliseconds(this.closeDelay, 120));
  };

  #enterTip = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return;
    this.#overTip = true;
    this.#clearDelay();
  };

  #leaveTip = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return;
    this.#overTip = false;
    if (this.#triggers('hover'))
      this.#maybeClose('hover', milliseconds(this.closeDelay, 120));
  };

  #focusTrigger = (event: FocusEvent): void => {
    const focusTarget = event
      .composedPath()
      .find((target): target is Element => target instanceof Element);
    const visibleFocus = focusTarget?.matches(':focus-visible') ?? false;
    if (
      (!this.#triggers('focus') &&
        !(this.#triggers('longpress') && visibleFocus)) ||
      (this.focusVisibleOnly && !visibleFocus) ||
      Date.now() - this.#recentTouch < 750
    )
      return;
    this.#focused = true;
    if (this.#position.clearPointer() && this.#visible)
      this.#startPositioning();
    this.#clearDelay();
    this.#request(true, 'focus');
  };

  #blurTrigger = (event: FocusEvent): void => {
    if (
      !this.#focused ||
      (event.relatedTarget instanceof Node &&
        this.#listener &&
        isComposedAncestor(this.#listener, event.relatedTarget))
    )
      return;
    this.#focused = false;
    this.#maybeClose('focus', 0);
  };

  #maybeClose(cause: WarTooltipCause, delay: number): void {
    if (!this.#overTip && !this.#overTrigger && !this.#focused && !this.#pinned)
      this.#delay(false, delay, cause);
  }

  #click = (event: MouseEvent): void => {
    if (
      Date.now() <= this.#suppressClickUntil &&
      (event.detail > 0 ||
        ('pointerType' in event && event.pointerType === 'touch'))
    ) {
      this.#suppressClickUntil = -Infinity;
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const pointer = 'pointerType' in event ? event.pointerType : '';
    // WebKit may label the compatibility click as a mouse click after a touch pointerdown.
    const touch =
      pointer === 'touch' ||
      (event.detail > 0 && Date.now() - this.#recentTouch < 750);
    if (this.#dismisses('activation') && this.#visible) {
      this.#dismiss('activation');
      return;
    }
    if (
      !this.#triggers('click') &&
      (!touch ||
        this.touch !== 'tap' ||
        this.#triggers('longpress') ||
        this.#triggers('manual'))
    )
      return;
    const next = !(
      this.#visible &&
      (this.#pinned || (!this.#overTrigger && !this.#focused))
    );
    this.#pinned = next;
    this.#clearDelay();
    this.#request(next, touch ? 'touch' : 'click');
  };

  #pointerDown = (event: PointerEvent): void => {
    if (event.pointerType !== 'touch') {
      this.#recentTouch = -Infinity;
      return;
    }
    this.#recentTouch = Date.now();
    if (!this.#triggers('longpress') || (!event.isPrimary && this.#press))
      return;
    this.#endPress(false);
    const press: TouchPress = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      opened: false,
    };
    this.#press = press;
    this.#pressTimer = setTimeout(
      () => {
        if (this.#press !== press) return;
        if (this.#request(true, 'longpress') || this.#visible) {
          press.opened = true;
          this.#suppressClickUntil = Date.now() + 800;
          this.ownerDocument.defaultView?.navigator.vibrate?.(10);
        }
      },
      milliseconds(this.longPressDelay, 500),
    );
  };

  #pointerMove = (event: PointerEvent): void => {
    if (
      this.followCursor &&
      this.#overTrigger &&
      !this.#focused &&
      event.pointerType !== 'touch'
    )
      this.#position.pointer(event);
    if (
      this.#press?.id === event.pointerId &&
      Math.hypot(event.clientX - this.#press.x, event.clientY - this.#press.y) >
        10
    )
      this.#endPress(true);
  };

  #pointerUp = (event: PointerEvent): void => {
    if (this.#press?.id === event.pointerId) this.#endPress(true);
  };

  #pointerCancel = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') this.#recentTouch = -Infinity;
    if (this.#press?.id === event.pointerId) this.#endPress(true);
  };

  #contextMenu = (event: MouseEvent): void => {
    if (this.#press) event.preventDefault();
  };

  #endPress(close: boolean): void {
    clearTimeout(this.#pressTimer);
    if (this.#press?.opened) {
      this.#suppressClickUntil = Date.now() + 800;
      if (close) this.#request(false, 'longpress');
    }
    this.#press = undefined;
  }

  #outside = (event: PointerEvent): void => {
    if (!this.#dismisses('outside')) return;
    const path = event.composedPath();
    const panel = this.#position.panel ?? this.#panel();
    if (
      (!this.#listener || !path.includes(this.#listener)) &&
      (!panel || !path.includes(panel)) &&
      !path.includes(this)
    )
      this.#dismiss('outside');
  };

  #key = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && !event.repeat && this.#dismisses('escape'))
      this.#dismiss('escape');
  };

  #scroll = (event: Event): void => {
    if (!this.#dismisses('scroll')) return;
    const target = event.target;
    const source = this.#anchorReference();
    if (
      target &&
      (target === this.ownerDocument.defaultView ||
        target === this.ownerDocument ||
        (source instanceof HTMLElement && isComposedAncestor(target, source)) ||
        (!!source &&
          'contextElement' in source &&
          !!source.contextElement &&
          isComposedAncestor(target, source.contextElement)))
    )
      this.#dismiss('scroll');
  };

  #dismiss(cause: WarTooltipCause): void {
    this.#clearDelay();
    this.#endPress(false);
    this.#pinned = this.#focused = this.#overTrigger = this.#overTip = false;
    this.#request(false, cause);
    if (this.interactive && cause === 'escape') this.#source?.focus();
  }
}

defineWarElement('tooltip', WarTooltip);

declare global {
  interface HTMLElementTagNameMap {
    'war-tooltip': WarTooltip;
  }
}
