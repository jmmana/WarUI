import type { PropertyDeclarations } from 'lit';
import { parseDefaultTrue } from './tooltip-placement-reference.js';
import { DEFAULT_TRIGGERS, DEFAULT_DISMISSAL } from './tooltip-constants.js';
import { TooltipBehaviorPropertiesBase } from './tooltip-base-behavior-properties.js';

/** Declares the trigger, content, placement and title properties of the tooltip. */
export class TooltipContentPropertiesBase extends TooltipBehaviorPropertiesBase {
  static override properties: PropertyDeclarations = {
    trigger: { type: String },
    content: { type: String },
    open: { type: Boolean, reflect: true, noAccessor: true },
    openDelay: { type: Number, attribute: 'open-delay', noAccessor: true },
    closeDelay: { type: Number, attribute: 'close-delay', noAccessor: true },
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
    placement: { type: String, noAccessor: true },
    logical: { type: Boolean, converter: parseDefaultTrue },
    flip: { type: Boolean, converter: parseDefaultTrue },
    shift: { type: Boolean, converter: parseDefaultTrue },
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
    maxWidth: { attribute: 'max-width', noAccessor: true },
    avoid: {},
    stacking: { type: String },
    animation: { type: String },
    duration: { type: Number },
    easing: { type: String },
    autoUpdate: {
      type: Boolean,
      converter: parseDefaultTrue,
      attribute: 'auto-update',
    },
    touch: { type: String },
    title: { type: String },
  };

  /** Space- or comma-separated hover, focus, click, longpress, or manual modes. */
  declare trigger: string;

  /** Plain text override. Otherwise uses the named slot or the full truncated label. */
  declare content: string;

  /** Delay for pointer hover, in milliseconds. */
  /** Hover exit grace period, in milliseconds. */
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
  /** Elements or selector the tooltip should avoid covering. */
  declare avoid: string | readonly HTMLElement[];

  /** Control collisions with earlier tooltips. */
  declare stacking: 'allow' | 'avoid' | 'close-oldest';

  /** Optional entrance and exit motion. */
  declare animation: 'none' | 'fade' | 'scale' | 'slide';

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

  constructor() {
    super();
    this.trigger = DEFAULT_TRIGGERS;
    this.content = '';
    this.longPressDelay = 500;
    this.focusVisibleOnly = false;
    this.controlled = false;
    this.dismissOn = DEFAULT_DISMISSAL;
    this.wrapDisabled = false;
    this.onlyWhenTruncated = false;
    this.group = '';
    this.warmup = 700;
    this.target = null;
    this.anchor = null;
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
    this.avoid = '';
    this.stacking = 'allow';
    this.animation = 'none';
    this.duration = 140;
    this.easing = 'ease-out';
    this.autoUpdate = true;
    this.touch = 'tap';
    this.title = '';
  }
}
