import { html, nothing, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  contain,
  resizeBounds,
  resolveLength,
  snapMove,
  zoneAt,
  zoneBounds,
  type WarWindowBounds,
  type WarWindowEdge,
  type WarWindowGuide,
  type WarWindowLimits,
  type WarWindowSize,
  type WarWindowZone,
} from './window-geometry.js';
import { readStored, windows, windowStorage } from './window-manager.js';
import { windowStyles } from './window-styles.js';
import { en as windowEnglish } from '@warlockcode/warui-core/i18n/messages/window';
import { registerMessages } from '../../base/messages.js';

registerMessages('window', 'en', windowEnglish);

export type WarWindowState =
  'normal' | 'minimized' | 'maximized' | 'fullscreen';
export type WarWindowLayer = 'background' | 'normal' | 'top';
/** `user`, `programmatic`, or a custom reason such as `limit` or `parent`. */
export type WarWindowCause = string;
export type WarWindowArea = WarWindowBounds;
export interface WarWindowSnapshot extends WarWindowBounds {
  id: string;
  open: boolean;
  windowState: WarWindowState;
}
export interface WarWindowTemplate {
  heading?: string;
  subtitle?: string;
  icon?: string;
  width?: string;
  height?: string;
  x?: string;
  y?: string;
  modal?: boolean;
  resizable?: boolean;
  layer?: WarWindowLayer;
  singleton?: string;
  boundary?: 'viewport' | 'parent';
  id?: string;
  content?: string;
}
export interface WarWindowLifecycleDetail {
  cause: WarWindowCause;
  /** Before-events only: resolving `false` or rejecting cancels the change. */
  waitUntil?: (promise: Promise<unknown>) => void;
}
export interface WarWindowOpenChangeDetail {
  open: boolean;
  cause: WarWindowCause;
}
export interface WarWindowBoundsDetail extends WarWindowBounds {
  cause: WarWindowCause;
}
export interface WarWindowStateDetail {
  previous: WarWindowState;
  current: WarWindowState;
  cause: WarWindowCause;
}
export interface WarWindowChangeRequestDetail {
  open?: boolean;
  windowState?: WarWindowState;
  bounds?: WarWindowBounds;
  cause: WarWindowCause;
}
export interface WarWindowVisibilityDetail {
  visible: boolean;
}
export interface WarWindowTransferDetail {
  from: Element | null;
  to: Element;
}
export interface WarWindowLocaleDetail {
  locale: string;
  direction: 'ltr' | 'rtl';
}
export type WarWindowCommand =
  'close' | 'minimize' | 'maximize' | 'move' | 'next';
export interface WarWindowErrorDetail {
  error: unknown;
}
export interface WarWindowInteractionDetail {
  name: string;
}
export interface WarWindowDropDetail {
  data: string;
  source: WarWindow | null;
  originalEvent: DragEvent;
}

const ALL_ZONES: readonly WarWindowZone[] = [
  'left',
  'right',
  'top',
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
];
const EDGES: readonly WarWindowEdge[] = [
  'n',
  's',
  'e',
  'w',
  'ne',
  'nw',
  'se',
  'sw',
];
const PRESETS: Record<string, WarWindowSize> = {
  small: { width: 280, height: 180 },
  medium: { width: 440, height: 300 },
  large: { width: 640, height: 440 },
};
const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
const FOCUSABLE =
  'button:not([disabled]),[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

let dragged: WarWindow | null = null;

/**
 * Movable, resizable desktop-like window with states, stacking and modal mode.
 * @tag war-window
 * @slot - Body content. A direct child `<template>` is lazy content.
 * @slot header - Replaces the title and subtitle.
 * @slot icon - Replaces the text icon.
 * @slot actions - Extra buttons in the title bar.
 * @slot footer - Actions pinned to the bottom.
 * @slot empty - Shown when the window has no content.
 * @csspart frame - The painted window.
 * @csspart header - Title bar.
 * @csspart heading - Title text.
 * @csspart button - Every title bar button.
 * @csspart body - Scrolling content.
 * @csspart footer - Footer.
 * @csspart grip - Resize handles.
 * @csspart backdrop - Modal backdrop.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-create - First render; order is create, before-open, activate, open.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-before-open - Cancelable.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-before-close - Cancelable.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-open - The window is shown.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-close - The window is hidden.
 * @fires {CustomEvent<WarWindowOpenChangeDetail>} war-open-change - `open` changed.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-activate - Became the front window.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-deactivate - Is no longer in front.
 * @fires {CustomEvent<WarWindowBoundsDetail>} war-move - Position changed.
 * @fires {CustomEvent<WarWindowBoundsDetail>} war-resize - Size changed.
 * @fires {CustomEvent<WarWindowStateDetail>} war-window-state-change - Normal, minimized, maximized or fullscreen.
 * @fires {CustomEvent<WarWindowChangeRequestDetail>} war-change-request - Controlled mode: the user asked for a change.
 * @fires {CustomEvent<WarWindowVisibilityDetail>} war-visibility-change - Content became visible or hidden; pause heavy work.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-content-load - Cancelable work: call `waitUntil` with the load.
 * @fires {CustomEvent<WarWindowTransferDetail>} war-transfer - Cancelable; moving to another container.
 * @fires {CustomEvent<WarWindowErrorDetail>} war-error - A guard or `fail()` reported an error.
 * @fires {CustomEvent<WarWindowInteractionDetail>} war-interaction - Local usage hook.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-busy-cancel - Cancel pressed on the busy overlay.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-retry - Retry pressed on the error panel.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-popup-blocked - `popout()` was blocked.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-frame-load - The `src` frame loaded.
 * @fires {CustomEvent<WarWindowLocaleDetail>} war-locale-change - Language or direction changed.
 * @fires {CustomEvent<WarWindowDropDetail>} war-drop - Something was dropped on a `drop-target` window.
 */
export class WarWindow extends WarElement {
  static override styles = [WarElement.styles, windowStyles];

  static override properties = {
    open: { type: Boolean, reflect: true },
    heading: {},
    subtitle: {},
    icon: {},
    x: {},
    y: {},
    width: {},
    height: {},
    minWidth: { type: Number, attribute: 'min-width' },
    minHeight: { type: Number, attribute: 'min-height' },
    maxWidth: { type: Number, attribute: 'max-width' },
    maxHeight: { type: Number, attribute: 'max-height' },
    modal: { type: Boolean, reflect: true },
    controlled: { type: Boolean },
    windowState: { attribute: 'window-state' },
    boundary: { reflect: true },
    limitArea: { attribute: false },
    transferTo: { attribute: 'transfer-to' },
    keepVisible: { type: Number, attribute: 'keep-visible' },
    noDrag: { type: Boolean, attribute: 'no-drag', reflect: true },
    handle: {},
    cancel: {},
    resizable: { type: Boolean, reflect: true },
    aspectRatio: { type: Number, attribute: 'aspect-ratio' },
    keyboardMove: { type: Boolean, attribute: 'keyboard-move' },
    step: { type: Number },
    snap: { type: Boolean },
    zones: {},
    snapToWindows: { type: Boolean, attribute: 'snap-to-windows' },
    grid: { type: Number },
    snapDistance: { type: Number, attribute: 'snap-distance' },
    inertia: { type: Boolean },
    friction: { type: Number },
    scheduleFrame: { attribute: false },
    smooth: { type: Boolean },
    sizePresets: { attribute: false },
    persistKey: { attribute: 'persist-key' },
    layer: { reflect: true },
    alwaysOnTop: { type: Boolean, attribute: 'always-on-top', reflect: true },
    parentId: { attribute: 'parent' },
    singleton: {},
    group: { reflect: true },
    pinned: { type: Boolean, reflect: true },
    lazy: { type: Boolean },
    unload: { type: Boolean },
    dropTarget: { type: Boolean, attribute: 'drop-target' },
    buttons: {},
    closeOnEscape: { type: Boolean, attribute: 'close-on-escape' },
    label: {},
    frameless: { type: Boolean, reflect: true },
    opacity: { type: Number },
    backgroundBlur: { type: Number, attribute: 'background-blur' },
    density: { reflect: true },
    grips: { type: Boolean, reflect: true },
    animation: { reflect: true },
    busy: { type: Boolean, reflect: true },
    busyMessage: { attribute: 'busy-message' },
    badge: {},
    dirty: { type: Boolean, reflect: true },
    dirtyMessage: { attribute: 'dirty-message' },
    timeout: { type: Number },
    collapsed: { type: Boolean, reflect: true },
    dock: { reflect: true },
    src: {},
    sandbox: {},
    allowedOrigins: { attribute: 'allowed-origins' },
    syncUrl: { attribute: 'sync-url' },
    sheetBelow: { type: Number, attribute: 'sheet-below' },
    shortcuts: { attribute: false },
    history: { type: Boolean },
    historyLimit: { type: Number, attribute: 'history-limit' },
    description: {},
    announceLevel: { attribute: 'announce-level' },
    textAlternative: { attribute: 'text-alternative' },
    motion: { reflect: true },
    theme: { reflect: true },
    size: { reflect: true },
    messages: { attribute: false },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    numberingSystem: { attribute: 'numbering-system' },
    unit: {},
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode' },
    clock: { attribute: false },
    renderBudget: { type: Number, attribute: 'render-budget' },
    testHooks: { type: Boolean, attribute: 'test-hooks' },
    diagnosticsPanel: { type: Boolean, attribute: 'diagnostics-panel' },
  };

  declare open: boolean;
  declare heading: string;
  declare subtitle: string;
  declare icon: string;
  declare x: string;
  declare y: string;
  declare width: string;
  declare height: string;
  declare minWidth: number;
  declare minHeight: number;
  declare maxWidth: number;
  declare maxHeight: number;
  declare modal: boolean;
  declare controlled: boolean;
  declare windowState: WarWindowState;
  /** `viewport` (default) or `parent`, the positioned container. */
  declare boundary: 'viewport' | 'parent';
  /** Pixels that must stay inside the area; unset keeps the whole window in. */
  declare keepVisible: number;
  declare noDrag: boolean;
  /** Custom rectangle, inside the area, that the window cannot leave. */
  declare limitArea: WarWindowArea | null;
  /** Selector of containers the window can be dragged into. */
  declare transferTo: string;
  /** Selector of the parts that drag; default is the title bar. */
  declare handle: string;
  /** Selector of parts that never drag. */
  declare cancel: string;
  declare resizable: boolean;
  declare aspectRatio: number;
  declare keyboardMove: boolean;
  declare step: number;
  declare snap: boolean;
  declare zones: string;
  declare snapToWindows: boolean;
  declare grid: number;
  declare snapDistance: number;
  declare inertia: boolean;
  /** Share of the release speed kept per frame, 0 to 1. */
  declare friction: number;
  /** Hook that moves the window with inertia; replaceable in tests. */
  declare scheduleFrame: (frame: () => void) => void;
  declare smooth: boolean;
  declare sizePresets: Record<string, WarWindowSize>;
  declare persistKey: string;
  declare layer: WarWindowLayer;
  declare alwaysOnTop: boolean;
  declare parentId: string;
  declare singleton: string;
  declare group: string;
  declare pinned: boolean;
  declare lazy: boolean;
  declare unload: boolean;
  declare dropTarget: boolean;
  /** Space-separated list, in order: `minimize maximize fullscreen close`. */
  declare buttons: string;
  declare closeOnEscape: boolean;
  declare label: string;
  declare frameless: boolean;
  /** Background opacity, 0 to 1; the text stays opaque. */
  declare opacity: number;
  /** Backdrop blur in pixels, ignored where unsupported. */
  declare backgroundBlur: number;
  declare density: 'compact' | 'normal' | 'spacious';
  /** Draws visible resize grips. */
  declare grips: boolean;
  declare animation: 'none' | 'fade' | 'scale';
  declare busy: boolean;
  declare busyMessage: string;
  /** Text shown on the title bar and the taskbar entry. */
  declare badge: string;
  /** Unsaved data: closing asks for confirmation. */
  declare dirty: boolean;
  declare dirtyMessage: string;
  /** Milliseconds before a notification closes; pauses on hover and focus. */
  declare timeout: number;
  /** Shows only the title bar. */
  declare collapsed: boolean;
  /** Stacks docked windows along the bottom of the area. */
  declare dock: '' | 'start' | 'end';
  declare src: string;
  declare sandbox: string;
  /** Space-separated origins `src` may load; empty allows only this origin. */
  declare allowedOrigins: string;
  /** Name that appears in the address hash while the window is open. */
  declare syncUrl: string;
  /** Viewport width below which the window becomes a full sheet. */
  declare sheetBelow: number;
  declare shortcuts: Record<string, WarWindowCommand>;
  /** Records moves, resizes and closes for `undo()`. */
  declare history: boolean;
  declare historyLimit: number;
  /** Purpose of the window, read after its name. */
  declare description: string;
  declare announceLevel: 'off' | 'state' | 'all';
  /** Where the text form of position, size and state appears. */
  declare textAlternative: 'hidden' | 'visible' | 'none';
  declare motion: 'auto' | 'reduce' | 'full';
  declare theme: '' | 'light' | 'dark' | 'auto' | 'high-contrast';
  declare size: '' | 'small' | 'medium' | 'large';
  /** Replaces built-in strings by message key, for this window. */
  declare messages: Record<string, string>;
  declare numberFormat: Intl.NumberFormatOptions;
  declare dateFormat: Intl.DateTimeFormatOptions;
  declare calendar: string;
  declare timeZone: string;
  declare numberingSystem: string;
  /** CSS pixels are described with this `Intl` unit; empty uses `px`. */
  declare unit: '' | 'inch' | 'centimeter';
  /** Lengthens and brackets built-in strings to find layout problems. */
  declare pseudoLocale: boolean;
  declare writingMode: '' | 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  /** Time source; replace it for repeatable output. */
  declare clock: () => Date;
  /** Milliseconds a render may take before a diagnostic warning. */
  declare renderBudget: number;
  /** Adds `data-testid` to parts and keeps `eventLog`. */
  declare testHooks: boolean;
  declare diagnosticsPanel: boolean;
  /** The last 50 events, kept only with `testHooks`. */
  readonly eventLog: { type: string; detail: unknown }[] = [];
  private renders = 0;
  private renderStart = 0;
  private renderTime = 0;
  private slowRenders = 0;
  private everShown = false;
  private held: (() => void) | null = null;
  private holding = false;
  /** When the window was last opened. */
  openedAt: Date | null = null;
  /** Async close guard; resolving `false` keeps the window open. */
  beforeClose: (() => boolean | Promise<boolean>) | null = null;

  private readonly i18n = new LocalizeController(this);
  private shown = false;
  private bounds: WarWindowBounds | null = null;
  private restored: WarWindowBounds | null = null;
  private appliedState: WarWindowState = 'normal';
  private isActive = false;
  private visible = false;
  private loadState: 'idle' | 'loading' | 'ready' | 'error' = 'idle';
  private loadToken = 0;
  private content: Node[] = [];
  private footerFilled = false;
  private mode: 'move' | 'resize' | null = null;
  private modeStart: WarWindowBounds | null = null;
  private previewBox: WarWindowBounds | null = null;
  private guides: WarWindowGuide[] = [];
  private inerted: Element[] = [];
  private returnFocus: HTMLElement | null = null;
  private pending = false;
  private transferring = false;
  private asking = false;
  private failure: unknown = null;
  private frameError = false;
  private frameLoading = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private flashTimer: ReturnType<typeof setTimeout> | undefined;
  private past: WarWindowBounds[] = [];
  private future: WarWindowBounds[] = [];
  private popup: Window | null = null;
  private stats: Record<string, number> = {};

  constructor() {
    super();
    this.open = false;
    this.heading = '';
    this.subtitle = '';
    this.icon = '';
    this.x = '';
    this.y = '';
    this.width = '';
    this.height = '';
    this.minWidth = 160;
    this.minHeight = 80;
    this.maxWidth = Number.POSITIVE_INFINITY;
    this.maxHeight = Number.POSITIVE_INFINITY;
    this.modal = false;
    this.controlled = false;
    this.windowState = 'normal';
    this.boundary = 'viewport';
    this.keepVisible = Number.POSITIVE_INFINITY;
    this.noDrag = false;
    this.limitArea = null;
    this.transferTo = '';
    this.handle = '';
    this.cancel = 'button,input,select,textarea,a,[data-no-drag]';
    this.resizable = false;
    this.aspectRatio = 0;
    this.keyboardMove = false;
    this.step = 10;
    this.snap = false;
    this.zones = '';
    this.snapToWindows = false;
    this.grid = 0;
    this.snapDistance = 12;
    this.inertia = false;
    this.friction = 0.9;
    this.scheduleFrame = (frame) => void requestAnimationFrame(frame);
    this.smooth = false;
    this.sizePresets = PRESETS;
    this.persistKey = '';
    this.layer = 'normal';
    this.alwaysOnTop = false;
    this.parentId = '';
    this.singleton = '';
    this.group = '';
    this.pinned = false;
    this.lazy = false;
    this.unload = false;
    this.dropTarget = false;
    this.buttons = 'minimize maximize close';
    this.closeOnEscape = false;
    this.label = '';
    this.frameless = false;
    this.opacity = 1;
    this.backgroundBlur = 0;
    this.density = 'normal';
    this.grips = false;
    this.animation = 'none';
    this.busy = false;
    this.busyMessage = '';
    this.badge = '';
    this.dirty = false;
    this.dirtyMessage = '';
    this.timeout = 0;
    this.collapsed = false;
    this.dock = '';
    this.src = '';
    this.sandbox = '';
    this.allowedOrigins = '';
    this.syncUrl = '';
    this.sheetBelow = 0;
    this.shortcuts = {
      'Alt+w': 'close',
      'Alt+m': 'minimize',
      'Alt+n': 'next',
    };
    this.history = false;
    this.historyLimit = 20;
    this.description = '';
    this.announceLevel = 'state';
    this.textAlternative = 'hidden';
    this.motion = 'auto';
    this.theme = '';
    this.size = '';
    this.messages = {};
    this.numberFormat = {};
    this.dateFormat = { timeStyle: 'short' };
    this.calendar = '';
    this.timeZone = '';
    this.numberingSystem = '';
    this.unit = '';
    this.pseudoLocale = false;
    this.writingMode = '';
    this.clock = () => new Date();
    this.renderBudget = 16;
    this.testHooks = false;
    this.diagnosticsPanel = false;
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (this.testHooks) {
      this.eventLog.push({ type: `war-${name}`, detail });
      if (this.eventLog.length > 50) this.eventLog.shift();
    }
    return super.emit(name, detail, options);
  }

  /** Stops rendering until `releaseUpdates()`; changes are kept. */
  holdUpdates(): void {
    this.holding = true;
  }

  releaseUpdates(): void {
    this.holding = false;
    this.held?.();
    this.held = null;
  }

  protected override async scheduleUpdate(): Promise<void> {
    if (this.holding)
      await new Promise<void>((resolve) => (this.held = resolve));
    void super.scheduleUpdate();
  }

  /** Local timings and warnings; nothing leaves the page. */
  diagnostics(): {
    renders: number;
    averageRenderMs: number;
    slowRenders: number;
    renderBudget: number;
    openWindows: number;
  } {
    return {
      renders: this.renders,
      averageRenderMs: this.renders
        ? Math.round((this.renderTime / this.renders) * 100) / 100
        : 0,
      slowRenders: this.slowRenders,
      renderBudget: this.renderBudget,
      openWindows: windows.getWindows(true).length,
    };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    windows.register(this);
    this.addEventListener('keydown', this.onKeydown);
    this.addEventListener('pointerdown', this.onActivate);
    this.addEventListener('focusin', this.onActivate);
    this.addEventListener('dragover', this.onDragOver);
    this.addEventListener('dragleave', this.onDragLeave);
    this.addEventListener('drop', this.onDrop);
    this.addEventListener('dragstart', this.onDragStart);
    const view = this.ownerDocument.defaultView;
    const rescue = (): void => this.refit();
    view?.addEventListener('resize', rescue);
    const observer =
      typeof ResizeObserver === 'function' && this.parentElement
        ? new ResizeObserver(rescue)
        : null;
    if (this.parentElement) observer?.observe(this.parentElement);
    const hidden = (): void => this.syncVisibility();
    this.ownerDocument.addEventListener('visibilitychange', hidden);
    this.disposables.add(() => {
      view?.removeEventListener('resize', rescue);
      this.ownerDocument.removeEventListener('visibilitychange', hidden);
      observer?.disconnect();
    });
    if (this.shown) windows.shown(this);
    this.addEventListener('pointerenter', this.pause);
    this.addEventListener('pointerleave', this.resume);
    this.addEventListener('focusin', this.pause);
    this.addEventListener('focusout', this.resume);
    const route = (): void => this.readUrl();
    view?.addEventListener('hashchange', route);
    view?.addEventListener('popstate', route);
    this.disposables.add(() => {
      view?.removeEventListener('hashchange', route);
      view?.removeEventListener('popstate', route);
      clearTimeout(this.timer);
      clearTimeout(this.flashTimer);
      this.popup?.close();
    });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.release();
    if (!this.transferring) windows.unregister(this);
  }

  /** A built-in string, after per-window overrides and the pseudo-locale. */
  text(key: string): string {
    const value = this.messages[key] ?? this.i18n.message(key);
    if (!this.pseudoLocale) return value;
    const long = value.replace(/[aeiou]/gi, '$&$&');
    return `\u27E6${long}\u27E7`;
  }

  /** Formats a number in the window's locale and numbering system. */
  formatNumber(value: number, options = this.numberFormat): string {
    return new Intl.NumberFormat(this.i18n.locale, {
      ...options,
      ...(this.numberingSystem
        ? { numberingSystem: this.numberingSystem }
        : {}),
    }).format(value);
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat(this.i18n.locale, {
      ...this.dateFormat,
      ...(this.calendar ? { calendar: this.calendar } : {}),
      ...(this.timeZone ? { timeZone: this.timeZone } : {}),
      ...(this.numberingSystem
        ? { numberingSystem: this.numberingSystem }
        : {}),
    }).format(date);
  }

  private length(px: number): string {
    if (!this.unit)
      return `${this.formatNumber(px, { maximumFractionDigits: 0 })} px`;
    const value = this.unit === 'inch' ? px / 96 : (px / 96) * 2.54;
    return this.formatNumber(value, {
      style: 'unit',
      unit: this.unit,
      maximumFractionDigits: 1,
    });
  }

  /** A "{count}" template chosen by the locale's plural category. */
  plural(count: number, forms: Partial<Record<Intl.LDMLPluralRule, string>>) {
    if (!forms.other)
      throw new Error('A plural message needs an "other" form.');
    const rule = new Intl.PluralRules(this.i18n.locale).select(count);
    return (forms[rule] ?? forms.other).replace(
      '{count}',
      this.formatNumber(count),
    );
  }

  /** Name, state, position and size as one sentence. */
  describe(): string {
    const box = this.getBounds();
    const name = this.label || this.heading || this.text('windowLabel');
    const state = this.text(
      `windowState${this.windowState[0]!.toUpperCase()}${this.windowState.slice(1)}`,
    );
    return [
      `\u2068${name}\u2069, ${this.shown ? state : this.text('windowStateClosed')}`,
      `${this.text('windowPosition')} ${this.length(box.x)}, ${this.length(box.y)}`,
      `${this.text('windowSize')} ${this.length(box.width)} \u00D7 ${this.length(box.height)}`,
      this.openedAt
        ? `${this.text('windowOpened')} ${this.formatDate(this.openedAt)}`
        : '',
    ]
      .filter(Boolean)
      .join('. ');
  }

  private baseline: WarWindowSnapshot | null = null;

  /** What changed since the last call, in words; empty when nothing did. */
  describeChanges(): string {
    const now = this.getState();
    const before = this.baseline;
    this.baseline = now;
    if (!before) return this.describe();
    const parts: string[] = [];
    if (before.windowState !== now.windowState || before.open !== now.open)
      parts.push(this.describe().split('. ')[0]!);
    const dx = now.x - before.x;
    const dy = now.y - before.y;
    if (dx || dy)
      parts.push(
        `${this.text('windowMoved')} ${this.length(dx)}, ${this.length(dy)}`,
      );
    if (before.width !== now.width || before.height !== now.height)
      parts.push(
        `${this.text('windowSize')} ${this.length(now.width)} \u00D7 ${this.length(now.height)}`,
      );
    return parts.join('. ');
  }

  /** The keys this window answers to, for help screens. */
  get keymap(): { keys: string; action: string }[] {
    const list = [{ keys: 'Alt+Enter', action: this.text('windowMaximize') }];
    if (this.keyboardMove)
      list.push(
        { keys: 'Ctrl+m', action: this.text('windowMove') },
        { keys: 'Ctrl+e', action: this.text('windowResize') },
      );
    if (this.modal || this.closeOnEscape)
      list.push({ keys: 'Escape', action: this.text('windowClose') });
    for (const [keys, command] of Object.entries(this.shortcuts))
      list.push({ keys, action: command });
    return list;
  }

  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private spoken: string[] = [];
  private announcement = '';

  /** Says something politely; messages arriving together are grouped. */
  announce(message: string): void {
    if (this.announceLevel === 'off' || !message) return;
    if (!this.spoken.includes(message)) this.spoken.push(message);
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => {
      this.announcement = this.spoken.splice(0).join('. ');
      this.requestUpdate();
    }, 150);
  }

  private get rtl(): boolean {
    const scoped = this.closest('[dir]')?.getAttribute('dir');
    return (
      (scoped === 'rtl' || scoped === 'ltr' ? scoped : this.i18n.direction) ===
      'rtl'
    );
  }

  /** The size of the space the window lives in. */
  area(): WarWindowSize {
    const parent = this.boundary === 'parent' ? this.parentElement : null;
    const view = this.ownerDocument.defaultView;
    return {
      width: parent?.clientWidth || view?.innerWidth || 1024,
      height: parent?.clientHeight || view?.innerHeight || 768,
    };
  }

  private limits(): WarWindowLimits {
    return {
      minWidth: this.minWidth,
      minHeight: this.minHeight,
      maxWidth: this.maxWidth,
      maxHeight: this.maxHeight,
    };
  }

  private origin(): { x: number; y: number } {
    const parent = this.boundary === 'parent' ? this.parentElement : null;
    const rect = parent?.getBoundingClientRect();
    return { x: rect?.left ?? 0, y: rect?.top ?? 0 };
  }

  private initialBounds(): WarWindowBounds {
    const stored = this.persistKey
      ? readStored<WarWindowBounds>(this.persistKey)
      : null;
    const area = this.area();
    if (stored && Number.isFinite(stored.x + stored.y + stored.width))
      return contain(stored, area, this.limits(), this.keepVisible);
    const width = resolveLength(this.width, area.width, 0, 360);
    const height = resolveLength(this.height, area.height, 0, 240);
    // Unplaced windows cascade so they do not fully cover one another.
    const offset = (windows.getWindows(true).length % 6) * 24;
    return contain(
      {
        x: resolveLength(
          this.x,
          area.width,
          width,
          (area.width - width) / 2 + offset,
        ),
        y: resolveLength(
          this.y,
          area.height,
          height,
          (area.height - height) / 3 + offset,
        ),
        width,
        height,
      },
      area,
      this.limits(),
      this.keepVisible,
    );
  }

  /** Bounds of the normal state, in pixels relative to the area. */
  getBounds(): WarWindowBounds {
    return { ...(this.bounds ?? this.initialBounds()) };
  }

  /** Applies bounds; non-numbers are ignored and limits always hold. */
  setBounds(
    next: Partial<WarWindowBounds>,
    cause: WarWindowCause = 'programmatic',
  ): boolean {
    const current = this.getBounds();
    const wanted = { ...current };
    for (const key of ['x', 'y', 'width', 'height'] as const) {
      const value = next[key];
      if (typeof value === 'number' && Number.isFinite(value))
        wanted[key] = value;
    }
    const result = this.fit(wanted);
    const moved = result.x !== current.x || result.y !== current.y;
    const resized =
      result.width !== current.width || result.height !== current.height;
    if (!moved && !resized) return false;
    if (this.controlled && cause === 'user') {
      this.emit<WarWindowChangeRequestDetail>('change-request', {
        bounds: result,
        cause,
      });
      return false;
    }
    if (this.history && !this.replaying) {
      this.past.push(current);
      if (this.past.length > this.historyLimit) this.past.shift();
      this.future = [];
    }
    this.bounds = result;
    this.applyBounds();
    if (cause === 'user') this.record(moved ? 'move' : 'resize');
    if (this.announceLevel === 'all')
      this.announce(this.describe().split('. ').slice(1, 3).join('. '));
    if (moved) this.emit<WarWindowBoundsDetail>('move', { ...result, cause });
    if (resized)
      this.emit<WarWindowBoundsDetail>('resize', { ...result, cause });
    this.persist();
    return true;
  }

  moveTo(x: number, y: number): boolean {
    this.toggleAttribute('data-animating', this.smooth);
    return this.setBounds({ x, y });
  }

  resizeTo(width: number, height: number): boolean {
    return this.setBounds({ width, height });
  }

  /** Applies a named size from `sizePresets`. */
  applyPreset(name: string): boolean {
    const preset = this.sizePresets[name];
    if (!preset) return false;
    const ratio = this.aspectRatio;
    return this.setBounds({
      width: preset.width,
      height: ratio > 0 ? preset.width / ratio : preset.height,
    });
  }

  /** Forgets the stored layout and returns to the declared position. */
  resetLayout(): void {
    if (this.persistKey) windowStorage()?.removeItem(this.persistKey);
    this.bounds = null;
    const key = this.persistKey;
    this.persistKey = '';
    this.bounds = this.initialBounds();
    this.persistKey = key;
    this.applyBounds();
  }

  getState(): WarWindowSnapshot {
    return {
      id: this.id,
      open: this.open,
      windowState: this.windowState,
      ...this.getBounds(),
    };
  }

  setState(snapshot: Partial<WarWindowSnapshot>): void {
    if (snapshot.open !== undefined) this.open = snapshot.open;
    this.setBounds(snapshot);
    if (snapshot.windowState) this.windowState = snapshot.windowState;
  }

  private persist(): void {
    if (this.persistKey && this.bounds)
      windowStorage()?.setItem(this.persistKey, JSON.stringify(this.bounds));
  }

  private lastLocale = '';

  private syncLocale(): void {
    const key = `${this.i18n.locale} ${this.rtl ? 'rtl' : 'ltr'}`;
    if (key === this.lastLocale) return;
    const first = !this.lastLocale;
    this.lastLocale = key;
    if (first) return;
    this.applyBounds();
    windows.changed();
    this.emit<WarWindowLocaleDetail>('locale-change', {
      locale: this.i18n.locale,
      direction: this.rtl ? 'rtl' : 'ltr',
    });
  }

  private fit(bounds: WarWindowBounds): WarWindowBounds {
    const box = this.limitArea;
    if (!box)
      return contain(bounds, this.area(), this.limits(), this.keepVisible);
    const inner = contain(
      { ...bounds, x: bounds.x - box.x, y: bounds.y - box.y },
      box,
      this.limits(),
      this.keepVisible,
    );
    return { ...inner, x: inner.x + box.x, y: inner.y + box.y };
  }

  /** Brings the window back inside after the area changed. */
  refit(): void {
    if (!this.shown || !this.bounds) return;
    this.applyBounds();
    if (this.dock) return this.layoutDock();
    this.setBounds(this.fit(this.bounds));
    this.applyBounds();
  }

  private applyBounds(): void {
    const sheet =
      this.sheetBelow > 0 &&
      (this.ownerDocument.defaultView?.innerWidth ?? 0) < this.sheetBelow;
    this.toggleAttribute('data-sheet', sheet);
    const box =
      sheet ||
      this.appliedState === 'maximized' ||
      this.appliedState === 'fullscreen'
        ? { x: 0, y: 0, ...this.area() }
        : this.bounds;
    if (!box) return;
    // `x` counts from the inline start, so right-to-left layouts mirror.
    const rtl = this.rtl;
    this.style.left = rtl ? 'auto' : `${box.x}px`;
    this.style.right = rtl ? `${box.x}px` : 'auto';
    this.style.top = `${box.y}px`;
    this.style.width = `${box.width}px`;
    this.style.height = this.collapsed ? 'auto' : `${box.height}px`;
    this.toggleAttribute('data-narrow', box.width < 240);
  }

  async show(cause: WarWindowCause = 'programmatic'): Promise<boolean> {
    return this.request(true, cause);
  }

  /** Closes unless a listener, a guard or `pinned` refuses. */
  async close(cause: WarWindowCause = 'programmatic'): Promise<boolean> {
    return this.request(false, cause);
  }

  private async request(
    next: boolean,
    cause: WarWindowCause,
    fromProperty = false,
  ): Promise<boolean> {
    if (next === this.shown || this.pending) return false;
    const refuse = (): boolean => {
      this.open = this.shown;
      return false;
    };
    if (!next && this.pinned && cause === 'user') return refuse();
    if (!next && cause !== 'parent' && cause !== 'limit') {
      if (this.beforeClose && !(await this.guard())) return refuse();
      if (this.dirty && !(await this.confirmDiscard())) return refuse();
    }
    if (next) {
      const twin = windows.existing(this);
      if (twin) {
        twin.restore();
        twin.focus();
        return refuse();
      }
    }
    const waits: Promise<unknown>[] = [];
    const allowed = this.emit<WarWindowLifecycleDetail>(
      next ? 'before-open' : 'before-close',
      { cause, waitUntil: (promise) => void waits.push(promise) },
      { cancelable: true },
    );
    if (!allowed) return refuse();
    if (waits.length) {
      this.pending = true;
      const ok = await Promise.all(waits).then(
        (values) => !values.includes(false),
        () => false,
      );
      this.pending = false;
      if (!ok) return refuse();
    }
    if (this.controlled && !fromProperty) {
      this.emit<WarWindowChangeRequestDetail>('change-request', {
        open: next,
        cause,
      });
      return false;
    }
    if (next && !windows.admit(this)) return refuse();
    if (next) this.present(cause);
    else this.dismiss(cause);
    return true;
  }

  private async guard(): Promise<boolean> {
    this.pending = true;
    try {
      return await this.beforeClose!();
    } catch (error) {
      this.fail(error);
      return false;
    } finally {
      this.pending = false;
    }
  }

  private answer: ((discard: boolean) => void) | null = null;

  private confirmDiscard(): Promise<boolean> {
    this.pending = true;
    this.asking = true;
    this.requestUpdate();
    return new Promise((resolve) => {
      this.answer = (discard) => {
        this.answer = null;
        this.asking = false;
        this.pending = false;
        if (discard) this.dirty = false;
        this.open = true;
        this.requestUpdate();
        resolve(discard);
      };
    });
  }

  /** Shows the error panel for this window only and reports `war-error`. */
  fail(error: unknown): void {
    this.failure = error;
    this.requestUpdate();
    this.emit<WarWindowErrorDetail>('error', { error });
  }

  /** Clears the badge-like attention state, or starts a limited flash. */
  flash(times = 3): void {
    clearTimeout(this.flashTimer);
    let left = Math.min(times, 10) * 2;
    const tick = (): void => {
      this.toggleAttribute('data-flash', left % 2 === 0 && left > 0);
      windows.changed();
      if (left-- > 0) this.flashTimer = setTimeout(tick, 400);
    };
    tick();
  }

  private readonly pause = (): void => clearTimeout(this.timer);

  private readonly resume = (): void => {
    clearTimeout(this.timer);
    if (this.timeout > 0 && this.shown)
      this.timer = setTimeout(() => void this.close('timeout'), this.timeout);
  };

  private record(name: string): void {
    this.stats[name] = (this.stats[name] ?? 0) + 1;
    this.emit<WarWindowInteractionDetail>('interaction', { name });
  }

  /** Local counters of what the user did; nothing is ever sent anywhere. */
  getStats(): Record<string, number> {
    return { ...this.stats };
  }

  resetStats(): void {
    this.stats = {};
  }

  private replaying = false;

  private replay(from: WarWindowBounds[], to: WarWindowBounds[]): boolean {
    const next = from.pop();
    if (!next) return false;
    to.push(this.getBounds());
    this.replaying = true;
    this.setBounds(next);
    this.replaying = false;
    return true;
  }

  /** Steps back one move or resize, or reopens a window closed by the user. */
  undo(): boolean {
    if (this.history && !this.shown) {
      void this.show();
      return true;
    }
    return this.replay(this.past, this.future);
  }

  redo(): boolean {
    return this.replay(this.future, this.past);
  }

  /** Moves the content into a real browser window; false when blocked. */
  popout(): boolean {
    const view = this.ownerDocument.defaultView;
    const box = this.getBounds();
    const popup = view?.open(
      '',
      '',
      `popup,width=${box.width},height=${box.height}`,
    );
    if (!popup) {
      this.emit<WarWindowLifecycleDetail>('popup-blocked', { cause: 'user' });
      return false;
    }
    this.popup = popup;
    popup.document.title = this.heading;
    const nodes = [...this.childNodes];
    popup.document.body.append(...nodes);
    this.setAttribute('data-popped', '');
    this.style.display = 'none';
    popup.addEventListener('pagehide', () => this.popin());
    return true;
  }

  popin(): void {
    const popup = this.popup;
    if (!popup) return;
    this.popup = null;
    this.append(...popup.document.body.childNodes);
    this.removeAttribute('data-popped');
    this.style.display = '';
    popup.close();
  }

  private writeUrl(open: boolean): void {
    const view = this.ownerDocument.defaultView;
    if (!this.syncUrl || !view) return;
    const names = view.location.hash.slice(1).split('&').filter(Boolean);
    const token = `window=${encodeURIComponent(this.syncUrl)}`;
    if (names.includes(token) === open) return;
    const next = open
      ? [...names, token]
      : names.filter((name) => name !== token);
    const url = `${view.location.pathname}${view.location.search}${
      next.length ? `#${next.join('&')}` : ''
    }`;
    // Opening adds a history entry, so Back closes the window.
    view.history[open ? 'pushState' : 'replaceState'](null, '', url);
  }

  private readUrl(): void {
    const view = this.ownerDocument.defaultView;
    if (!this.syncUrl || !view) return;
    const open = view.location.hash
      .slice(1)
      .split('&')
      .includes(`window=${encodeURIComponent(this.syncUrl)}`);
    if (open !== this.shown) void (open ? this.show() : this.close('route'));
  }

  private layoutDock(): void {
    const docked = windows
      .getWindows(true)
      .filter(
        (window) =>
          window.dock === this.dock &&
          window.parentElement === this.parentElement,
      );
    const area = this.area();
    let used = 8;
    for (const window of docked) {
      const box = window.getBounds();
      window.style.left = `${
        window.dock === 'start' ? used : area.width - used - box.width
      }px`;
      window.style.top = '';
      window.style.bottom = '0';
      used += box.width + 8;
    }
  }

  /** The address `src` is allowed to load, or `''`. */
  private get safeSrc(): string {
    if (!this.src) return '';
    try {
      const base = this.ownerDocument.baseURI;
      const url = new URL(this.src, base);
      if (this.src === 'about:blank') return this.src;
      if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
      const allowed = this.allowedOrigins.split(/\s+/).filter(Boolean);
      return url.origin === new URL(base).origin || allowed.includes(url.origin)
        ? url.href
        : '';
    } catch {
      return '';
    }
  }

  private present(cause: WarWindowCause): void {
    this.shown = true;
    this.open = true;
    this.openedAt = this.clock();
    this.everShown = true;
    this.returnFocus = this.ownerDocument.activeElement as HTMLElement | null;
    this.bounds ??= this.initialBounds();
    this.setAttribute('data-shown', '');
    this.syncState(cause);
    this.applyBounds();
    windows.shown(this);
    this.syncGroup();
    this.syncModal();
    this.syncVisibility();
    this.writeUrl(true);
    this.resume();
    this.animateIn();
    if (this.dock) this.layoutDock();
    this.frameLoading = !!this.safeSrc;
    this.requestUpdate();
    void this.load(cause);
    this.emit<WarWindowOpenChangeDetail>('open-change', { open: true, cause });
    this.announce(this.describe().split('. ')[0]!);
    this.emit<WarWindowLifecycleDetail>('open', { cause });
    void this.updateComplete.then(() => {
      if (this.shown && (this.modal || cause === 'user')) this.focus();
    });
  }

  private dismiss(cause: WarWindowCause): void {
    const had = this.contains(this.ownerDocument.activeElement);
    this.shown = false;
    this.open = false;
    this.removeAttribute('data-shown');
    this.release();
    windows.hidden(this);
    this.syncGroup();
    this.syncVisibility();
    if (this.unload) this.destroyContent();
    if (had) this.returnFocus?.focus();
    clearTimeout(this.timer);
    this.popin();
    if (cause !== 'route') this.writeUrl(false);
    if (cause === 'user') this.record('close');
    if (this.dock)
      windows
        .getWindows(true)
        .find((window) => window.dock === this.dock)
        ?.layoutDock();
    for (const child of windows.children(this)) void child.close('parent');
    this.syncParent();
    this.emit<WarWindowOpenChangeDetail>('open-change', {
      open: false,
      cause,
    });
    this.emit<WarWindowLifecycleDetail>('close', { cause });
  }

  private animateIn(): void {
    if (this.animation === 'none' || this.reducedMotion) return;
    const from =
      this.animation === 'scale'
        ? { opacity: 0, transform: 'scale(0.9)' }
        : { opacity: 0 };
    // Visual only: the window already takes input while it runs.
    this.animate?.([from, { opacity: 1, transform: 'none' }], {
      duration: 180,
      easing: 'ease-out',
    });
  }

  private async load(cause: WarWindowCause): Promise<void> {
    if (this.loadState === 'ready' || this.loadState === 'loading') return;
    const token = ++this.loadToken;
    const template =
      this.querySelector<HTMLTemplateElement>(':scope > template');
    if (template && !this.content.length) {
      const fragment = document.importNode(template.content, true);
      this.content = [...fragment.childNodes];
      this.append(fragment);
    }
    const waits: Promise<unknown>[] = [];
    this.emit<WarWindowLifecycleDetail>('content-load', {
      cause,
      waitUntil: (promise) => void waits.push(promise),
    });
    if (!waits.length) {
      this.loadState = 'ready';
      return;
    }
    this.loadState = 'loading';
    this.requestUpdate();
    const ok = await Promise.all(waits).then(
      () => true,
      () => false,
    );
    // Closing with `unload` cancels the load; its result is ignored.
    if (token !== this.loadToken) return;
    this.loadState = ok ? 'ready' : 'error';
    this.requestUpdate();
  }

  retry(): void {
    this.loadState = 'idle';
    void this.load('user');
  }

  private destroyContent(): void {
    this.loadToken += 1;
    this.loadState = 'idle';
    for (const node of this.content.splice(0))
      node.parentNode?.removeChild(node);
  }

  minimize(cause: WarWindowCause = 'programmatic'): void {
    this.changeState('minimized', cause);
  }

  maximize(cause: WarWindowCause = 'programmatic'): void {
    this.changeState('maximized', cause);
  }

  restore(cause: WarWindowCause = 'programmatic'): void {
    this.changeState('normal', cause);
  }

  /** Fills the screen, using the Fullscreen API where the browser allows it. */
  fullscreen(cause: WarWindowCause = 'programmatic'): void {
    this.changeState('fullscreen', cause);
    if (this.windowState === 'fullscreen')
      void this.requestFullscreen?.().catch(() => {});
  }

  private changeState(next: WarWindowState, cause: WarWindowCause): void {
    if (next === this.windowState) return;
    if (this.controlled && cause === 'user') {
      this.emit<WarWindowChangeRequestDetail>('change-request', {
        windowState: next,
        cause,
      });
      return;
    }
    this.windowState = next;
    this.syncState(cause);
  }

  private syncState(cause: WarWindowCause): void {
    const previous = this.appliedState;
    const current = this.windowState;
    this.setAttribute('data-window-state', current);
    if (previous === current) return;
    if (previous === 'normal' && this.bounds)
      this.restored = { ...this.bounds };
    if (current === 'normal' && this.restored) this.bounds = this.restored;
    if (previous === 'fullscreen' && this.ownerDocument.fullscreenElement)
      void this.ownerDocument.exitFullscreen?.().catch(() => {});
    this.appliedState = current;
    this.applyBounds();
    if (this.shown) {
      if (current === 'minimized') windows.front(this);
      else if (previous === 'minimized') windows.front(this);
      windows.changed();
    }
    this.syncVisibility();
    this.requestUpdate();
    this.announce(this.describe().split('. ')[0]!);
    this.emit<WarWindowStateDetail>('window-state-change', {
      previous,
      current,
      cause,
    });
  }

  private syncVisibility(): void {
    const visible =
      this.shown &&
      this.windowState !== 'minimized' &&
      !this.hasAttribute('data-tab-hidden') &&
      this.ownerDocument.visibilityState !== 'hidden';
    if (visible === this.visible) return;
    this.visible = visible;
    this.emit<WarWindowVisibilityDetail>('visibility-change', { visible });
  }

  override focus(options?: FocusOptions): void {
    windows.front(this);
    const target =
      this.querySelector<HTMLElement>(`[autofocus]`) ??
      this.querySelector<HTMLElement>(FOCUSABLE) ??
      this.renderRoot.querySelector<HTMLElement>('.frame');
    target?.focus(options);
  }

  bringToFront(): void {
    windows.front(this);
  }

  sendToBack(): void {
    windows.back(this);
  }

  bringForward(): void {
    windows.step(this, 1);
  }

  sendBackward(): void {
    windows.step(this, -1);
  }

  /** Whether this is the front window. */
  get active(): boolean {
    return this.isActive;
  }

  /** @internal Called by the window manager. */
  setActive(active: boolean): void {
    if (active === this.isActive) return;
    this.isActive = active;
    this.toggleAttribute('data-active', active);
    this.emit<WarWindowLifecycleDetail>(active ? 'activate' : 'deactivate', {
      cause: 'user',
    });
  }

  /** @internal Called by the window manager. */
  setLayerIndex(index: number): void {
    this.style.zIndex = String(index);
  }

  private readonly onActivate = (): void => {
    if (this.shown && !this.isActive) windows.front(this);
  };

  /** Makes everything outside a modal inert; a child blocks only its parent. */
  private syncModal(): void {
    if (!this.modal) return;
    const owner = this.parentId ? windows.get(this.parentId) : undefined;
    if (owner) {
      owner.inert = true;
      this.inerted.push(owner);
      return;
    }
    const chain: Element[] = [];
    for (
      let node = this.parentElement;
      node && node !== this.ownerDocument.body;
      node = node.parentElement
    )
      chain.push(node);
    // A contained modal blocks its container only.
    const nodes: Element[] =
      this.boundary === 'parent' ? [this] : [this, ...chain];
    for (const node of nodes) {
      for (const other of node.parentElement?.children ?? []) {
        if (other === node || other.hasAttribute('inert')) continue;
        other.setAttribute('inert', '');
        this.inerted.push(other);
      }
    }
  }

  private release(): void {
    for (const element of this.inerted.splice(0))
      element.removeAttribute('inert');
  }

  private syncParent(): void {
    const owner = this.parentId ? windows.get(this.parentId) : undefined;
    if (owner?.open) owner.focus();
  }

  /** Moves the window into another container, keeping its state. */
  transfer(to: Element): boolean {
    const from = this.parentElement;
    if (from === to) return false;
    const allowed = this.emit<WarWindowTransferDetail>(
      'transfer',
      { from, to },
      { cancelable: true },
    );
    if (!allowed) return false;
    this.transferring = true;
    to.append(this);
    this.transferring = false;
    this.syncModal();
    this.refit();
    return true;
  }

  /** Windows that share this window's `group`, this one included. */
  groupMembers(): WarWindow[] {
    if (!this.group) return [this];
    return windows
      .getWindows(true)
      .filter((window) => window.group === this.group);
  }

  /** Shows this window as the visible tab of its group. */
  select(): void {
    const members = this.groupMembers();
    const shown = members.find(
      (member) => !member.hasAttribute('data-tab-hidden'),
    );
    if (shown && shown !== this) this.setBounds(shown.getBounds());
    for (const member of members) {
      member.toggleAttribute('data-tab-hidden', member !== this);
      member.syncVisibility();
      member.requestUpdate();
    }
    windows.front(this);
  }

  /** Leaves the group and floats beside it. */
  detach(): void {
    const rest = this.groupMembers().filter((member) => member !== this);
    const bounds = this.getBounds();
    this.group = '';
    this.removeAttribute('data-tab-hidden');
    this.setBounds({ x: bounds.x + 32, y: bounds.y + 32 });
    rest[0]?.select();
    this.focus();
  }

  private syncGroup(): void {
    if (!this.group) return;
    if (this.shown) {
      this.select();
      return;
    }
    this.removeAttribute('data-tab-hidden');
    const rest = windows
      .getWindows(true)
      .filter((window) => window.group === this.group && window !== this);
    rest[0]?.select();
  }

  /** Enters keyboard move or resize mode. */
  startKeyboard(mode: 'move' | 'resize'): void {
    this.mode = mode;
    this.modeStart = this.getBounds();
    this.requestUpdate();
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLElement>('header')?.focus(),
    );
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return;
    const arrow = ARROWS[event.key];
    if (this.mode) {
      if (arrow) {
        event.preventDefault();
        const amount = this.step * (event.shiftKey ? 5 : 1);
        const box = this.getBounds();
        const dx = this.rtl ? -arrow[0] : arrow[0];
        const dy = arrow[1];
        this.setBounds(
          this.mode === 'move'
            ? { x: box.x + dx * amount, y: box.y + dy * amount }
            : {
                width: box.width + dx * amount,
                height: box.height + dy * amount,
              },
          'user',
        );
      } else if (event.key === 'Enter' || event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        if (event.key === 'Escape' && this.modeStart)
          this.setBounds(this.modeStart, 'user');
        this.mode = null;
        this.requestUpdate();
      }
      return;
    }
    if (
      this.keyboardMove &&
      (event.ctrlKey || event.metaKey) &&
      !event.altKey
    ) {
      const mode =
        event.key === 'm' ? 'move' : event.key === 'e' ? 'resize' : 0;
      if (mode) {
        event.preventDefault();
        this.startKeyboard(mode);
        return;
      }
    }
    const typing = (event.composedPath()[0] as Element).matches?.(
      'input,textarea,select,[contenteditable]',
    );
    const combo = `${event.ctrlKey ? 'Ctrl+' : ''}${event.altKey ? 'Alt+' : ''}${event.key}`;
    const command = typing ? undefined : this.shortcuts[combo];
    const redo = this.history && (event.ctrlKey || event.metaKey) && !typing;
    if (command) {
      event.preventDefault();
      this.run(command);
    } else if (redo && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
    } else if (event.altKey && event.key === 'Enter') {
      event.preventDefault();
      if (this.windowState === 'normal') this.maximize('user');
      else this.restore('user');
    } else if (event.key === 'Escape' && (this.modal || this.closeOnEscape)) {
      event.preventDefault();
      event.stopPropagation();
      void this.close('user');
    } else if (event.key === 'Tab' && this.modal) {
      this.trap(event);
    }
  };

  private run(command: WarWindowCommand): void {
    this.record(`shortcut-${command}`);
    if (command === 'close') void this.close('user');
    else if (command === 'minimize') this.minimize('user');
    else if (command === 'maximize') {
      if (this.windowState === 'maximized') this.restore('user');
      else this.maximize('user');
    } else if (command === 'move') this.startKeyboard('move');
    else if (command === 'next') windows.order().at(-1)?.focus();
  }

  private trap(event: KeyboardEvent): void {
    const items = [
      ...this.renderRoot.querySelectorAll<HTMLElement>('header button'),
      ...this.querySelectorAll<HTMLElement>(FOCUSABLE),
    ];
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;
    const current = event.composedPath()[0];
    if (event.shiftKey && current === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && current === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private others(): WarWindowBounds[] {
    return windows
      .getWindows(true)
      .filter(
        (window) =>
          window !== this &&
          window.windowState === 'normal' &&
          window.parentElement === this.parentElement,
      )
      .map((window) => window.getBounds());
  }

  private zoneList(): readonly WarWindowZone[] {
    if (!this.zones) return ALL_ZONES;
    return this.zones.split(/[\s,]+/) as WarWindowZone[];
  }

  private track(
    event: PointerEvent,
    move: (dx: number, dy: number, event: PointerEvent) => void,
    done: (event: PointerEvent) => void,
  ): void {
    event.preventDefault();
    this.removeAttribute('data-animating');
    const startX = event.clientX;
    const startY = event.clientY;
    const target = this.ownerDocument;
    const onMove = (next: PointerEvent): void =>
      move(next.clientX - startX, next.clientY - startY, next);
    const stop = (next: PointerEvent): void => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', stop);
      target.removeEventListener('pointercancel', stop);
      this.disposables.delete(cleanup);
      done(next);
    };
    const cleanup = (): void => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', stop);
      target.removeEventListener('pointercancel', stop);
    };
    this.disposables.add(cleanup);
    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', stop);
    target.addEventListener('pointercancel', stop);
  }

  private readonly onDragPointer = (event: PointerEvent): void => {
    if (this.noDrag || event.button > 0 || this.windowState === 'fullscreen')
      return;
    const path = event.composedPath().filter((n) => n instanceof Element);
    const inside = path.slice(0, path.indexOf(this) + 1);
    const matches = (selector: string): boolean =>
      !!selector && inside.some((node) => node.matches(selector));
    if (matches(this.cancel)) return;
    const onHeader = inside.some((node) => node.tagName === 'HEADER');
    if (this.handle ? !matches(this.handle) : !onHeader) return;
    let start = this.getBounds();
    let last = { x: 0, y: 0, vx: 0, vy: 0 };
    this.track(
      event,
      (physical, dy, move) => {
        const dx = this.rtl ? -physical : physical;
        if (this.windowState === 'maximized') {
          // Dragging a maximized window restores it under the pointer.
          if (Math.abs(dx) + Math.abs(dy) < 5) return;
          this.restore('user');
          const box = this.getBounds();
          const px = this.rtl ? this.area().width - move.clientX : move.clientX;
          start = { ...box, x: px - box.width / 2 - dx, y: -dy };
        }
        last = { x: dx, y: dy, vx: dx - last.x, vy: dy - last.y };
        const area = this.area();
        let next = { ...start, x: start.x + dx, y: start.y + dy };
        const snapped = snapMove(
          next,
          this.snapToWindows ? this.others() : [],
          this.grid,
          this.snapToWindows ? this.snapDistance : -1,
        );
        next = snapped.bounds;
        this.guides = snapped.guides;
        const origin = this.origin();
        const local = move.clientX - origin.x;
        const zone = this.snap
          ? zoneAt(
              this.rtl ? area.width - local : local,
              move.clientY - origin.y,
              area,
              this.snapDistance,
              this.zoneList(),
            )
          : null;
        this.previewBox = zone ? zoneBounds(zone, area) : null;
        this.setBounds(next, 'user');
        this.markDropTarget(move.clientX, move.clientY);
        this.requestUpdate();
      },
      () => {
        const snapTo = this.previewBox;
        this.previewBox = null;
        this.guides = [];
        this.requestUpdate();
        const target = this.dropContainer;
        this.markDropTarget(-1, -1);
        if (target && this.transfer(target)) return;
        if (snapTo) this.setBounds(snapTo, 'user');
        else if (this.inertia) this.glide(last.vx, last.vy);
      },
    );
  };

  private dropContainer: Element | null = null;

  private markDropTarget(x: number, y: number): void {
    const found = this.transferTo
      ? [...this.ownerDocument.querySelectorAll(this.transferTo)].find(
          (element) => {
            const rect = element.getBoundingClientRect();
            return (
              element !== this.parentElement &&
              x >= rect.left &&
              x <= rect.right &&
              y >= rect.top &&
              y <= rect.bottom
            );
          },
        )
      : undefined;
    if (found === this.dropContainer) return;
    this.dropContainer?.removeAttribute('data-war-window-drop');
    found?.setAttribute('data-war-window-drop', '');
    this.dropContainer = found ?? null;
  }

  private get reducedMotion(): boolean {
    if (this.motion !== 'auto') return this.motion === 'reduce';
    return !!this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
  }

  private glide(vx: number, vy: number): void {
    if (this.reducedMotion) return;
    const frame = (): void => {
      vx *= this.friction;
      vy *= this.friction;
      if (!this.shown || Math.abs(vx) + Math.abs(vy) < 1) return;
      const box = this.getBounds();
      if (this.setBounds({ x: box.x + vx, y: box.y + vy }, 'user'))
        this.scheduleFrame(frame);
    };
    this.scheduleFrame(frame);
  }

  private onGripPointer(edge: WarWindowEdge, event: PointerEvent): void {
    if (event.button > 0) return;
    event.stopPropagation();
    const start = this.getBounds();
    const rtl = this.rtl;
    const logical = rtl
      ? (edge.replace(/[ew]/, (c) => (c === 'e' ? 'w' : 'e')) as WarWindowEdge)
      : edge;
    this.track(
      event,
      (dx, dy) =>
        void this.setBounds(
          resizeBounds(
            start,
            logical,
            rtl ? -dx : dx,
            dy,
            this.limits(),
            this.aspectRatio,
          ),
          'user',
        ),
      () => {},
    );
  }

  private readonly onDragStart = (event: Event): void => {
    dragged = event.currentTarget as WarWindow;
  };

  private readonly onDragOver = (event: DragEvent): void => {
    if (!this.dropTarget) return;
    event.preventDefault();
    this.setAttribute('data-drop-over', '');
  };

  private readonly onDragLeave = (event: DragEvent): void => {
    if (!this.contains(event.relatedTarget as Node | null))
      this.removeAttribute('data-drop-over');
  };

  private readonly onDrop = (event: DragEvent): void => {
    if (!this.dropTarget) return;
    event.preventDefault();
    this.removeAttribute('data-drop-over');
    this.emit<WarWindowDropDetail>('drop', {
      data: event.dataTransfer?.getData('text/plain') ?? '',
      source: dragged,
      originalEvent: event,
    });
    dragged = null;
  };

  private readonly onFooterSlot = (event: Event): void => {
    const filled = (event.target as HTMLSlotElement).assignedNodes().length > 0;
    if (filled === this.footerFilled) return;
    this.footerFilled = filled;
    this.requestUpdate();
  };

  protected override firstUpdated(): void {
    this.readUrl();
    this.emit<WarWindowLifecycleDetail>('create', { cause: 'programmatic' });
  }

  protected override willUpdate(changed: PropertyValues): void {
    this.renderStart = performance.now();
    if (changed.has('windowState') && this.windowState !== this.appliedState)
      this.syncState('programmatic');
  }

  protected override updated(changed: PropertyValues): void {
    const took = performance.now() - this.renderStart;
    this.renders += 1;
    this.renderTime += took;
    if (took > this.renderBudget) this.slowRenders += 1;
    this.syncLocale();
    if (changed.has('writingMode')) this.style.writingMode = this.writingMode;
    if (changed.has('opacity') || changed.has('backgroundBlur')) {
      this.style.setProperty('--war-window-opacity', `${this.opacity * 100}%`);
      this.style.setProperty('--war-window-blur', `${this.backgroundBlur}px`);
    }
    if (changed.has('collapsed') && this.shown) this.applyBounds();
    // Wrappers may set `boundary` after `open`; fit the new area.
    if (changed.get('boundary') !== undefined) this.refit();
    if (changed.has('timeout') && this.shown) this.resume();
    if (changed.has('badge') || changed.has('heading')) windows.changed();
    if (changed.has('open') && this.open !== this.shown) {
      if (this.pending) return;
      void this.request(this.open, 'programmatic', true);
      return;
    }
    const moved = (['x', 'y', 'width', 'height'] as const).filter(
      (key) => changed.has(key) && changed.get(key) !== undefined,
    );
    if (moved.length && this.bounds) {
      const area = this.area();
      const next: Partial<WarWindowBounds> = {};
      for (const key of moved) {
        const horizontal = key === 'x' || key === 'width';
        next[key] = resolveLength(
          this[key],
          horizontal ? area.width : area.height,
          horizontal ? this.bounds.width : this.bounds.height,
          this.bounds[key],
        );
      }
      this.setBounds(next);
    }
  }

  private button(name: string, label: string, glyph: string, run: () => void) {
    return html`<button
      type="button"
      part="button ${name}-button"
      aria-label=${label}
      title=${label}
      @click=${run}
    >
      <span aria-hidden="true">${glyph}</span>
    </button>`;
  }

  private controls() {
    const t = (key: string): string => this.text(key);
    const state = this.windowState;
    return this.buttons.split(/\s+/).map((name) => {
      if (name === 'minimize')
        return this.button(name, t('windowMinimize'), '–', () =>
          this.minimize('user'),
        );
      if (name === 'maximize')
        return state === 'maximized'
          ? this.button(name, t('windowRestore'), '❐', () =>
              this.restore('user'),
            )
          : this.button(name, t('windowMaximize'), '□', () =>
              this.maximize('user'),
            );
      if (name === 'fullscreen')
        return this.button(name, t('windowFullscreen'), '⛶', () =>
          state === 'fullscreen'
            ? this.restore('user')
            : this.fullscreen('user'),
        );
      if (name === 'move')
        return this.button(name, t('windowMove'), '✥', () =>
          this.startKeyboard('move'),
        );
      if (name === 'resize')
        return this.button(name, t('windowResize'), '⤡', () =>
          this.startKeyboard('resize'),
        );
      if (name === 'close' && !this.pinned)
        return this.button(
          name,
          t('windowClose'),
          '✕',
          () => void this.close('user'),
        );
      return nothing;
    });
  }

  private frame() {
    if (!this.src || !this.shown) return nothing;
    const src = this.safeSrc;
    if (!src || this.frameError)
      return html`<div class="status" role="alert">
        ${this.text('windowFrameError')}
      </div>`;
    return html`${
        this.frameLoading
          ? html`<div class="status" role="status">
              ${this.text('windowLoading')}
            </div>`
          : nothing
      }
      <iframe
        part="iframe"
        title=${this.heading || this.text('windowLabel')}
        sandbox=${this.sandbox}
        src=${src}
        @load=${() => {
          this.frameLoading = false;
          this.requestUpdate();
          this.emit<WarWindowLifecycleDetail>('frame-load', { cause: 'load' });
        }}
        @error=${() => {
          this.frameError = true;
          this.requestUpdate();
        }}
      ></iframe>`;
  }

  private tabs() {
    const members = this.groupMembers();
    if (members.length < 2) return nothing;
    return html`<div
      class="tabs"
      role="tablist"
      aria-label=${this.text('windowTabs')}
    >
      ${members.map(
        (member) =>
          html`<button
            type="button"
            role="tab"
            aria-selected=${member === this ? 'true' : 'false'}
            @click=${() => member.select()}
            @dblclick=${() => member.detach()}
          >
            ${member.heading || member.id}
          </button>`,
      )}
      ${this.button('detach', this.text('windowDetach'), '↗', () =>
        this.detach(),
      )}
    </div>`;
  }

  private overlay() {
    const origin = this.origin();
    const area = this.area();
    const rtl = this.rtl;
    // `styleMap` writes through the CSSOM, which strict style policies allow.
    const place = (box: WarWindowBounds) =>
      styleMap({
        left: `${origin.x + (rtl ? area.width - box.x - box.width : box.x)}px`,
        top: `${origin.y + box.y}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
      });
    return html`${
      this.previewBox
        ? html`<div
            class="preview"
            part="snap-preview"
            style=${place(this.previewBox)}
          ></div>`
        : nothing
    }
    ${this.guides.map(
      (guide) =>
        html`<div
          class="guide"
          part="guide"
          style=${place(
            guide.axis === 'x'
              ? { x: guide.at, y: 0, width: 1, height: area.height }
              : { x: 0, y: guide.at, width: area.width, height: 1 },
          )}
        ></div>`,
    )}`;
  }

  override render() {
    // Windows never opened create no chrome, so hundreds of them stay cheap.
    if (!this.everShown) return nothing;
    const id = (part: string) =>
      this.testHooks ? `war-window-${part}` : nothing;
    const name = this.label || this.heading || this.text('windowLabel');
    return html`${
        this.modal
          ? html`<div class="backdrop" part="backdrop"></div>`
          : nothing
      }
      <div
        class="frame"
        part="frame"
        data-testid=${id('frame')}
        role="dialog"
        tabindex="-1"
        aria-label=${name}
        aria-describedby="description"
        aria-modal=${this.modal ? 'true' : nothing}
        @pointerdown=${this.onDragPointer}
      >
        <header
          part="header"
          data-testid=${id('header')}
          tabindex=${this.keyboardMove || this.mode ? '0' : nothing}
          @dblclick=${(event: Event) => {
            if (
              !this.buttons.includes('maximize') ||
              (event.composedPath()[0] as Element).closest('button')
            )
              return;
            if (this.windowState === 'maximized') this.restore('user');
            else this.maximize('user');
          }}
        >
          <slot name="icon">
            ${
              this.icon
                ? html`<span aria-hidden="true">${this.icon}</span>`
                : nothing
            }
          </slot>
          <div class="titles">
            <slot name="header">
              <div class="heading" part="heading" title=${this.heading}>
                <bdi>${this.heading}</bdi>
              </div>
              ${
                this.subtitle
                  ? html`<div class="subtitle" part="subtitle">
                      ${this.subtitle}
                    </div>`
                  : nothing
              }
            </slot>
          </div>
          ${
            this.badge
              ? html`<span class="badge" part="badge">${this.badge}</span>`
              : nothing
          }
          ${
            this.dirty
              ? html`<span class="badge" part="dirty" title="*">*</span>`
              : nothing
          }
          <div class="actions" part="actions">
            <slot name="actions"></slot>
          </div>
          ${this.controls()}
        </header>
        ${this.tabs()}
        ${
          this.mode
            ? html`<div class="hint" role="status">
                ${this.text(
                  this.mode === 'move' ? 'windowMoveHint' : 'windowResizeHint',
                )}
              </div>`
            : nothing
        }
        ${
          this.asking
            ? html`<div class="ask" role="alertdialog" aria-label=${name}>
                <span>${this.dirtyMessage || this.text('windowDiscard')}</span>
                <button type="button" @click=${() => this.answer?.(true)}>
                  ${this.text('windowDiscardYes')}
                </button>
                <button type="button" @click=${() => this.answer?.(false)}>
                  ${this.text('windowKeep')}
                </button>
              </div>`
            : nothing
        }
        <div
          class="body"
          part="body"
          data-testid=${id('body')}
          role="group"
          aria-label=${name}
        >
          ${
            this.busy
              ? html`<div class="busy" part="busy" role="status">
                  <progress></progress>
                  <span>${this.busyMessage || this.text('windowLoading')}</span>
                  <button
                    type="button"
                    @click=${() => {
                      this.busy = false;
                      this.emit<WarWindowLifecycleDetail>('busy-cancel', {
                        cause: 'user',
                      });
                    }}
                  >
                    ${this.text('windowCancel')}
                  </button>
                </div>`
              : nothing
          }
          ${
            this.loadState === 'loading'
              ? html`<div class="status" role="status">
                  ${this.text('windowLoading')}
                </div>`
              : this.loadState === 'error'
                ? html`<div class="status" role="alert">
                    ${this.text('windowLoadError')}
                    <button type="button" @click=${() => this.retry()}>
                      ${this.text('windowRetry')}
                    </button>
                  </div>`
                : nothing
          }
          ${
            this.failure
              ? html`<div class="status" role="alert">
                  ${this.text('windowError')}
                  <button
                    type="button"
                    @click=${() => {
                      this.failure = null;
                      this.requestUpdate();
                      this.emit<WarWindowLifecycleDetail>('retry', {
                        cause: 'user',
                      });
                    }}
                  >
                    ${this.text('windowRetry')}
                  </button>
                </div>`
              : nothing
          }
          ${this.frame()}
          <slot ?hidden=${!!this.failure}>
            <slot name="empty"></slot>
          </slot>
        </div>
        <footer part="footer" class=${this.footerFilled ? 'filled' : ''}>
          <slot name="footer" @slotchange=${this.onFooterSlot}></slot>
        </footer>
      </div>
      ${
        this.resizable && this.windowState === 'normal' && !this.collapsed
          ? EDGES.map(
              (edge) =>
                html`<div
                  class="grip ${edge}"
                  part="grip"
                  data-edge=${edge}
                  @pointerdown=${(event: PointerEvent) =>
                    this.onGripPointer(edge, event)}
                ></div>`,
            )
          : nothing
      }
      <div
        id="description"
        part="text-alternative"
        class=${this.textAlternative === 'visible' ? 'alt' : 'sr'}
        ?hidden=${this.textAlternative === 'none' || !this.shown}
      >
        ${this.description} ${this.shown ? this.describe() : ''}
      </div>
      <div class="sr" role="status" aria-live="polite">
        ${this.announcement}
      </div>
      ${
        this.diagnosticsPanel
          ? html`<pre part="diagnostics" class="alt">
${JSON.stringify(this.diagnostics())}</pre>`
          : nothing
      }
      ${this.overlay()}`;
  }
}

defineWarElement('window', WarWindow);

declare global {
  interface HTMLElementTagNameMap {
    'war-window': WarWindow;
  }
}
