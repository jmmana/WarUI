import { Messages } from '@warlockcode/warui-core';
import { html, nothing, type PropertyValues } from 'lit';
import { devWarn, WarUITestMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { onServer, releaseServerDialog } from '../../base/server-dialog.js';
import { enumOr } from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { lockScroll } from '../../controllers/overlay/scroll-lock.js';
import {
  nearestDetent,
  parseSnapPoints,
  resist,
  resolveDetents,
  settleDetent,
  velocityOf,
  type WarBottomSheetDetent,
  type WarBottomSheetSnapPoint,
} from './sheet-geometry.js';
import { bottomSheetStyles } from './sheet-styles.js';
import { en as bottomSheetEnglish } from '@warlockcode/warui-core/i18n/messages/bottomSheet';
import { registerMessages } from '../../base/messages.js';

registerMessages('bottomSheet', 'en', bottomSheetEnglish);

export type { WarBottomSheetDetent, WarBottomSheetSnapPoint };

export type WarBottomSheetState = 'closed' | 'opening' | 'open' | 'closing';
/**
 * Why the sheet opened or closed. Built-in values are `programmatic`, `initial`,
 * `trigger`, `escape`, `backdrop`, `button`, `drag`, `keyboard`, `history`,
 * `complete`; custom strings are preserved.
 */
export type WarBottomSheetReason = string;
export type WarBottomSheetBackdrop =
  '' | 'dim' | 'blur' | 'transparent' | 'none';
export type WarBottomSheetVariant =
  '' | 'default' | 'floating' | 'glass' | 'flush';
export type WarBottomSheetRadius = '' | 'none' | 'sm' | 'md' | 'lg' | 'xl';
export type WarBottomSheetPreset = '' | 'confirm' | 'menu' | 'details';

export interface WarBottomSheetOutcome {
  completed: boolean;
  cancelled: boolean;
  interrupted: boolean;
  reason: WarBottomSheetReason;
}
export interface WarBottomSheetResult {
  cancelled: boolean;
  value: unknown;
  sessionId: number;
  reason: WarBottomSheetReason;
}
export interface WarBottomSheetSnapResult {
  ok: boolean;
  reason?: 'unknown' | 'disabled' | 'closed';
}
export interface WarBottomSheetAction {
  id: string;
  label: string;
  primary?: boolean;
  disabled?: boolean;
  /** Id of a form (anywhere in the document) this action submits. */
  form?: string;
}
export interface WarBottomSheetProfile {
  /** Smallest host width in pixels that selects this profile. */
  minWidth: number;
  snapPoints: string | WarBottomSheetSnapPoint[];
  initial?: string;
}
export interface WarBottomSheetInputProfile {
  enabled?: boolean;
  /** Pixels of travel before a drag starts. */
  slop?: number;
}
export type WarBottomSheetInputProfiles = Partial<
  Record<'mouse' | 'touch' | 'pen', WarBottomSheetInputProfile>
>;

export interface WarBottomSheetLifecycleDetail {
  reason: WarBottomSheetReason;
  /** Before-events only: delay the action; resolving `false` or rejecting cancels it. */
  waitUntil?: (promise: Promise<unknown>) => void;
}
export interface WarBottomSheetOpenChangeDetail {
  open: boolean;
  reason: WarBottomSheetReason;
}
export interface WarBottomSheetSnapDetail {
  id: string;
  height: number;
}
export interface WarBottomSheetDragDetail {
  height: number;
  velocity: number;
  /** Detent the release leads to, `null` to dismiss. */
  target: string | null;
}
export interface WarBottomSheetGeometryDetail {
  detents: WarBottomSheetDetent[];
}
export interface WarBottomSheetBoundaryDetail {
  atStart: boolean;
  atEnd: boolean;
}
export interface WarBottomSheetActionDetail {
  id: string;
}
export interface WarBottomSheetPanelDetail {
  panel: string;
  depth: number;
}
export interface WarBottomSheetErrorDetail {
  message: string;
}

const BACKDROPS = ['dim', 'blur', 'transparent', 'none'] as const;
const VARIANTS = ['default', 'floating', 'glass', 'flush'] as const;
const RADII = ['', 'none', 'sm', 'md', 'lg', 'xl'] as const;
const PRESETS: Record<
  string,
  {
    snapPoints: string;
    actions: WarBottomSheetAction[];
    closeButton: boolean;
  }
> = {
  confirm: {
    snapPoints: 'content',
    actions: [
      { id: 'cancel', label: 'Cancel' },
      { id: 'confirm', label: 'Confirm', primary: true },
    ],
    closeButton: false,
  },
  menu: { snapPoints: 'content', actions: [], closeButton: false },
  details: { snapPoints: 'half:50%,full:92%', actions: [], closeButton: true },
};
const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';
const NO_DRAG = 'input,select,textarea,[contenteditable],[data-war-no-drag]';

/** Booleans that default to `true` and are switched off with `="false"`. */
const onByDefault = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

/** Open sheets per document, bottom to top. */
const stacks = new WeakMap<Document, WarBottomSheet[]>();
const savedScroll = new Map<string, number>();
const locks = new WeakMap<Document, { count: number; undo: () => void }>();
const catalog = new Messages();

/** Reference-counted page scroll lock that keeps the layout width and position. */
function lockPage(doc: Document): () => void {
  let lock = locks.get(doc);
  if (!lock) {
    const root = doc.documentElement;
    const view = doc.defaultView;
    const gap = view ? view.innerWidth - root.clientWidth : 0;
    const padding = root.style.paddingInlineEnd;
    const x = view?.scrollX ?? 0;
    const y = view?.scrollY ?? 0;
    const release = lockScroll(doc);
    if (gap > 0) root.style.paddingInlineEnd = `${gap}px`;
    lock = {
      count: 0,
      undo: () => {
        release();
        root.style.paddingInlineEnd = padding;
        if (view && (view.scrollX !== x || view.scrollY !== y))
          view.scrollTo?.(x, y);
      },
    };
    locks.set(doc, lock);
  }
  const held = lock;
  held.count += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--held.count > 0) return;
    held.undo();
    locks.delete(doc);
  };
}

function luminance(color: string): number | null {
  const parts = color.match(/[\d.]+/g);
  if (!color.startsWith('rgb') || !parts || parts.length < 3) return null;
  if (parts.length > 3 && Number(parts[3]) === 0) return null;
  const [r, g, b] = parts.slice(0, 3).map((part) => {
    const c = Number(part) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

interface Gesture {
  pointer: number;
  type: 'mouse' | 'touch' | 'pen';
  x: number;
  y: number;
  from: number;
  height: number;
  /** `pending` until the slop is crossed. */
  mode: 'pending' | 'vertical' | 'horizontal';
  origin: 'handle' | 'body';
  path: EventTarget[];
  samples: { time: number; height: number }[];
}

/**
 * Sheet anchored to the bottom edge, with detents, drag gestures and an
 * awaitable session.
 *
 * Light DOM conventions: a direct child `<template>` is mounted according to
 * `lazy-mount` / `unmount-on-close`; `data-war-panel="id"` marks a panel of the
 * local navigation; `data-war-drag` marks an extra drag zone; `data-war-no-drag`
 * opts out; `data-war-marker` names a scroll target.
 * @tag war-bottom-sheet
 * @slot - Body content.
 * @slot header - Custom title area.
 * @slot description - Rich description under the title.
 * @slot tools - Header actions next to the close button.
 * @slot handle - Custom grip.
 * @slot footer - Actions pinned under the body.
 * @slot peek - Summary shown instead of the body at the `peek-at` detent.
 * @slot aside - Second region of the `split` layout.
 * @slot surface - The whole surface when `headless`.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-before-open - Cancelable; fires before the sheet leaves `closed`.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-before-close - Cancelable; fires for every close reason.
 * @fires {CustomEvent<WarBottomSheetOpenChangeDetail>} war-open-change - The open state changed, or should change in controlled mode.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-opening - The enter transition started.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-after-open - The enter transition completed.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-closing - The exit transition started.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-after-close - The exit transition completed and focus was restored.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-dismiss-attempt - A dismissal was blocked.
 * @fires {CustomEvent<WarBottomSheetSnapDetail>} war-snap-change - A gesture or key proposes a detent.
 * @fires {CustomEvent<WarBottomSheetSnapDetail>} war-snap-settle - The sheet came to rest on a detent.
 * @fires {CustomEvent<WarBottomSheetDragDetail>} war-drag-start - A drag passed its slop.
 * @fires {CustomEvent<WarBottomSheetDragDetail>} war-drag-end - A drag was released.
 * @fires {CustomEvent<WarBottomSheetGeometryDetail>} war-geometry-change - Resolved detent heights changed.
 * @fires {CustomEvent<WarBottomSheetBoundaryDetail>} war-scroll-boundary - The body reached or left an end.
 * @fires {CustomEvent<WarBottomSheetActionDetail>} war-anchor-lost - The preserved scroll anchor was removed.
 * @fires {CustomEvent<WarBottomSheetActionDetail>} war-action - A footer action was activated.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-retry - The retry button of the error state was activated.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-expire - The session deadline passed.
 * @fires {CustomEvent<WarBottomSheetPanelDetail>} war-panel-change - The local panel changed.
 * @fires {CustomEvent<WarBottomSheetErrorDetail>} war-config-error - The configuration cannot be honoured.
 * @csspart backdrop - Scrim behind the panel.
 * @csspart panel - The surface.
 * @csspart handle - Grab zone.
 * @csspart handle-pill - Visible grip.
 * @csspart header - Title row.
 * @csspart close-button - Built-in close button.
 * @csspart body - Scrolling region.
 * @csspart footer - Action row.
 */
export class WarBottomSheet extends WarElement {
  static override styles = [WarElement.styles, bottomSheetStyles];

  static override properties = {
    open: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    controlled: { type: Boolean, reflect: true },
    modal: { converter: onByDefault, reflect: true },
    contained: { type: Boolean, reflect: true },
    dismissible: { converter: onByDefault },
    closeOnEscape: { converter: onByDefault, attribute: 'close-on-escape' },
    closeOnBackdrop: { converter: onByDefault, attribute: 'close-on-backdrop' },
    closeButton: { converter: onByDefault, attribute: 'close-button' },
    closeButtonPosition: { attribute: 'close-button-position' },
    historyDismiss: { type: Boolean, attribute: 'history-dismiss' },
    heading: {},
    description: {},
    label: {},
    snapPoints: { attribute: 'snap-points' },
    snapPoint: { attribute: 'snap-point', reflect: true },
    defaultSnapPoint: { attribute: 'default-snap-point' },
    controlledSnap: { type: Boolean, attribute: 'controlled-snap' },
    snapPointLabels: { attribute: false },
    profiles: { attribute: false },
    minHeight: { type: Number, attribute: 'min-height' },
    maxHeight: { type: Number, attribute: 'max-height' },
    topClearance: { type: Number, attribute: 'top-clearance' },
    bottomOffset: { type: Number, attribute: 'bottom-offset' },
    safeArea: { converter: onByDefault, attribute: 'safe-area' },
    desktopMaxWidth: { attribute: 'desktop-max-width' },
    minWidth: { attribute: 'min-width' },
    align: { reflect: true },
    swipeable: { converter: onByDefault },
    distanceThreshold: { type: Number, attribute: 'distance-threshold' },
    velocityThreshold: { type: Number, attribute: 'velocity-threshold' },
    velocityWindow: { type: Number, attribute: 'velocity-window' },
    maxSkip: { type: Number, attribute: 'max-skip' },
    resistance: { type: Number },
    resistanceCap: { type: Number, attribute: 'resistance-cap' },
    dismissThreshold: { type: Number, attribute: 'dismiss-threshold' },
    dragDismiss: { converter: onByDefault, attribute: 'drag-dismiss' },
    swipeDirection: { attribute: 'swipe-direction' },
    edgeReveal: { type: Boolean, attribute: 'edge-reveal' },
    edgeSize: { type: Number, attribute: 'edge-size' },
    inputProfiles: { attribute: false },
    variant: { reflect: true },
    radius: { reflect: true },
    theme: { reflect: true },
    backdrop: { reflect: true },
    flattenOnFullHeight: {
      type: Boolean,
      attribute: 'flatten-on-full-height',
    },
    showHandle: { converter: onByDefault, attribute: 'show-handle' },
    handlePosition: { attribute: 'handle-position' },
    stickyHeader: { converter: onByDefault, attribute: 'sticky-header' },
    stickyFooter: { converter: onByDefault, attribute: 'sticky-footer' },
    density: { reflect: true },
    printMode: { attribute: 'print-mode', reflect: true },
    scrollHandoff: { converter: onByDefault, attribute: 'scroll-handoff' },
    expandOnScroll: { type: Boolean, attribute: 'expand-on-scroll' },
    containScroll: { converter: onByDefault, attribute: 'contain-scroll' },
    adjustForKeyboard: {
      type: Boolean,
      attribute: 'adjust-for-keyboard',
    },
    keyboardInset: { type: Number, attribute: 'keyboard-inset' },
    scrollKey: { attribute: 'scroll-key' },
    preserveAnchor: { type: Boolean, attribute: 'preserve-anchor' },
    trapFocus: { converter: onByDefault, attribute: 'trap-focus' },
    initialFocus: { attribute: 'initial-focus' },
    returnFocusTo: { attribute: 'return-focus-to' },
    restoreFocus: { converter: onByDefault, attribute: 'restore-focus' },
    announceDetents: { converter: onByDefault, attribute: 'announce-detents' },
    isolateBidi: { converter: onByDefault, attribute: 'isolate-bidi' },
    locale: {},
    numberingSystem: { attribute: 'numbering-system' },
    i18nOverrides: { attribute: false },
    lockBodyScroll: { converter: onByDefault, attribute: 'lock-body-scroll' },
    lazyMount: { type: Boolean, attribute: 'lazy-mount' },
    unmountOnClose: { type: Boolean, attribute: 'unmount-on-close' },
    takeover: { type: Boolean, reflect: true },
    preset: { reflect: true },
    headless: { type: Boolean, reflect: true },
    split: { type: Boolean },
    splitRatio: { type: Number, attribute: 'split-ratio' },
    peekAt: { attribute: 'peek-at' },
    footerMode: { attribute: 'footer-mode' },
    panel: { reflect: true },
    actions: { attribute: false },
    pending: { type: Boolean, reflect: true },
    pendingCancelable: {
      converter: onByDefault,
      attribute: 'pending-cancelable',
    },
    error: {},
    dirty: { type: Boolean },
    beforeClose: { attribute: false },
    storageKey: { attribute: 'storage-key' },
    pushTarget: { attribute: 'push-target' },
    expiresAt: { type: Number, attribute: 'expires-at' },
    scaleParents: { type: Boolean, attribute: 'scale-parents' },
    displaceParent: { type: Number, attribute: 'displace-parent' },
    sessionData: { attribute: false },
  };

  declare open: boolean;
  declare defaultOpen: boolean;
  declare controlled: boolean;
  declare modal: boolean;
  declare contained: boolean;
  declare dismissible: boolean;
  declare closeOnEscape: boolean;
  declare closeOnBackdrop: boolean;
  declare closeButton: boolean;
  declare closeButtonPosition: 'end' | 'start';
  declare historyDismiss: boolean;
  declare heading: string;
  declare description: string;
  declare label: string;
  declare snapPoints: string | WarBottomSheetSnapPoint[];
  declare snapPoint: string;
  declare defaultSnapPoint: string;
  declare controlledSnap: boolean;
  declare snapPointLabels: string[];
  declare profiles: WarBottomSheetProfile[];
  declare minHeight: number;
  declare maxHeight: number;
  declare topClearance: number;
  declare bottomOffset: number;
  declare safeArea: boolean;
  declare desktopMaxWidth: string;
  declare minWidth: string;
  declare align: 'start' | 'center' | 'end';
  declare swipeable: boolean;
  declare distanceThreshold: number;
  declare velocityThreshold: number;
  declare velocityWindow: number;
  declare maxSkip: number;
  declare resistance: number;
  declare resistanceCap: number;
  declare dismissThreshold: number;
  declare dragDismiss: boolean;
  declare swipeDirection: 'down' | 'inline-end' | 'both';
  declare edgeReveal: boolean;
  declare edgeSize: number;
  declare inputProfiles: WarBottomSheetInputProfiles;
  declare variant: WarBottomSheetVariant;
  declare radius: WarBottomSheetRadius;
  declare theme: 'auto' | 'light' | 'dark';
  declare backdrop: WarBottomSheetBackdrop;
  declare flattenOnFullHeight: boolean;
  declare showHandle: boolean;
  declare handlePosition: 'inside' | 'outside';
  declare stickyHeader: boolean;
  declare stickyFooter: boolean;
  declare density: '' | 'compact' | 'comfortable';
  declare printMode: '' | 'hide' | 'inline';
  declare scrollHandoff: boolean;
  declare expandOnScroll: boolean;
  declare containScroll: boolean;
  declare adjustForKeyboard: boolean;
  declare keyboardInset: number;
  declare scrollKey: string;
  declare preserveAnchor: boolean;
  declare trapFocus: boolean;
  declare initialFocus: string;
  declare returnFocusTo: string;
  declare restoreFocus: boolean;
  declare announceDetents: boolean;
  declare isolateBidi: boolean;
  declare locale: string;
  declare numberingSystem: string;
  declare i18nOverrides: Record<string, string>;
  declare lockBodyScroll: boolean;
  declare lazyMount: boolean;
  declare unmountOnClose: boolean;
  declare takeover: boolean;
  declare preset: WarBottomSheetPreset;
  declare headless: boolean;
  declare split: boolean;
  declare splitRatio: number;
  declare peekAt: string;
  declare footerMode: 'pinned' | 'flow';
  declare panel: string;
  declare actions: WarBottomSheetAction[];
  declare pending: boolean;
  declare pendingCancelable: boolean;
  declare error: string;
  declare dirty: boolean;
  declare beforeClose:
    ((reason: WarBottomSheetReason) => boolean | Promise<boolean>) | null;
  declare storageKey: string;
  declare pushTarget: string;
  declare expiresAt: number;
  declare scaleParents: boolean;
  declare displaceParent: number;
  declare sessionData: unknown;

  private readonly i18n = new LocalizeController(this);
  private target = false;
  private phase: WarBottomSheetState = 'closed';
  private mounted = false;
  private token = 0;
  private settleCurrent:
    ((part: Partial<WarBottomSheetOutcome>) => void) | null = null;
  private current: Promise<WarBottomSheetOutcome> | null = null;
  private pendingRequest: {
    next: boolean;
    promise: Promise<WarBottomSheetOutcome>;
    abort: () => void;
  } | null = null;
  private asked: { next: boolean; reason: WarBottomSheetReason } | null = null;
  private resolved: WarBottomSheetDetent[] = [];
  private signature = '';
  private lastHeight = 0;
  private profile: WarBottomSheetProfile | null = null;
  private gesture: Gesture | null = null;
  private returnFocus: HTMLElement | null = null;
  private releaseLock: (() => void) | null = null;
  private sessionCleanups: (() => void)[] = [];
  private content: Node[] = [];
  private panelHistory: string[] = [];
  private session = 0;
  private resultWaiters: ((result: WarBottomSheetResult) => void)[] = [];
  private result: { cancelled: boolean; value: unknown } = {
    cancelled: true,
    value: undefined,
  };
  private expiry: ReturnType<typeof setTimeout> | undefined;
  private expired = false;
  private confirming: WarBottomSheetReason | null = null;
  private announcement = '';
  private boundary = '';
  private anchor: { element: Element; top: number } | null = null;
  private historyEntry = false;
  private pushed: { element: HTMLElement; padding: string } | null = null;

  constructor() {
    super();
    this.open = false;
    this.defaultOpen = false;
    this.controlled = false;
    this.modal = true;
    this.contained = false;
    this.dismissible = true;
    this.closeOnEscape = true;
    this.closeOnBackdrop = true;
    this.closeButton = true;
    this.closeButtonPosition = 'end';
    this.historyDismiss = false;
    this.heading = '';
    this.description = '';
    this.label = '';
    this.snapPoints = '';
    this.snapPoint = '';
    this.defaultSnapPoint = '';
    this.controlledSnap = false;
    this.snapPointLabels = [];
    this.profiles = [];
    this.minHeight = 0;
    this.maxHeight = 0;
    this.topClearance = 0;
    this.bottomOffset = 0;
    this.safeArea = true;
    this.desktopMaxWidth = '';
    this.minWidth = '';
    this.align = 'center';
    this.swipeable = true;
    this.distanceThreshold = 0.5;
    this.velocityThreshold = 0.5;
    this.velocityWindow = 100;
    this.maxSkip = 1;
    this.resistance = 0.35;
    this.resistanceCap = 48;
    this.dismissThreshold = 0.5;
    this.dragDismiss = true;
    this.swipeDirection = 'down';
    this.edgeReveal = false;
    this.edgeSize = 24;
    this.inputProfiles = {};
    this.variant = '';
    this.radius = '';
    this.theme = 'auto';
    this.backdrop = '';
    this.flattenOnFullHeight = false;
    this.showHandle = true;
    this.handlePosition = 'inside';
    this.stickyHeader = true;
    this.stickyFooter = true;
    this.density = '';
    this.printMode = '';
    this.scrollHandoff = true;
    this.expandOnScroll = false;
    this.containScroll = true;
    this.adjustForKeyboard = false;
    this.keyboardInset = 0;
    this.scrollKey = '';
    this.preserveAnchor = false;
    this.trapFocus = true;
    this.initialFocus = '';
    this.returnFocusTo = '';
    this.restoreFocus = true;
    this.announceDetents = true;
    this.isolateBidi = true;
    this.locale = '';
    this.numberingSystem = '';
    this.i18nOverrides = {};
    this.lockBodyScroll = true;
    this.lazyMount = false;
    this.unmountOnClose = false;
    this.takeover = false;
    this.preset = '';
    this.headless = false;
    this.split = false;
    this.splitRatio = 0.5;
    this.peekAt = '';
    this.footerMode = 'pinned';
    this.panel = '';
    this.actions = [];
    this.pending = false;
    this.pendingCancelable = true;
    this.error = '';
    this.dirty = false;
    this.beforeClose = null;
    this.storageKey = '';
    this.pushTarget = '';
    this.expiresAt = 0;
    this.scaleParents = false;
    this.displaceParent = 0;
    this.sessionData = undefined;
  }

  // ---------------------------------------------------------------- public API

  /** Lifecycle state; mirrored on `data-war-state`. */
  get state(): WarBottomSheetState {
    return this.phase;
  }

  /** Resolved detents in ascending height. */
  get detents(): WarBottomSheetDetent[] {
    return this.resolved.map((detent) => ({ ...detent }));
  }

  /** Height of the surface at rest, in pixels. */
  get height(): number {
    return this.lastHeight;
  }

  /** Increases with every opening. */
  get sessionId(): number {
    return this.session;
  }

  /** Number of open sheets below and including this one; 0 when closed. */
  get stackDepth(): number {
    return (stacks.get(this.ownerDocument)?.indexOf(this) ?? -1) + 1;
  }

  openSheet(
    reason: WarBottomSheetReason = 'programmatic',
  ): Promise<WarBottomSheetOutcome> {
    return this.request(true, reason, 'method');
  }

  closeSheet(
    reason: WarBottomSheetReason = 'programmatic',
  ): Promise<WarBottomSheetOutcome> {
    return this.request(false, reason, 'method');
  }

  toggleSheet(
    reason: WarBottomSheetReason = 'programmatic',
  ): Promise<WarBottomSheetOutcome> {
    const next = !(this.pendingRequest?.next ?? this.target);
    return this.request(next, reason, 'method');
  }

  /** Same as `openSheet`. */
  show(reason?: WarBottomSheetReason): Promise<WarBottomSheetOutcome> {
    return this.openSheet(reason);
  }

  /** Same as `closeSheet`. */
  hide(reason?: WarBottomSheetReason): Promise<WarBottomSheetOutcome> {
    return this.closeSheet(reason);
  }

  /** Opens a new session and resolves when it ends. */
  openForResult(data?: unknown): Promise<WarBottomSheetResult> {
    const result = new Promise<WarBottomSheetResult>((resolve) =>
      this.resultWaiters.push(resolve),
    );
    this.sessionData = data === undefined ? undefined : structuredClone(data);
    void this.openSheet();
    return result;
  }

  /** Ends the session with a value. A stale `sessionId` is ignored. */
  completeWith(value: unknown, sessionId = this.session): boolean {
    if (sessionId !== this.session || !this.target) return false;
    this.result = { cancelled: false, value };
    void this.request(false, 'complete', 'method');
    return true;
  }

  /** Independent copy of the session id and `sessionData`. */
  snapshot(): { sessionId: number; data: unknown } {
    return {
      sessionId: this.session,
      data:
        this.sessionData === undefined
          ? undefined
          : structuredClone(this.sessionData),
    };
  }

  /** Moves to a detent by id or ascending index. */
  snapTo(target: string | number): WarBottomSheetSnapResult {
    const detent =
      typeof target === 'number'
        ? this.resolved[target]
        : this.resolved.find((entry) => entry.id === target);
    if (!this.target) return { ok: false, reason: 'closed' };
    if (!detent) return { ok: false, reason: 'unknown' };
    if (detent.disabled) return { ok: false, reason: 'disabled' };
    this.settle(detent);
    return { ok: true };
  }

  /** Recomputes detents after the application changed something external. */
  refresh(): void {
    this.layout();
  }

  /** Scrolls the body to an offset or to `data-war-marker` / `id`. */
  scrollBodyTo(target: number | string): boolean {
    const body = this.body;
    if (!body) return false;
    if (typeof target === 'number') {
      const max = Math.max(0, body.scrollHeight - body.clientHeight);
      body.scrollTop = Math.min(max, Math.max(0, target));
    } else {
      const marker = this.querySelector<HTMLElement>(
        `[data-war-marker="${CSS.escape(target)}"],#${CSS.escape(target)}`,
      );
      if (!marker) return false;
      body.scrollTop +=
        marker.getBoundingClientRect().top - body.getBoundingClientRect().top;
    }
    this.onBodyScroll();
    return true;
  }

  /** Shows another `data-war-panel`; `back()` returns. */
  push(panel: string): boolean {
    if (!this.panelElement(panel) || panel === this.panel) return false;
    this.panelHistory.push(this.panel);
    this.setPanel(panel);
    return true;
  }

  back(): boolean {
    const previous = this.panelHistory.pop();
    if (previous === undefined) return false;
    this.setPanel(previous);
    return true;
  }

  /** Validates the fields of the current panel and moves to the next one. */
  next(): boolean {
    const panels = this.panels;
    const index = panels.findIndex(
      (element) => element.dataset.warPanel === this.panel,
    );
    const fields = panels[index]?.querySelectorAll<HTMLInputElement>(
      'input,select,textarea',
    );
    for (const field of fields ?? []) if (!field.reportValidity()) return false;
    const following = panels[index + 1]?.dataset.warPanel;
    return following ? this.push(following) : false;
  }

  /** Moves past a panel marked `data-war-skippable` without validating it. */
  skip(): boolean {
    const panels = this.panels;
    const index = panels.findIndex(
      (element) => element.dataset.warPanel === this.panel,
    );
    if (!panels[index]?.hasAttribute('data-war-skippable')) return false;
    const following = panels[index + 1]?.dataset.warPanel;
    return following ? this.push(following) : false;
  }

  /** Marks the sheet pending until `work` settles; failures become `error`. */
  async run<T>(work: () => Promise<T>): Promise<T | undefined> {
    if (this.pending) return undefined;
    this.pending = true;
    try {
      const value = await work();
      this.error = '';
      return value;
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
      return undefined;
    } finally {
      this.pending = false;
    }
  }

  /** Pushes the session deadline back. Returns false once expired. */
  extendSession(milliseconds: number): boolean {
    if (this.expired || !this.expiresAt) return false;
    this.expiresAt += milliseconds;
    return true;
  }

  /** Forgets the stored detent of `storage-key`. */
  resetPreference(): void {
    if (this.storageKey)
      this.storage()?.removeItem(`war-sheet:${this.storageKey}`);
  }

  // ----------------------------------------------------------------- lifecycle

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    if (view) {
      const observer = new view.MutationObserver(() => {
        this.syncTheme();
        this.requestUpdate();
      });
      for (let node = this.parentElement; node; node = node.parentElement)
        observer.observe(node, {
          attributeFilter: ['dir', 'lang', 'data-theme', 'class'],
        });
      this.disposables.add(() => observer.disconnect());
      const content = new view.MutationObserver((records) => {
        if (records.every((record) => record.target === this)) {
          if (records.every((record) => record.type === 'attributes')) return;
        }
        this.restoreAnchor();
        if (this.target) this.layout();
        this.onBodyScroll();
      });
      content.observe(this, {
        childList: true,
        subtree: true,
        characterData: true,
        attributeFilter: ['open', 'hidden'],
      });
      this.disposables.add(() => content.disconnect());
    }
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    this.listen(this.ownerDocument, 'click', this.onTriggerClick);
    this.listen(this, 'submit', this.onSubmit, true);
    this.listen(this, 'focusin', this.onFocusIn);
    this.syncTheme();
    if (this.mounted) {
      this.requestUpdate();
      if (this.target) void this.updateComplete.then(() => this.engage());
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    // Settle everything quietly: no events fire after removal.
    this.token += 1;
    this.gesture = null;
    this.pendingRequest?.abort();
    this.pendingRequest = null;
    this.settleCurrent?.({ interrupted: true });
    this.disengage();
    const dialog = this.renderRoot.querySelector<HTMLDialogElement>('dialog');
    if (dialog?.open) dialog.close();
    this.phase = this.target ? 'open' : 'closed';
  }

  private listen(
    target: EventTarget,
    type: string,
    listener: (event: never) => void,
    capture = false,
    bag: Set<() => void> | null = null,
  ): void {
    const handler = listener as EventListener;
    target.addEventListener(type, handler, capture);
    (bag ?? this.disposables).add(() =>
      target.removeEventListener(type, handler, capture),
    );
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('minHeight') || changed.has('maxHeight'))
      if (this.maxHeight && this.minHeight > this.maxHeight)
        this.fail('min-height is larger than max-height.');
    if (changed.has('theme')) this.syncTheme();
  }

  protected override firstUpdated(): void {
    this.mounted = true;
    if (!this.lazyMount && !this.unmountOnClose) this.mountContent();
    this.syncPanels();
    if (this.defaultOpen || this.open)
      void this.request(true, 'initial', 'prop');
  }

  protected override updated(changed: PropertyValues): void {
    if (
      changed.has('open') &&
      changed.get('open') !== undefined &&
      this.open !== this.target
    ) {
      // An answer to our own request already ran the before event.
      if (this.asked?.next === this.open)
        void this.commit(this.asked.next, this.asked.reason, 'prop');
      else void this.request(this.open, 'programmatic', 'prop');
    }
    if (changed.has('expiresAt')) this.arm();
    if (changed.has('panel')) this.syncPanels();
    const geometry = [
      'snapPoints',
      'profiles',
      'minHeight',
      'maxHeight',
      'topClearance',
      'bottomOffset',
      'keyboardInset',
      'takeover',
      'preset',
      'footerMode',
      'actions',
      'error',
      'pending',
      'description',
      'heading',
      'showHandle',
      'density',
    ];
    if (this.target && geometry.some((name) => changed.has(name)))
      this.layout();
    if (
      this.target &&
      changed.has('snapPoint') &&
      changed.get('snapPoint') !== undefined
    ) {
      const detent = this.resolved.find((entry) => entry.id === this.snapPoint);
      if (detent && !detent.disabled && detent.height !== this.lastHeight)
        this.settle(detent);
    }
    if (changed.has('locale') && this.locale) {
      this.lang = this.locale;
      this.dir = /^(ar|he|fa|ur)\b/.test(this.locale) ? 'rtl' : 'ltr';
    }
    this.syncDialog();
    this.syncStyles();
    this.syncHooks();
  }

  /** Custom properties are written through CSSOM, which a strict CSP allows. */
  private syncStyles(): void {
    const set = (element: HTMLElement | null, name: string, value: string) => {
      if (!element) return;
      if (value) element.style.setProperty(name, value);
      else element.style.removeProperty(name);
    };
    const panel = this.surface;
    set(panel, '--war-sheet-max-width', this.desktopMaxWidth);
    set(panel, '--war-sheet-min-width', this.minWidth);
    set(panel, '--war-sheet-split', this.split ? `${this.splitRatio}fr` : '');
    const stack = stacks.get(this.ownerDocument) ?? [];
    const child = stack.includes(this)
      ? stack[stack.indexOf(this) + 1]
      : undefined;
    set(
      panel,
      '--war-sheet-displace',
      child?.displaceParent ? `${Math.min(child.displaceParent, 64)}px` : '',
    );
    const body = this.body;
    set(body, 'overflow-anchor', this.preserveAnchor ? 'none' : '');
    set(
      this.renderRoot.querySelector<HTMLElement>('.edge'),
      'height',
      `${this.edgeSize}px`,
    );
  }

  // ------------------------------------------------------------------ requests

  private request(
    next: boolean,
    reason: WarBottomSheetReason,
    source: 'method' | 'user' | 'prop',
  ): Promise<WarBottomSheetOutcome> {
    const outcome = (part: Partial<WarBottomSheetOutcome> = {}) => ({
      completed: false,
      cancelled: false,
      interrupted: false,
      reason,
      ...part,
    });
    if (this.pendingRequest?.next === next) return this.pendingRequest.promise;
    if (this.pendingRequest) {
      this.pendingRequest.abort();
      this.pendingRequest = null;
    }
    if (next === this.target) return this.current ?? Promise.resolve(outcome());
    const cancel = (): WarBottomSheetOutcome => {
      if (source === 'prop') this.open = this.target;
      if (!next) this.result = { cancelled: true, value: undefined };
      if (this.target) this.rest(true);
      return outcome({ cancelled: true });
    };
    if (!next && source === 'user' && this.pending && !this.pendingCancelable) {
      this.emit<WarBottomSheetLifecycleDetail>('dismiss-attempt', { reason });
      return Promise.resolve(cancel());
    }
    const waits: Promise<unknown>[] = [];
    const allowed = this.emit<WarBottomSheetLifecycleDetail>(
      next ? 'before-open' : 'before-close',
      { reason, waitUntil: (promise) => void waits.push(promise) },
      { cancelable: true },
    );
    if (!allowed) return Promise.resolve(cancel());
    if (!next && reason !== 'complete') {
      if (this.beforeClose) {
        const answer = this.beforeClose(reason);
        if (answer === false) return Promise.resolve(cancel());
        if (answer !== true) waits.push(Promise.resolve(answer));
      } else if (this.dirty && source === 'user') {
        this.confirming = reason;
        this.requestUpdate();
        return Promise.resolve(cancel());
      }
    }
    if (waits.length === 0) return this.commit(next, reason, source);
    let abort = (): void => {};
    const aborted = new Promise<'aborted'>((resolve) => {
      abort = () => resolve('aborted');
    });
    const settled = Promise.all(waits).then(
      (values) => !values.includes(false),
      () => false,
    );
    this.setAttribute('data-pending', '');
    const promise = Promise.race([settled, aborted]).then((value) => {
      if (value === 'aborted') return outcome({ interrupted: true });
      this.pendingRequest = null;
      this.removeAttribute('data-pending');
      return value ? this.commit(next, reason, source) : cancel();
    });
    this.pendingRequest = { next, promise, abort };
    return promise;
  }

  private commit(
    next: boolean,
    reason: WarBottomSheetReason,
    source: 'method' | 'user' | 'prop',
  ): Promise<WarBottomSheetOutcome> {
    const outcome = (part: Partial<WarBottomSheetOutcome> = {}) => ({
      completed: false,
      cancelled: false,
      interrupted: false,
      reason,
      ...part,
    });
    if (source !== 'prop') {
      this.emit<WarBottomSheetOpenChangeDetail>('open-change', {
        open: next,
        reason,
      });
      // Controlled: only the owner's `open` value moves the sheet.
      if (this.controlled && this.open !== next) {
        this.asked = { next, reason };
        if (this.target) this.rest(true);
        return new Promise((resolve) =>
          setTimeout(() =>
            resolve(
              this.target === next
                ? (this.current ?? outcome({ completed: true }))
                : outcome(),
            ),
          ),
        );
      }
    }
    this.asked = null;
    this.settleCurrent?.({ interrupted: true });
    const wasClosed = this.phase === 'closed';
    this.target = next;
    this.open = next;
    if (next) {
      if (wasClosed) {
        this.returnFocus = this.ownerDocument
          .activeElement as HTMLElement | null;
        this.session += 1;
        this.result = { cancelled: true, value: undefined };
        this.expired = false;
        this.confirming = null;
        this.panelHistory = [];
        this.signature = '';
        this.snapPoint = this.initialSnap();
      }
    }
    const token = ++this.token;
    const promise = new Promise<WarBottomSheetOutcome>((resolve) => {
      this.settleCurrent = (part) => {
        this.settleCurrent = null;
        this.current = null;
        resolve(outcome(part));
      };
    });
    this.current = promise;
    void this.transition(next, reason, token, wasClosed);
    return promise;
  }

  private async transition(
    next: boolean,
    reason: WarBottomSheetReason,
    token: number,
    wasClosed: boolean,
  ): Promise<void> {
    const instant =
      reason === 'initial' ||
      WarUITestMode.instantTransitions ||
      this.reducedMotion;
    this.toggleAttribute('data-instant', instant);
    this.setPhase(next ? 'opening' : 'closing');
    this.emit<WarBottomSheetLifecycleDetail>(next ? 'opening' : 'closing', {
      reason,
    });
    if (next) {
      this.mountContent();
      if (wasClosed) {
        this.engage();
        this.arm();
      }
    }
    await this.updateComplete;
    if (token !== this.token) return;
    this.syncDialog();
    const root = this.renderRoot.querySelector<HTMLElement>('.root');
    const panel = this.surface;
    if (next) this.layout();
    // Force a style flush so the transition starts from the current position.
    void panel?.offsetWidth;
    root?.toggleAttribute('data-visible', next);
    if (next && wasClosed) this.focusInitial();
    const duration =
      instant || !panel
        ? 0
        : parseFloat(getComputedStyle(panel).transitionDuration) * 1000 || 0;
    if (duration > 0)
      await new Promise((resolve) => setTimeout(resolve, duration));
    else await Promise.resolve();
    if (token !== this.token) return;
    this.setPhase(next ? 'open' : 'closed');
    await this.updateComplete;
    if (token !== this.token) return;
    this.syncDialog();
    if (next) {
      this.restoreScroll();
      this.onBodyScroll();
      this.diagnose();
    } else {
      this.disengage();
      this.restoreTriggerFocus();
      if (this.unmountOnClose) this.destroyContent();
      const done: WarBottomSheetResult = {
        ...this.result,
        sessionId: this.session,
        reason,
      };
      for (const resolve of this.resultWaiters.splice(0)) resolve(done);
    }
    this.emit<WarBottomSheetLifecycleDetail>(
      next ? 'after-open' : 'after-close',
      { reason },
    );
    this.settleCurrent?.({ completed: true });
  }

  private setPhase(phase: WarBottomSheetState): void {
    this.phase = phase;
    this.syncHooks();
    this.requestUpdate();
  }

  private syncHooks(): void {
    this.dataset.warOpen = String(this.target);
    this.dataset.warState = this.phase;
    this.dataset.warDetent = this.target ? this.snapPoint : '';
    this.dataset.warModal = String(this.modal);
  }

  /** Everything that lasts for as long as the sheet is open. */
  private engage(): void {
    const doc = this.ownerDocument;
    const view = doc.defaultView;
    const bag = new Set<() => void>();
    const stack = stacks.get(doc) ?? [];
    stacks.set(doc, stack);
    if (!stack.includes(this)) stack.push(this);
    bag.add(() => {
      const index = stack.indexOf(this);
      if (index >= 0) stack.splice(index, 1);
      for (const sheet of stack) sheet.requestUpdate();
    });
    for (const sheet of stack) sheet.requestUpdate();
    if (this.modal && this.lockBodyScroll && !this.contained)
      this.releaseLock = lockPage(doc);
    if (view) {
      this.listen(view, 'resize', () => this.layout(), false, bag);
      if (view.visualViewport)
        this.listen(
          view.visualViewport,
          'resize',
          () => this.layout(),
          false,
          bag,
        );
      const root = this.parentElement;
      if (this.contained && root && view.ResizeObserver) {
        const observer = new view.ResizeObserver(() => this.layout());
        observer.observe(root);
        bag.add(() => observer.disconnect());
      }
      this.listen(view, 'popstate', this.onPopState, false, bag);
      if (this.historyDismiss) this.pushEntry();
    }
    this.sessionCleanups = [...bag];
  }

  private disengage(): void {
    for (const cleanup of this.sessionCleanups.splice(0)) cleanup();
    this.releaseLock?.();
    this.releaseLock = null;
    clearTimeout(this.expiry);
    this.release();
    if (this.historyEntry) {
      this.historyEntry = false;
      const state = this.ownerDocument.defaultView?.history.state as {
        warSheet?: number;
      } | null;
      if (state?.warSheet === this.session)
        this.ownerDocument.defaultView?.history.back();
    }
  }

  private pushEntry(): void {
    const history = this.ownerDocument.defaultView?.history;
    if (!history) return;
    history.pushState(
      { ...(history.state as object | null), warSheet: this.session },
      '',
    );
    this.historyEntry = true;
  }

  private readonly onPopState = (): void => {
    const view = this.ownerDocument.defaultView;
    if (!this.historyEntry || !view || !this.target) return;
    const state = view.history.state as { warSheet?: number } | null;
    if (state?.warSheet === this.session) return;
    this.historyEntry = false;
    void this.request(false, 'history', 'user').then((outcome) => {
      if (this.target && !outcome.completed && !this.historyEntry)
        this.pushEntry();
    });
  };

  private arm(): void {
    clearTimeout(this.expiry);
    if (!this.expiresAt || !this.target || this.expired) return;
    this.expiry = setTimeout(
      () => {
        this.expired = true;
        this.requestUpdate();
        this.emit<WarBottomSheetLifecycleDetail>('expire', {
          reason: 'expired',
        });
      },
      Math.max(0, this.expiresAt - Date.now()),
    );
  }

  private mountContent(): void {
    const template =
      this.querySelector<HTMLTemplateElement>(':scope > template');
    if (!template || this.content.length > 0) return;
    const fragment = this.ownerDocument.importNode(template.content, true);
    this.content = [...fragment.childNodes];
    this.append(fragment);
    this.syncPanels();
  }

  private destroyContent(): void {
    for (const node of this.content.splice(0))
      node.parentNode?.removeChild(node);
  }

  // ------------------------------------------------------------------ geometry

  private get surface(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('.panel');
  }

  private get body(): HTMLElement | null {
    if (this.headless)
      return this.querySelector<HTMLElement>('[data-war-body]');
    return this.renderRoot.querySelector<HTMLElement>('.body');
  }

  private get hostSize(): { width: number; height: number } {
    const view = this.ownerDocument.defaultView;
    const parent = this.contained ? this.parentElement : null;
    return {
      width: parent?.clientWidth || view?.innerWidth || 0,
      height: parent?.clientHeight || view?.innerHeight || 0,
    };
  }

  private get keyboard(): number {
    if (this.keyboardInset) return this.keyboardInset;
    const view = this.ownerDocument.defaultView;
    const viewport = view?.visualViewport;
    if (!this.adjustForKeyboard || !view || !viewport) return 0;
    return Math.max(
      0,
      Math.round(view.innerHeight - viewport.height - viewport.offsetTop),
    );
  }

  private get points(): WarBottomSheetSnapPoint[] {
    if (this.takeover) return [{ id: 'takeover', size: '100%' }];
    return parseSnapPoints(
      this.profile?.snapPoints ??
        (this.snapPoints || PRESETS[this.preset]?.snapPoints || 'content'),
    );
  }

  private selectProfile(): void {
    const { width } = this.hostSize;
    this.profile =
      [...this.profiles]
        .sort((a, b) => b.minWidth - a.minWidth)
        .find((entry) => width >= entry.minWidth) ?? null;
  }

  private contentHeight(): number {
    const panel = this.surface;
    if (!panel) return 0;
    let total = 0;
    for (const child of panel.children) {
      const element = child as HTMLElement;
      if (element.matches('.handle.outside,.live')) continue;
      if (element === this.body) {
        const style = getComputedStyle(element);
        const slot = element.querySelector('slot:not([name])');
        let inner = 0;
        const assigned =
          (slot as HTMLSlotElement | null)?.assignedElements() ?? [];
        for (const node of [...assigned, ...element.children])
          if (node.tagName !== 'SLOT' && node !== slot)
            inner += (node as HTMLElement).offsetHeight;
        total +=
          inner +
          parseFloat(style.paddingTop || '0') +
          parseFloat(style.paddingBottom || '0') +
          // Child margins are not part of offsetHeight.
          assigned.length * 8;
      } else total += element.offsetHeight;
    }
    return Math.ceil(total) + 2;
  }

  private initialSnap(): string {
    this.selectProfile();
    const points = this.points.filter((point) => !point.disabled);
    const stored = this.storedSnap();
    const wanted = [
      stored,
      this.defaultSnapPoint,
      this.profile?.initial,
      this.controlledSnap ? this.snapPoint : '',
    ];
    return (
      wanted.find((id) => id && points.some((point) => point.id === id)) ??
      points[0]?.id ??
      'content'
    );
  }

  private layout(): void {
    const panel = this.surface;
    if (!panel || !this.target) return;
    this.selectProfile();
    const bottom = this.bottomOffset + this.keyboard;
    const available = Math.max(
      0,
      this.hostSize.height - this.topClearance - bottom,
    );
    const next = resolveDetents(this.points, {
      available,
      content: this.contentHeight() || available * 0.5,
      min: this.minHeight,
      max: this.maxHeight || available,
    });
    const previous = this.resolved.find(
      (detent) => detent.id === this.snapPoint,
    );
    this.resolved = next;
    let active = next.find(
      (detent) => detent.id === this.snapPoint && !detent.disabled,
    );
    active ??= nearestDetent(
      next,
      previous?.height ?? this.lastHeight ?? next[0]!.height,
    );
    if (!active) return;
    panel.style.setProperty('--war-sheet-bottom', `${bottom}px`);
    const signature = JSON.stringify([next, bottom]);
    const changed = signature !== this.signature;
    const first = this.signature === '';
    this.signature = signature;
    if (!this.gesture || this.gesture.mode === 'pending') {
      const moved = active.id !== this.snapPoint;
      this.snapPoint = active.id;
      this.paint(active.height);
      if (first || moved) this.settled(active);
    }
    if (changed) {
      this.emit<WarBottomSheetGeometryDetail>('geometry-change', {
        detents: this.detents,
      });
      this.requestUpdate();
    }
  }

  private paint(height: number): void {
    this.lastHeight = height;
    const panel = this.surface;
    if (!panel) return;
    panel.style.setProperty('height', `${height}px`);
    panel.style.removeProperty('--war-sheet-offset');
    panel.classList.toggle(
      'flat',
      this.flattenOnFullHeight && height >= this.hostSize.height - 1,
    );
    this.reserve(height);
  }

  /** Back to the committed detent after a gesture or a rejected request. */
  private rest(restore: boolean): void {
    const root = this.renderRoot.querySelector<HTMLElement>('.root');
    root?.removeAttribute('data-dragging');
    root?.removeAttribute('data-swipe-x');
    this.surface?.style.removeProperty('--war-sheet-x');
    this.renderRoot
      .querySelector<HTMLElement>('.scrim')
      ?.style.removeProperty('--war-sheet-scrim-progress');
    const active = this.resolved.find((detent) => detent.id === this.snapPoint);
    if (restore && active) this.paint(active.height);
  }

  private settle(detent: WarBottomSheetDetent): void {
    const moved = detent.id !== this.snapPoint;
    this.snapPoint = detent.id;
    this.paint(detent.height);
    this.syncHooks();
    if (moved) this.settled(detent);
    this.requestUpdate();
  }

  private settled(detent: WarBottomSheetDetent): void {
    this.emit<WarBottomSheetSnapDetail>('snap-settle', {
      id: detent.id,
      height: detent.height,
    });
    this.announcement = this.announceDetents ? this.valueText(detent) : '';
    if (this.storageKey)
      this.storage()?.setItem(
        `war-sheet:${this.storageKey}`,
        JSON.stringify({ v: 1, snapPoint: detent.id }),
      );
    this.syncHooks();
    this.requestUpdate();
  }

  private storage(): Storage | undefined {
    try {
      return this.ownerDocument.defaultView?.localStorage;
    } catch {
      return undefined;
    }
  }

  private storedSnap(): string {
    if (!this.storageKey) return '';
    try {
      const saved = JSON.parse(
        this.storage()?.getItem(`war-sheet:${this.storageKey}`) ?? 'null',
      ) as { v?: number; snapPoint?: string } | null;
      return saved?.v === 1 ? String(saved.snapPoint) : '';
    } catch {
      return '';
    }
  }

  private reserve(height: number): void {
    if (!this.pushTarget) return;
    if (!this.pushed) {
      const element = this.ownerDocument.querySelector<HTMLElement>(
        this.pushTarget,
      );
      if (!element) return;
      const padding = element.style.paddingBlockEnd;
      this.pushed = { element, padding };
      this.sessionCleanups.push(() => {
        element.style.paddingBlockEnd = padding;
        this.pushed = null;
      });
    }
    this.pushed.element.style.paddingBlockEnd = `${height}px`;
  }

  private proposeSnap(detent: WarBottomSheetDetent): void {
    this.emit<WarBottomSheetSnapDetail>('snap-change', {
      id: detent.id,
      height: detent.height,
    });
    // Controlled snap: the owner answers by setting `snapPoint`.
    if (this.controlledSnap) this.rest(true);
    else this.settle(detent);
  }

  // ------------------------------------------------------------------ gestures

  private profileFor(
    type: Gesture['type'],
  ): Required<WarBottomSheetInputProfile> {
    return {
      enabled: true,
      slop: type === 'mouse' ? 3 : 8,
      ...this.inputProfiles[type],
    };
  }

  private startGesture(
    pointer: number,
    type: Gesture['type'],
    x: number,
    y: number,
    path: EventTarget[],
  ): boolean {
    if (this.gesture || !this.swipeable || !this.target || this.takeover)
      return false;
    if (!this.profileFor(type).enabled) return false;
    const elements = path.filter(
      (node): node is HTMLElement => node instanceof HTMLElement,
    );
    const zone = elements.some(
      (node) =>
        node.matches('.handle,header') || node.hasAttribute('data-war-drag'),
    );
    if (!zone && elements.some((node) => node.matches(NO_DRAG))) return false;
    const body = this.body;
    if (!zone && (!body || !elements.includes(body))) return false;
    if (!zone && !this.scrollHandoff && !this.expandOnScroll) return false;
    this.gesture = {
      pointer,
      type,
      x,
      y,
      from: this.lastHeight,
      height: this.lastHeight,
      mode: 'pending',
      origin: zone ? 'handle' : 'body',
      path: elements,
      samples: [],
    };
    return true;
  }

  /** Does something between the target and the body still scroll that way? */
  private canScroll(gesture: Gesture, down: boolean): boolean {
    const body = this.body;
    for (const node of gesture.path) {
      const element = node as HTMLElement;
      const room = element.scrollHeight - element.clientHeight;
      if (room > 0) {
        const style = getComputedStyle(element);
        if (/auto|scroll/.test(style.overflowY) || element === body) {
          // Pulling down scrolls toward the start.
          if (down ? element.scrollTop > 0 : element.scrollTop < room - 1)
            return true;
        }
      }
      if (element === body) break;
    }
    return false;
  }

  private moveGesture(x: number, y: number, time: number): boolean {
    const gesture = this.gesture;
    if (!gesture) return false;
    const dx = x - gesture.x;
    const dy = y - gesture.y;
    if (gesture.mode === 'pending') {
      if (Math.hypot(dx, dy) < this.profileFor(gesture.type).slop) return false;
      const horizontal = Math.abs(dx) > Math.abs(dy);
      if (horizontal) {
        const forward = this.direction === 'rtl' ? -dx : dx;
        if (this.swipeDirection === 'down' || forward < 0) {
          this.gesture = null;
          return false;
        }
        gesture.mode = 'horizontal';
      } else {
        if (this.swipeDirection === 'inline-end') {
          this.gesture = null;
          return false;
        }
        if (gesture.origin === 'body' && !this.claimsBody(gesture, dy)) {
          this.gesture = null;
          return false;
        }
        gesture.mode = 'vertical';
      }
      const root = this.renderRoot.querySelector<HTMLElement>('.root');
      root?.setAttribute('data-dragging', '');
      if (gesture.mode === 'horizontal') root?.setAttribute('data-swipe-x', '');
      else {
        // One height write; every later frame only moves the transform.
        const top = this.maxEligible();
        this.surface?.style.setProperty('height', `${top}px`);
        this.surface?.style.setProperty(
          '--war-sheet-offset',
          `${top - gesture.from}px`,
        );
      }
      this.emit<WarBottomSheetDragDetail>('drag-start', {
        height: gesture.from,
        velocity: 0,
        target: this.snapPoint,
      });
    }
    if (gesture.mode === 'horizontal') {
      const sign = this.direction === 'rtl' ? -1 : 1;
      const forward = Math.max(0, dx * sign);
      gesture.height = forward;
      this.surface?.style.setProperty('--war-sheet-x', `${forward * sign}px`);
    } else {
      const eligible = this.resolved.filter((detent) => !detent.disabled);
      const low = this.canDragDismiss ? 0 : (eligible[0]?.height ?? 0);
      const top = this.maxEligible();
      const raw = gesture.from - dy;
      gesture.height = this.reducedMotion
        ? Math.min(top, Math.max(low, raw))
        : resist(raw, low, top, this.resistance, this.resistanceCap);
      this.surface?.style.setProperty(
        '--war-sheet-offset',
        `${top - gesture.height}px`,
      );
      const lowest = eligible[0]?.height ?? 0;
      if (lowest)
        this.renderRoot
          .querySelector<HTMLElement>('.scrim')
          ?.style.setProperty(
            '--war-sheet-scrim-progress',
            String(Math.min(1, gesture.height / lowest)),
          );
    }
    gesture.samples.push({ time, height: gesture.height });
    if (gesture.samples.length > 32) gesture.samples.shift();
    return true;
  }

  private claimsBody(gesture: Gesture, dy: number): boolean {
    const down = dy > 0;
    if (this.canScroll(gesture, down)) return false;
    if (down) return this.scrollHandoff;
    return this.expandOnScroll && this.lastHeight < this.maxEligible();
  }

  private maxEligible(): number {
    return Math.max(
      ...this.resolved
        .filter((detent) => !detent.disabled)
        .map((detent) => detent.height),
      this.lastHeight,
    );
  }

  private get canDragDismiss(): boolean {
    return this.dismissible && this.dragDismiss;
  }

  private endGesture(time: number, cancelled: boolean): void {
    const gesture = this.gesture;
    this.gesture = null;
    if (!gesture || gesture.mode === 'pending') return;
    if (cancelled) {
      this.rest(true);
      return;
    }
    const velocity = velocityOf(gesture.samples, time, this.velocityWindow);
    if (gesture.mode === 'horizontal') {
      const width = this.surface?.offsetWidth || this.hostSize.width;
      const away =
        gesture.height > width * this.dismissThreshold ||
        velocity >= this.velocityThreshold;
      this.emit<WarBottomSheetDragDetail>('drag-end', {
        height: this.lastHeight,
        velocity,
        target: away ? null : this.snapPoint,
      });
      if (away && this.dismissible) void this.request(false, 'drag', 'user');
      else this.rest(true);
      return;
    }
    const target = settleDetent({
      detents: this.resolved,
      start: this.snapPoint,
      height: gesture.height,
      velocity,
      velocityThreshold: this.velocityThreshold,
      distanceThreshold: this.distanceThreshold,
      maxSkip: this.maxSkip,
      dismissThreshold: this.dismissThreshold,
      dismissible: this.canDragDismiss,
    });
    this.emit<WarBottomSheetDragDetail>('drag-end', {
      height: gesture.height,
      velocity,
      target,
    });
    const root = this.renderRoot.querySelector<HTMLElement>('.root');
    root?.removeAttribute('data-dragging');
    void this.surface?.offsetWidth;
    if (target === null) {
      void this.request(false, 'drag', 'user');
      return;
    }
    const detent = this.resolved.find((entry) => entry.id === target);
    this.rest(true);
    if (detent && detent.id !== this.snapPoint) this.proposeSnap(detent);
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    const type = (event.pointerType || 'mouse') as Gesture['type'];
    const path = event.composedPath();
    const inBody = this.body ? path.includes(this.body) : false;
    // Touch on the scrolling body is handled by the touch events below.
    if (type === 'touch' && inBody) return;
    this.startGesture(
      event.pointerId,
      type,
      event.clientX,
      event.clientY,
      path,
    );
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (this.gesture?.pointer !== event.pointerId) return;
    const was = this.gesture.mode;
    if (this.moveGesture(event.clientX, event.clientY, event.timeStamp)) {
      if (was === 'pending') this.surface?.setPointerCapture?.(event.pointerId);
      event.preventDefault();
    }
  };

  private readonly onPointerEnd = (event: PointerEvent): void => {
    if (this.gesture?.pointer !== event.pointerId) return;
    this.endGesture(
      event.timeStamp,
      event.type === 'pointercancel' ||
        (event.type === 'lostpointercapture' && event.buttons !== 0),
    );
  };

  private readonly onTouchStart = (event: TouchEvent): void => {
    const touch = event.changedTouches[0];
    const path = event.composedPath();
    if (!touch || !this.body || !path.includes(this.body)) return;
    this.startGesture(
      -1 - touch.identifier,
      'touch',
      touch.clientX,
      touch.clientY,
      path,
    );
  };

  private readonly onTouchMove = (event: TouchEvent): void => {
    for (const touch of event.changedTouches)
      if (this.gesture?.pointer === -1 - touch.identifier)
        if (
          this.moveGesture(touch.clientX, touch.clientY, event.timeStamp) &&
          event.cancelable
        )
          event.preventDefault();
  };

  private readonly onTouchEnd = (event: TouchEvent): void => {
    for (const touch of event.changedTouches)
      if (this.gesture?.pointer === -1 - touch.identifier)
        this.endGesture(event.timeStamp, event.type === 'touchcancel');
  };

  private release(): void {
    this.gesture = null;
  }

  // ----------------------------------------------------------- edge reveal

  private edge: { pointer: number; y: number; travel: number } | null = null;

  private readonly onEdgeDown = (event: PointerEvent): void => {
    if (event.button !== 0 || this.edge) return;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.edge = { pointer: event.pointerId, y: event.clientY, travel: 0 };
  };

  private readonly onEdgeMove = (event: PointerEvent): void => {
    if (this.edge?.pointer !== event.pointerId) return;
    this.edge.travel = Math.max(0, this.edge.y - event.clientY);
    (event.currentTarget as HTMLElement).style.height =
      `${this.edgeSize + this.edge.travel}px`;
  };

  private readonly onEdgeUp = (event: PointerEvent): void => {
    if (this.edge?.pointer !== event.pointerId) return;
    const { travel } = this.edge;
    this.edge = null;
    (event.currentTarget as HTMLElement).style.height = `${this.edgeSize}px`;
    if (event.type === 'pointerup' && travel >= this.edgeSize * 2)
      void this.request(true, 'drag', 'user');
  };

  // ------------------------------------------------------------ keyboard/focus

  private get isTop(): boolean {
    return stacks.get(this.ownerDocument)?.at(-1) === this;
  }

  private dismiss(
    reason: WarBottomSheetReason,
    allowed: boolean,
  ): Promise<unknown> {
    if (!allowed) {
      this.emit<WarBottomSheetLifecycleDetail>('dismiss-attempt', { reason });
      return Promise.resolve();
    }
    return this.request(false, reason, 'user');
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      void this.dismiss('escape', this.dismissible && this.closeOnEscape);
    } else if (event.key === 'Tab' && this.modal && this.trapFocus) {
      this.trap(event);
    }
  };

  private readonly onCancel = (event: Event): void => {
    event.preventDefault();
    if (event.target !== event.currentTarget || !this.isTop) return;
    void this.dismiss('escape', this.dismissible && this.closeOnEscape);
  };

  private tabbables(): HTMLElement[] {
    const found: HTMLElement[] = [];
    const walk = (node: Element): void => {
      if (node instanceof HTMLSlotElement) {
        const assigned = node.assignedElements();
        for (const child of assigned.length ? assigned : node.children)
          walk(child);
        return;
      }
      const element = node as HTMLElement;
      if (element.hidden || element.hasAttribute('inert')) return;
      if (element.matches(FOCUSABLE)) found.push(element);
      for (const child of element.shadowRoot?.children ?? element.children)
        walk(child);
    };
    const panel = this.surface;
    if (panel) walk(panel);
    return found;
  }

  private deepActive(): Element | null {
    let active = this.ownerDocument.activeElement;
    while (active?.shadowRoot?.activeElement)
      active = active.shadowRoot.activeElement;
    return active;
  }

  private trap(event: KeyboardEvent): void {
    const all = this.tabbables();
    event.stopPropagation();
    if (all.length === 0) {
      event.preventDefault();
      return;
    }
    const index = all.indexOf(this.deepActive() as HTMLElement);
    const next = event.shiftKey ? index - 1 : index + 1;
    event.preventDefault();
    all[(next + all.length) % all.length]!.focus();
  }

  private focusInitial(): void {
    if (!this.modal && !this.initialFocus) return;
    const wanted = this.initialFocus
      ? this.querySelector<HTMLElement>(this.initialFocus)
      : null;
    const first = this.tabbables().find(
      (element) => !element.matches('.handle'),
    );
    (wanted ?? first ?? this.surface)?.focus({ preventScroll: true });
  }

  private restoreTriggerFocus(): void {
    if (!this.restoreFocus) return;
    const target = this.returnFocusTo
      ? this.ownerDocument.querySelector<HTMLElement>(this.returnFocusTo)
      : this.returnFocus;
    const active = this.ownerDocument.activeElement;
    const free =
      !active || active === this.ownerDocument.body || this.contains(active);
    if (target?.isConnected && (free || this.returnFocusTo))
      target.focus({ preventScroll: true });
  }

  private readonly onHandleKey = (event: KeyboardEvent): void => {
    const stops = this.resolved.filter((detent) => !detent.disabled);
    const index = stops.findIndex((detent) => detent.id === this.snapPoint);
    const target = {
      ArrowUp: stops[index + 1] ?? stops[index],
      ArrowDown: stops[index - 1] ?? null,
      Home: stops[0],
      End: stops.at(-1),
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    if (target === null) void this.dismiss('keyboard', this.dismissible);
    else if (target.id !== this.snapPoint) this.proposeSnap(target);
  };

  private readonly onTriggerClick = (event: Event): void => {
    if (!this.id) return;
    const trigger = event
      .composedPath()
      .find(
        (node): node is HTMLElement =>
          node instanceof HTMLElement &&
          node.dataset.warSheetTrigger === this.id,
      );
    if (!trigger || trigger.matches(':disabled,[aria-disabled="true"]')) return;
    if (this.target) return;
    trigger.focus();
    void this.request(true, 'trigger', 'user');
  };

  private readonly onSubmit = (event: Event): void => {
    if (!this.pending) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  private readonly onFocusIn = (event: FocusEvent): void => {
    const body = this.body;
    const field = event.composedPath()[0];
    if (!body || !this.target || !(field instanceof HTMLElement)) return;
    if (!field.matches('input,select,textarea,[contenteditable]')) return;
    const box = body.getBoundingClientRect();
    const rect = field.getBoundingClientRect();
    if (rect.bottom > box.bottom) body.scrollTop += rect.bottom - box.bottom;
    else if (rect.top < box.top) body.scrollTop -= box.top - rect.top;
  };

  // ------------------------------------------------------------------ scrolling

  private restoreScroll(): void {
    const saved = savedScroll.get(this.scrollKey);
    if (this.scrollKey && this.body) this.body.scrollTop = saved ?? 0;
  }

  private readonly onBodyScroll = (): void => {
    const body = this.body;
    if (!body || !this.target) return;
    if (this.scrollKey && this.phase === 'open')
      savedScroll.set(this.scrollKey, body.scrollTop);
    const atStart = body.scrollTop <= 0;
    const atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 1;
    this.renderRoot
      .querySelector('.panel')
      ?.classList.toggle('scrolled-down', !atStart && this.stickyHeader);
    this.renderRoot
      .querySelector('.panel')
      ?.classList.toggle('more-below', !atEnd && this.stickyFooter);
    if (this.preserveAnchor) this.recordAnchor(body);
    const boundary = `${atStart}${atEnd}`;
    if (boundary === this.boundary) return;
    this.boundary = boundary;
    this.emit<WarBottomSheetBoundaryDetail>('scroll-boundary', {
      atStart,
      atEnd,
    });
  };

  private recordAnchor(body: HTMLElement): void {
    const top = body.getBoundingClientRect().top;
    const element = [...this.children].find(
      (child) => !child.slot && child.getBoundingClientRect().bottom > top + 1,
    );
    this.anchor = element
      ? { element, top: element.getBoundingClientRect().top - top }
      : null;
  }

  private restoreAnchor(): void {
    const body = this.body;
    const anchor = this.anchor;
    if (!this.preserveAnchor || !body || !anchor) return;
    if (!anchor.element.isConnected) {
      this.emit<WarBottomSheetActionDetail>('anchor-lost', {
        id: anchor.element.id,
      });
      this.recordAnchor(body);
      return;
    }
    const now =
      anchor.element.getBoundingClientRect().top -
      body.getBoundingClientRect().top;
    body.scrollTop += now - anchor.top;
  }

  // --------------------------------------------------------------------- panels

  private get panels(): HTMLElement[] {
    return [...this.querySelectorAll<HTMLElement>(':scope > [data-war-panel]')];
  }

  private panelElement(id: string): HTMLElement | undefined {
    return this.panels.find((element) => element.dataset.warPanel === id);
  }

  private syncPanels(): void {
    const panels = this.panels;
    if (panels.length === 0) return;
    if (!this.panelElement(this.panel))
      this.panel = panels[0]!.dataset.warPanel ?? '';
    for (const element of panels)
      element.hidden = element.dataset.warPanel !== this.panel;
  }

  private setPanel(panel: string): void {
    this.panel = panel;
    this.syncPanels();
    this.emit<WarBottomSheetPanelDetail>('panel-change', {
      panel,
      depth: this.panelHistory.length,
    });
    this.requestUpdate();
    if (this.target) this.layout();
  }

  // ---------------------------------------------------------------- environment

  private get reducedMotion(): boolean {
    if (WarUIConfig.get().respectReducedMotion === false) return false;
    return (
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches === true
    );
  }

  private syncTheme(): void {
    const dark =
      this.theme === 'dark' ||
      (this.theme !== 'light' && !!this.closest('[data-theme="dark"],.dark'));
    if (dark) this.setAttribute('data-war-theme', 'dark');
    else this.removeAttribute('data-war-theme');
  }

  private get language(): string {
    return (
      this.locale ||
      WarUIConfig.get().locale ||
      this.closest('[lang]')?.getAttribute('lang') ||
      this.i18n.locale
    );
  }

  private text(key: string): string {
    return (
      this.i18nOverrides[key] ??
      WarUIConfig.get().i18n?.[key] ??
      catalog.format(key, this.language)
    );
  }

  private percent(detent: WarBottomSheetDetent): number {
    const { height } = this.hostSize;
    return height ? Math.round((detent.height / height) * 100) : 0;
  }

  private valueText(detent: WarBottomSheetDetent): string {
    const index = this.resolved.findIndex((entry) => entry.id === detent.id);
    const named = this.snapPointLabels[index] ?? detent.label;
    if (named) return named;
    const value = this.percent(detent) / 100;
    const options = {
      style: 'percent',
      numberingSystem: this.numberingSystem || undefined,
    } as Intl.NumberFormatOptions;
    try {
      return new Intl.NumberFormat(this.language, options).format(value);
    } catch {
      return new Intl.NumberFormat('en', { style: 'percent' }).format(value);
    }
  }

  private fail(message: string): void {
    devWarn('war-bottom-sheet', message);
    this.emit<WarBottomSheetErrorDetail>('config-error', { message });
  }

  private diagnose(): void {
    if (this.headless && !this.querySelector('[data-war-body]'))
      this.fail('headless needs an element marked data-war-body.');
    if (
      !this.heading &&
      !this.label &&
      !this.hasAttribute('aria-label') &&
      !this.querySelector(':scope > [slot="header"]')
    )
      devWarn('war-bottom-sheet', 'give the sheet a heading or a label.');
    if (!this.dismissible && !this.closeButton && !this.actions.length)
      devWarn(
        'war-bottom-sheet',
        'dismissible="false" without a close button or actions traps the user.',
      );
    if (!this.modal && this.getAttribute('backdrop') === 'dim')
      devWarn('war-bottom-sheet', 'backdrop has no effect when modal="false".');
    const panel = this.surface;
    if (!panel) return;
    const style = getComputedStyle(panel);
    const a = luminance(style.color);
    const b = luminance(style.backgroundColor);
    if (a !== null && b !== null) {
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (ratio < 4.5)
        devWarn(
          'war-bottom-sheet',
          `text contrast ${ratio.toFixed(2)}:1 is below 4.5:1.`,
        );
    }
  }

  private syncDialog(): void {
    const dialog = this.renderRoot.querySelector<HTMLDialogElement>('dialog');
    if (!dialog || !this.isConnected) return;
    const wanted = this.phase !== 'closed';
    if (wanted) releaseServerDialog(dialog);
    if (wanted && !dialog.open) {
      // Only a modal, uncontained sheet may make the page inert.
      if (this.modal && !this.contained) dialog.showModal();
      else dialog.show();
    } else if (!wanted && dialog.open) dialog.close();
  }

  // --------------------------------------------------------------------- render

  private renderText(value: string) {
    return this.isolateBidi ? html`<bdi>${value}</bdi>` : value;
  }

  private onAction(action: WarBottomSheetAction): void {
    if (action.disabled || this.pending || this.expired) return;
    if (action.form) {
      const form = this.ownerDocument.getElementById(action.form);
      (form as HTMLFormElement | null)?.requestSubmit();
    }
    this.emit<WarBottomSheetActionDetail>('action', { id: action.id });
  }

  private renderFooter() {
    const actions = this.actions.length
      ? this.actions
      : (PRESETS[this.preset]?.actions ?? []);
    // The primary action always takes the end position.
    const ordered = [...actions].sort(
      (a, b) => Number(!!a.primary) - Number(!!b.primary),
    );
    const filled =
      ordered.length > 0 || !!this.querySelector(':scope > [slot="footer"]');
    return html`<footer part="footer" ?hidden=${!filled}>
      <slot name="footer"></slot>
      ${ordered.map(
        (action) =>
          html`<button
            type="button"
            class=${action.primary ? 'primary' : ''}
            data-action=${action.id}
            ?disabled=${action.disabled || this.pending || this.expired}
            @click=${() => this.onAction(action)}
          >
            ${action.label}
          </button>`,
      )}
    </footer>`;
  }

  private renderHandle(detent: WarBottomSheetDetent | undefined) {
    if (!this.showHandle || this.takeover) return nothing;
    const several = this.resolved.length > 1;
    const slider = several && detent;
    return html`<div
      class="handle ${this.handlePosition === 'outside' ? 'outside' : ''}"
      part="handle"
      role=${slider ? 'slider' : nothing}
      tabindex=${slider ? '0' : nothing}
      aria-label=${slider ? this.text('bottomSheetHandle') : nothing}
      aria-orientation=${slider ? 'vertical' : nothing}
      aria-valuemin=${slider ? '0' : nothing}
      aria-valuemax=${slider ? '100' : nothing}
      aria-valuenow=${slider ? this.percent(detent) : nothing}
      aria-valuetext=${slider ? this.valueText(detent) : nothing}
      @keydown=${this.onHandleKey}
    >
      <slot name="handle"><span class="pill" part="handle-pill"></span></slot>
    </div>`;
  }

  override render() {
    const config = WarUIConfig.get();
    const defaults = config.bottomSheet ?? {};
    const backdrop = enumOr(
      this.backdrop || defaults.backdrop,
      BACKDROPS,
      'dim',
    );
    const variant = enumOr(
      this.variant || defaults.variant,
      VARIANTS,
      'default',
    );
    const radius = enumOr(this.radius || defaults.radius, RADII, '');
    const density = this.density || config.density || '';
    const preset = PRESETS[this.preset];
    const active = this.resolved.find((detent) => detent.id === this.snapPoint);
    const peeking = !!this.peekAt && this.snapPoint === this.peekAt;
    const stack = stacks.get(this.ownerDocument) ?? [];
    const above = stack.slice(stack.indexOf(this) + 1);
    const scaled =
      stack.includes(this) && above.some((sheet) => sheet.scaleParents);
    const displace = stack.includes(this) ? (above[0]?.displaceParent ?? 0) : 0;
    const contentSized = this.snapPoint === 'content';
    const hasFooterSlot = !!this.querySelector(':scope > [slot="footer"]');
    const classes = [
      'panel',
      variant,
      radius && `radius-${radius}`,
      `align-${this.align}`,
      density,
      this.safeArea ? 'safe' : '',
      this.containScroll ? '' : 'no-contain',
      contentSized ? 'content-sized' : '',
      hasFooterSlot || this.actions.length ? 'has-footer' : '',
      scaled ? 'scaled' : '',
      displace ? 'displaced' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const closeVisible =
      this.closeButton && (preset?.closeButton ?? true) && this.dismissible;
    const closeStart = this.closeButtonPosition === 'start';
    const hasDescription =
      !!this.description ||
      !!this.querySelector(':scope > [slot="description"]');
    const header = html`<header
      part="header"
      ?hidden=${
        !this.heading &&
        !hasDescription &&
        !closeVisible &&
        !this.takeover &&
        this.panelHistory.length === 0 &&
        !this.querySelector(':scope > [slot="header"],:scope > [slot="tools"]')
      }
    >
      ${
        this.panelHistory.length > 0 || this.takeover
          ? html`<button
              type="button"
              class="icon back"
              part="back-button"
              aria-label=${this.text('bottomSheetBack')}
              @click=${() => {
                if (!this.back()) this.takeover = false;
              }}
            >
              <span aria-hidden="true"
                >${this.direction === 'rtl' ? '→' : '←'}</span
              >
            </button>`
          : nothing
      }
      <div class="titles">
        <slot name="header"
          >${
            this.heading
              ? html`<h2 id="heading" part="heading">
                  ${this.renderText(this.heading)}
                </h2>`
              : nothing
          }</slot
        >
        <div id="description" class="description" ?hidden=${!hasDescription}>
          <slot name="description">${this.renderText(this.description)}</slot>
        </div>
      </div>
      <slot name="tools"></slot>
      ${
        closeVisible
          ? html`<button
              type="button"
              class="icon close ${closeStart ? 'close-start' : ''}"
              part="close-button"
              aria-label=${this.text('bottomSheetClose')}
              @click=${() => void this.request(false, 'button', 'user')}
            >
              <span aria-hidden="true">&#x2715;</span>
            </button>`
          : nothing
      }
    </header>`;
    const footer = this.renderFooter();
    const flow = this.footerMode === 'flow' || !this.stickyFooter;
    const body = html`<div
      class="body"
      part="body"
      @scroll=${this.onBodyScroll}
    >
      ${this.stickyHeader ? nothing : header}
      <div class=${this.split ? 'split' : ''} ?hidden=${peeking}>
        <div><slot @slotchange=${() => this.layout()}></slot></div>
        ${this.split ? html`<div><slot name="aside"></slot></div>` : nothing}
      </div>
      <div ?hidden=${!peeking}><slot name="peek"></slot></div>
      ${flow ? footer : nothing}
    </div>`;
    const status = html`${
      this.pending
        ? html`<div class="state" role="status">
            ${this.text('bottomSheetPending')}
          </div>`
        : nothing
    }${
      this.error
        ? html`<div class="state" role="alert">
            <span>${this.error}</span>
            <button
              type="button"
              @click=${() =>
                this.emit<WarBottomSheetLifecycleDetail>('retry', {
                  reason: 'retry',
                })}
            >
              ${this.text('bottomSheetRetry')}
            </button>
          </div>`
        : nothing
    }${
      this.confirming
        ? html`<div class="state" role="alertdialog" aria-label="confirm">
            <span>${this.text('bottomSheetDiscard')}</span>
            <button
              type="button"
              data-discard
              @click=${() => {
                const reason = this.confirming!;
                this.confirming = null;
                this.dirty = false;
                void this.request(false, reason, 'user');
              }}
            >
              ${this.text('bottomSheetDiscardConfirm')}
            </button>
            <button
              type="button"
              data-keep
              @click=${() => {
                this.confirming = null;
                this.requestUpdate();
              }}
            >
              ${this.text('bottomSheetDiscardKeep')}
            </button>
          </div>`
        : nothing
    }`;
    const live = this.language;
    const labelled = !this.label && !!this.heading;
    return html`
      ${
        this.edgeReveal && this.phase === 'closed'
          ? html`<div
              class="edge"
              part="edge"
              data-edge
              aria-hidden="true"
              @pointerdown=${this.onEdgeDown}
              @pointermove=${this.onEdgeMove}
              @pointerup=${this.onEdgeUp}
              @pointercancel=${this.onEdgeUp}
            ></div>`
          : nothing
      }
      <dialog
        ?open=${onServer() && this.open}
        ?data-ssr=${onServer() && this.open}
        ?data-visible=${onServer() && this.open}
        class="root ${this.hasAttribute('data-instant') ? 'instant' : ''}"
        role="dialog"
        aria-modal=${this.modal && !this.contained ? 'true' : 'false'}
        aria-label=${
          labelled
            ? nothing
            : this.label ||
              this.getAttribute('aria-label') ||
              this.text('bottomSheetLabel')
        }
        aria-labelledby=${labelled ? 'heading' : nothing}
        aria-describedby=${hasDescription ? 'description' : nothing}
        aria-busy=${this.pending ? 'true' : nothing}
        @keydown=${this.onKeydown}
        @cancel=${this.onCancel}
      >
        ${
          this.modal && backdrop !== 'none'
            ? html`<div
                class="scrim ${backdrop}"
                part="backdrop"
                @click=${() =>
                  void this.dismiss(
                    'backdrop',
                    this.dismissible && this.closeOnBackdrop,
                  )}
              ></div>`
            : nothing
        }
        <div
          class=${classes}
          part="panel"
          tabindex="-1"
          lang=${live}
          @pointerdown=${this.onPointerDown}
          @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerEnd}
          @pointercancel=${this.onPointerEnd}
          @lostpointercapture=${this.onPointerEnd}
          @touchstart=${this.onTouchStart}
          @touchmove=${this.onTouchMove}
          @touchend=${this.onTouchEnd}
          @touchcancel=${this.onTouchEnd}
        >
          ${
            this.headless
              ? html`<slot name="surface"></slot>`
              : html`${this.renderHandle(active)}
                ${this.stickyHeader ? header : nothing} ${body} ${status}
                ${flow ? nothing : footer}`
          }
          <div class="live" role="status" aria-live="polite">
            ${this.announcement}
          </div>
        </div>
      </dialog>
    `;
  }
}

defineWarElement('bottom-sheet', WarBottomSheet);

const scoped = new Map<string, CustomElementConstructor>();

/**
 * Registers the sheet under another tag (micro-frontends). Calling it again with
 * the same tag is a no-op; a tag taken by something else logs a warning.
 */
export function defineWarBottomSheet(
  tag: string,
  registry: CustomElementRegistry = globalThis.customElements,
): boolean {
  const existing = registry.get(tag);
  if (existing) {
    const ours = existing === WarBottomSheet || existing === scoped.get(tag);
    if (!ours) console.warn(`[war-bottom-sheet] ${tag} is already registered.`);
    return ours;
  }
  const constructor = class extends WarBottomSheet {};
  scoped.set(tag, constructor);
  registry.define(tag, constructor);
  return true;
}

declare global {
  interface HTMLElementTagNameMap {
    'war-bottom-sheet': WarBottomSheet;
  }
}
