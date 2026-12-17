import { nothing, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarWindowBounds, WarWindowEdge, WarWindowGuide, WarWindowLimits, WarWindowSize, WarWindowZone } from './window-geometry.js';
import { windows } from './window-manager.js';
import { en as windowEnglish } from '@warlockcode/warui-core/i18n/messages/window';
import { registerMessages } from '../../base/messages.js';
import { windowCoreStyles } from './window-core-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { WarWindowState, WarWindowLayer, WarWindowCause, WarWindowArea, WarWindowSnapshot, WarWindowLifecycleDetail, WarWindowOpenChangeDetail, WarWindowBoundsDetail, WarWindowStateDetail, WarWindowChangeRequestDetail, WarWindowVisibilityDetail, WarWindowTransferDetail, WarWindowLocaleDetail, WarWindowCommand, WarWindowErrorDetail, WarWindowInteractionDetail } from './window-types.js';
import { PRESETS } from './window-constants.js';

import { getWindowHost } from './window-host.js';
import { text, formatNumber, formatDate, length, plural, describe, describeChanges, announce, rtl, syncLocale, reducedMotion } from './window-locale.js';
import { area, limits, origin, initialBounds, getBounds, setBounds, moveTo, resizeTo, applyPreset, resetLayout, fit, refit, applyBounds, layoutDock } from './window-bounds.js';
import { holdUpdates, releaseUpdates, diagnostics, getState, setState, persist, record, getStats, resetStats, replay, undo, redo, writeUrl, readUrl } from './window-state.js';
import { show, close, request, guard, confirmDiscard, fail, flash, resume, popout, popin, safeSrc, present, dismiss, animateIn, load, retry, destroyContent, onFooterSlot } from './window-visibility.js';
import { minimize, maximize, restore, fullscreen, changeState, syncState, syncVisibility, focus, bringToFront, sendToBack, bringForward, sendBackward, active, setActive, setLayerIndex, onActivate, syncModal, release, syncParent, transfer, groupMembers, select, detach, syncGroup } from './window-stacking.js';
import { keymap, startKeyboard, onKeydown, run, trap } from './window-keyboard.js';
import { others, zoneList, track, onDragPointer, markDropTarget, glide, onGripPointer, onDragStart, onDragOver, onDragLeave, onDrop } from './window-drag.js';
import { firstUpdated, willUpdate, updated } from './window-lifecycle.js';
import { button, controls, render } from './window-render.js';

export type { WarWindowState, WarWindowLayer, WarWindowCause, WarWindowArea, WarWindowSnapshot, WarWindowTemplate, WarWindowLifecycleDetail, WarWindowOpenChangeDetail, WarWindowBoundsDetail, WarWindowStateDetail, WarWindowChangeRequestDetail, WarWindowVisibilityDetail, WarWindowTransferDetail, WarWindowLocaleDetail, WarWindowCommand, WarWindowErrorDetail, WarWindowInteractionDetail } from './window-types.js';

registerMessages('window', 'en', windowEnglish);

export interface WarWindowDropDetail {
  data: string;
  source: WarWindow | null;
  originalEvent: DragEvent;
}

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
  static override styles = [WarElement.styles, windowCoreStyles];

  /** Loaded when one of their properties is set; `window/full` loads all. */
  static override features = defineFeatures({
    iframe: {
      props: { src: '', sandbox: '' },
      load: () => import('./features/iframe.js'),
    },
    tabs: {
      props: { group: '' },
      load: () => import('./features/tabs.js'),
    },
    snapOverlay: {
      props: {
        snap: false,
        inertia: false,
        friction: 0.9,
      },
      load: () => import('./features/snap-overlay.js'),
    },
    status: {
      props: {
        busy: false,
        busyMessage: '',
        dirty: false,
        dirtyMessage: '',
        diagnosticsPanel: false,
        badge: '',
        frameless: false,
        density: 'normal',
        grips: false,
      },
      load: () => import('./features/status.js'),
    },
    drop: {
      props: { dropTarget: false },
      load: () => import('./features/drop.js'),
    },
  });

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
  holdUpdates(): void { holdUpdates(getWindowHost(this)); }

  releaseUpdates(): void { releaseUpdates(getWindowHost(this)); }

  protected override async scheduleUpdate(): Promise<void> {
    if (this.holding)
      await new Promise<void>((resolve) => (this.held = resolve));
    void super.scheduleUpdate();
  }

  /** Local timings and warnings; nothing leaves the page. */
  diagnostics(): { renders: number; averageRenderMs: number; slowRenders: number; renderBudget: number; openWindows: number; } { return diagnostics(getWindowHost(this)); }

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
  text(key: string): string { return text(getWindowHost(this), key); }

  /** Formats a number in the window's locale and numbering system. */
  formatNumber(value: number, options = this.numberFormat): string { return formatNumber(getWindowHost(this), value, options); }

  formatDate(date: Date): string { return formatDate(getWindowHost(this), date); }

  private length(px: number): string { return length(getWindowHost(this), px); }

  /** A "{count}" template chosen by the locale's plural category. */
  plural(count: number, forms: Partial<Record<Intl.LDMLPluralRule, string>>) { return plural(getWindowHost(this), count, forms); }

  /** Name, state, position and size as one sentence. */
  describe(): string { return describe(getWindowHost(this)); }

  private baseline: WarWindowSnapshot | null = null;

  /** What changed since the last call, in words; empty when nothing did. */
  describeChanges(): string { return describeChanges(getWindowHost(this)); }

  /** The keys this window answers to, for help screens. */
  get keymap(): { keys: string; action: string }[] { return keymap(getWindowHost(this)); }

  private announceTimer: ReturnType<typeof setTimeout> | undefined;

  private spoken: string[] = [];

  private announcement = '';

  /** Says something politely; messages arriving together are grouped. */
  announce(message: string): void { announce(getWindowHost(this), message); }

  private get rtl(): boolean { return rtl(getWindowHost(this)); }

  /** The size of the space the window lives in. */
  area(): WarWindowSize { return area(getWindowHost(this)); }

  private limits(): WarWindowLimits { return limits(getWindowHost(this)); }

  private origin(): { x: number; y: number } { return origin(getWindowHost(this)); }

  private initialBounds(): WarWindowBounds { return initialBounds(getWindowHost(this)); }

  /** Bounds of the normal state, in pixels relative to the area. */
  getBounds(): WarWindowBounds { return getBounds(getWindowHost(this)); }

  /** Applies bounds; non-numbers are ignored and limits always hold. */
  setBounds(next: Partial<WarWindowBounds>, cause: WarWindowCause = 'programmatic',): boolean { return setBounds(getWindowHost(this), next, cause); }

  moveTo(x: number, y: number): boolean { return moveTo(getWindowHost(this), x, y); }

  resizeTo(width: number, height: number): boolean { return resizeTo(getWindowHost(this), width, height); }

  /** Applies a named size from `sizePresets`. */
  applyPreset(name: string): boolean { return applyPreset(getWindowHost(this), name); }

  /** Forgets the stored layout and returns to the declared position. */
  resetLayout(): void { resetLayout(getWindowHost(this)); }

  getState(): WarWindowSnapshot { return getState(getWindowHost(this)); }

  setState(snapshot: Partial<WarWindowSnapshot>): void { setState(getWindowHost(this), snapshot); }

  private persist(): void { persist(getWindowHost(this)); }

  private lastLocale = '';

  private syncLocale(): void { syncLocale(getWindowHost(this)); }

  private fit(bounds: WarWindowBounds): WarWindowBounds { return fit(getWindowHost(this), bounds); }

  /** Brings the window back inside after the area changed. */
  refit(): void { refit(getWindowHost(this)); }

  private applyBounds(): void { applyBounds(getWindowHost(this)); }

  async show(cause: WarWindowCause = 'programmatic'): Promise<boolean> { return show(getWindowHost(this), cause); }

  /** Closes unless a listener, a guard or `pinned` refuses. */
  async close(cause: WarWindowCause = 'programmatic'): Promise<boolean> { return close(getWindowHost(this), cause); }

  private async request(next: boolean, cause: WarWindowCause, fromProperty = false,): Promise<boolean> { return request(getWindowHost(this), next, cause, fromProperty); }

  private async guard(): Promise<boolean> { return guard(getWindowHost(this)); }

  private answer: ((discard: boolean) => void) | null = null;

  private confirmDiscard(): Promise<boolean> { return confirmDiscard(getWindowHost(this)); }

  /** Shows the error panel for this window only and reports `war-error`. */
  fail(error: unknown): void { fail(getWindowHost(this), error); }

  /** Clears the badge-like attention state, or starts a limited flash. */
  flash(times = 3): void { flash(getWindowHost(this), times); }

  private readonly pause = (): void => clearTimeout(this.timer);

  private readonly resume = (): void => resume(getWindowHost(this));

  private record(name: string): void { record(getWindowHost(this), name); }

  /** Local counters of what the user did; nothing is ever sent anywhere. */
  getStats(): Record<string, number> { return getStats(getWindowHost(this)); }

  resetStats(): void { resetStats(getWindowHost(this)); }

  private replaying = false;

  private replay(from: WarWindowBounds[], to: WarWindowBounds[]): boolean { return replay(getWindowHost(this), from, to); }

  /** Steps back one move or resize, or reopens a window closed by the user. */
  undo(): boolean { return undo(getWindowHost(this)); }

  redo(): boolean { return redo(getWindowHost(this)); }

  /** Moves the content into a real browser window; false when blocked. */
  popout(): boolean { return popout(getWindowHost(this)); }

  popin(): void { popin(getWindowHost(this)); }

  private writeUrl(open: boolean): void { writeUrl(getWindowHost(this), open); }

  private readUrl(): void { readUrl(getWindowHost(this)); }

  private layoutDock(): void { layoutDock(getWindowHost(this)); }

  /** The address `src` is allowed to load, or `''`. */
  private get safeSrc(): string { return safeSrc(getWindowHost(this)); }

  private present(cause: WarWindowCause): void { present(getWindowHost(this), cause); }

  private dismiss(cause: WarWindowCause): void { dismiss(getWindowHost(this), cause); }

  private animateIn(): void { animateIn(getWindowHost(this)); }

  private async load(cause: WarWindowCause): Promise<void> { return load(getWindowHost(this), cause); }

  retry(): void { retry(getWindowHost(this)); }

  private destroyContent(): void { destroyContent(getWindowHost(this)); }

  minimize(cause: WarWindowCause = 'programmatic'): void { minimize(getWindowHost(this), cause); }

  maximize(cause: WarWindowCause = 'programmatic'): void { maximize(getWindowHost(this), cause); }

  restore(cause: WarWindowCause = 'programmatic'): void { restore(getWindowHost(this), cause); }

  /** Fills the screen, using the Fullscreen API where the browser allows it. */
  fullscreen(cause: WarWindowCause = 'programmatic'): void { fullscreen(getWindowHost(this), cause); }

  private changeState(next: WarWindowState, cause: WarWindowCause): void { changeState(getWindowHost(this), next, cause); }

  private syncState(cause: WarWindowCause): void { syncState(getWindowHost(this), cause); }

  private syncVisibility(): void { syncVisibility(getWindowHost(this)); }

  override focus(options?: FocusOptions): void { focus(getWindowHost(this), options); }

  bringToFront(): void { bringToFront(getWindowHost(this)); }

  sendToBack(): void { sendToBack(getWindowHost(this)); }

  bringForward(): void { bringForward(getWindowHost(this)); }

  sendBackward(): void { sendBackward(getWindowHost(this)); }

  /** Whether this is the front window. */
  get active(): boolean { return active(getWindowHost(this)); }

  /** @internal Called by the window manager. */
  setActive(active: boolean): void { setActive(getWindowHost(this), active); }

  /** @internal Called by the window manager. */
  setLayerIndex(index: number): void { setLayerIndex(getWindowHost(this), index); }

  private readonly onActivate = (): void => onActivate(getWindowHost(this));

  /** Makes everything outside a modal inert; a child blocks only its parent. */
  private syncModal(): void { syncModal(getWindowHost(this)); }

  private release(): void { release(getWindowHost(this)); }

  private syncParent(): void { syncParent(getWindowHost(this)); }

  /** Moves the window into another container, keeping its state. */
  transfer(to: Element): boolean { return transfer(getWindowHost(this), to); }

  /** Windows that share this window's `group`, this one included. */
  groupMembers(): WarWindow[] { return groupMembers(getWindowHost(this)); }

  /** Shows this window as the visible tab of its group. */
  select(): void { select(getWindowHost(this)); }

  /** Leaves the group and floats beside it. */
  detach(): void { detach(getWindowHost(this)); }

  private syncGroup(): void { syncGroup(getWindowHost(this)); }

  /** Enters keyboard move or resize mode. */
  startKeyboard(mode: 'move' | 'resize'): void { startKeyboard(getWindowHost(this), mode); }

  private readonly onKeydown = (event: KeyboardEvent): void => onKeydown(getWindowHost(this), event);

  private run(command: WarWindowCommand): void { run(getWindowHost(this), command); }

  private trap(event: KeyboardEvent): void { trap(getWindowHost(this), event); }

  private others(): WarWindowBounds[] { return others(getWindowHost(this)); }

  private zoneList(): readonly WarWindowZone[] { return zoneList(getWindowHost(this)); }

  private track(event: PointerEvent, move: (dx: number, dy: number, event: PointerEvent) => void, done: (event: PointerEvent) => void,): void { track(getWindowHost(this), event, move, done); }

  private readonly onDragPointer = (event: PointerEvent): void => onDragPointer(getWindowHost(this), event);

  private dropContainer: Element | null = null;

  private markDropTarget(x: number, y: number): void { markDropTarget(getWindowHost(this), x, y); }

  private get reducedMotion(): boolean { return reducedMotion(getWindowHost(this)); }

  private glide(vx: number, vy: number): void { glide(getWindowHost(this), vx, vy); }

  private onGripPointer(edge: WarWindowEdge, event: PointerEvent): void { onGripPointer(getWindowHost(this), edge, event); }

  private readonly onDragStart = (event: Event): void => onDragStart(getWindowHost(this), event);

  private readonly onDragOver = (event: DragEvent): void => onDragOver(getWindowHost(this), event);

  private readonly onDragLeave = (event: DragEvent): void => onDragLeave(getWindowHost(this), event);

  private readonly onDrop = (event: DragEvent): void => onDrop(getWindowHost(this), event);

  private readonly onFooterSlot = (event: Event): void => onFooterSlot(getWindowHost(this), event);

  protected override firstUpdated(): void { firstUpdated(getWindowHost(this)); }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getWindowHost(this), changed); }

  protected override updated(changed: PropertyValues): void { updated(getWindowHost(this), changed); }

  private button(name: string, label: string, glyph: string, run: () => void) { return button(getWindowHost(this), name, label, glyph, run); }

  private controls() { return controls(getWindowHost(this)); }

  override render() { return render(getWindowHost(this)); }
}

defineWarElement('window', WarWindow);

declare global {
  interface HTMLElementTagNameMap {
    'war-window': WarWindow;
  }
}
