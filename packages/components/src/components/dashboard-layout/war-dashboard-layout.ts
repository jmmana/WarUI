import {
  html,
  LitElement,
  nothing,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import {
  dashboardCanStartDrag,
  dashboardDragThresholdPassed,
  dashboardLockAxis,
  dashboardPointerTypeAllowed,
  dashboardValidateDrop,
} from '@warlockcode/warui-core/dashboard/drag-policy';
import {
  computeGeometry,
  snapToCell,
  itemPixelRect,
  containerHeight,
  type GridGeometry,
} from '@warlockcode/warui-core/dashboard/grid-geometry';
import {
  constrainSize,
  type SizeConstraints,
} from '@warlockcode/warui-core/dashboard/layout-normalize';
import {
  createBreakpointTracker,
  defaultBreakpoints,
} from '@warlockcode/warui-core/dashboard/breakpoints';
import {
  moveLayoutItem,
  resizeLayoutItem,
  type CollisionConfig,
  type LayoutItem,
} from '@warlockcode/warui-core/dashboard/collision-modes';
import { reflowLayout, type ReflowStrategy } from '@warlockcode/warui-core/dashboard/layout-reflow';
import { resolveLayout } from '@warlockcode/warui-core/dashboard/layout-resolve';
import {
  dashboardBodyOverflow,
  dashboardChromeParts,
  dashboardHeaderModel,
  dashboardSplitActions,
  type DashboardChrome,
  type DashboardHeaderAction,
} from '@warlockcode/warui-core/dashboard/panel-definitions';
import { en as dashboardLayoutMessages } from '@warlockcode/warui-core/i18n/messages/dashboard-layout';
import { registerMessages } from '../../base/messages.js';

registerMessages('dashboard-layout', 'en', dashboardLayoutMessages);

export type WarDashboardBreakpoint = (typeof defaultBreakpoints)[number];
export type WarDashboardReflowStrategy = ReflowStrategy;
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { dashboardStyles } from './dashboard-styles.js';

export interface DashboardItem extends LayoutItem, SizeConstraints {
  title?: string;
  icon?: string;
  subtitle?: string;
  chrome?: DashboardChrome;
  actions?: readonly DashboardHeaderAction[];
  /** Body overflow policy: scroll (default), hidden, visible or auto. */
  bodyOverflow?: string;
  content?: string;
  /** Breakpoint names where the panel shows; absent means everywhere. */
  visibleAt?: string[];
  hiddenAt?: string[];
  stackPriority?: number;
  stackHeight?: number;
  locked?: boolean;
  draggable?: boolean;
  resizable?: boolean;
  description?: string;
  /** Size limits that replace the base ones at a breakpoint. */
  constraints?: Record<string, SizeConstraints>;
  /** Per panel token overrides, for example `--war-dash-tile-accent`. */
  tokens?: Record<string, string>;
  /** True when the position came from derivation, not from a stored layout. */
  derived?: boolean;
}

export type ChangeReason =
  'drag' | 'resize' | 'keyboard' | 'api' | 'breakpoint' | 'add' | 'remove';

export interface DashboardChange {
  layout: DashboardItem[];
  reason: ChangeReason;
  phase: 'preview' | 'commit' | 'cancel';
  breakpoint: string;
  id?: string;
}

interface View {
  bp: WarDashboardBreakpoint;
  columns: number;
  rowHeight: number;
  gap: number;
  stacked: boolean;
  items: DashboardItem[];
  hidden: DashboardItem[];
  geometry: GridGeometry;
}

export interface DashboardDragOptions {
  handle?: string;
  cancel?: string;
  pointerTypes?: string[];
  threshold?: number;
  axis?: 'x' | 'y' | 'none';
  canDrop?: (ctx: { id: string; x: number; y: number }) => boolean;
}

interface Drag {
  id: string;
  mode: 'move' | 'resize';
  keyboard: boolean;
  origin: DashboardItem;
  startX: number;
  startY: number;
  preview: DashboardItem[];
  invalid: boolean;
  target: { x: number; y: number; w: number; h: number };
}

const pick = <T>(
  value: T | Record<string, T>,
  name: string,
  order: string[],
  fallback: T,
): T => {
  if (typeof value !== 'object' || value === null) return value;
  const map = value as Record<string, T>;
  for (let i = order.indexOf(name); i >= 0; i--) {
    const key = order[i] as string;
    if (key in map) return map[key] as T;
  }
  return fallback;
};

const stripDerived = (item: DashboardItem): DashboardItem => {
  const copy = { ...item };
  delete copy.derived;
  return copy;
};

const num = (value: string | null): number | undefined => {
  if (value === null || value.trim() === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : undefined;
};

/**
 * @tag war-dashboard-widget
 *
 * A panel of a dashboard, declared in markup. The attributes give its place on
 * the grid and the children are its content.
 */
export class WarDashboardWidget extends LitElement {
  static readonly suffix = 'dashboard-widget';
  static observedAttributes = [
    'widget-id',
    'x',
    'y',
    'w',
    'h',
    'heading',
    'static',
    'locked',
    'min-w',
    'max-w',
    'min-h',
    'max-h',
    'visible-at',
    'hidden-at',
    'stack-priority',
  ];

  /** The panel this element declares. */
  get item(): DashboardItem {
    const read = (name: string) => num(this.getAttribute(name));
    const list = (name: string) =>
      this.getAttribute(name)
        ?.split(/[\s,]+/)
        .filter(Boolean);
    const item: DashboardItem = {
      id: this.getAttribute('widget-id') ?? this.id,
      x: Math.max(0, read('x') ?? 0),
      y: Math.max(0, read('y') ?? 0),
      w: Math.max(1, read('w') ?? 3),
      h: Math.max(1, read('h') ?? 2),
      title: this.getAttribute('heading') ?? undefined,
      static: this.hasAttribute('static') || undefined,
      locked: this.hasAttribute('locked') || undefined,
      minW: read('min-w'),
      maxW: read('max-w'),
      minH: read('min-h'),
      maxH: read('max-h'),
      visibleAt: list('visible-at'),
      hiddenAt: list('hidden-at'),
      stackPriority: read('stack-priority'),
    };
    for (const key of Object.keys(item) as (keyof DashboardItem)[])
      if (item[key] === undefined) delete item[key];
    return item;
  }

  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  override attributeChangedCallback(): void {
    this.parentElement?.dispatchEvent(new CustomEvent('war-widget-update'));
  }
}

/**
 * @tag war-dashboard-layout
 *
 * A grid of panels that can be moved and resized with the pointer or the
 * keyboard. Panels come from `items` or from `war-dashboard-widget` children.
 * Layouts can differ per breakpoint, be derived from one another or stack.
 *
 * @fires war-layout-change - The layout previews, commits or cancels a change.
 * @fires war-drag-start - A panel was picked up.
 * @fires war-drag-end - A panel was dropped or the move cancelled.
 * @fires war-resize-start - A panel resize started.
 * @fires war-resize-end - A panel resize ended.
 * @fires war-breakpoint-change - The active breakpoint changed.
 * @fires war-stack-change - The dashboard started or stopped stacking.
 * @fires war-edit-mode-change - Edit mode changed.
 * @fires war-panel-visibility-change - Panels shown at this breakpoint changed.
 * @fires war-hidden-panel-open - A hidden panel was opened from the menu.
 * @fires war-hidden-panel-close - A hidden panel was closed.
 * @fires war-transition-start - A breakpoint transition started.
 * @fires war-transition-end - A breakpoint transition ended.
 * @fires war-theme-change - The theme changed through setTheme.
 * @fires war-panel-size-class-change - A panel moved to another size class.
 * @fires war-focus-restored - Focus returned to a panel after a layout change.
 * @fires war-force-breakpoint-change - A forced breakpoint was set or cleared.
 * @csspart grid
 * @csspart tile
 * @csspart header
 * @csspart title
 * @csspart grip
 * @csspart body
 * @csspart handle
 * @csspart placeholder
 * @csspart hidden-menu
 * @slot - Widgets.
 * @cssprop --war-dash-tile-bg - Panel background.
 * @cssprop --war-dash-tile-border - Panel border colour.
 * @cssprop --war-dash-radius-tile - Panel corner radius.
 * @cssprop --war-dash-handle-color - Handle colour.
 * @cssprop --war-dash-placeholder-bg - Drop preview fill.
 * @cssprop --war-dash-focus-color - Focus ring colour.
 * @cssprop --war-dash-duration-reflow - Duration of panel moves.
 */
export class WarDashboardLayout extends WarKitElement {
  static readonly suffix = 'dashboard-layout';

  static override styles = [WarKitElement.styles as never, dashboardStyles];

  static override properties = {
    ...WarKitElement.properties,
    items: { type: Array },
    maxHeaderActions: { type: Number, attribute: 'max-header-actions' },
    layouts: { type: Object },
    breakpoints: { type: Array },
    columns: { type: Object },
    baseColumns: { type: Number, attribute: 'base-columns' },
    rowHeight: { type: Object, attribute: 'row-height' },
    gap: { type: Object },
    padding: { type: Number },
    sizingMode: { attribute: 'sizing-mode' },
    containerWidth: { type: Number, attribute: 'container-width' },
    forceBreakpoint: { attribute: 'force-breakpoint' },
    initialBreakpoint: { attribute: 'initial-breakpoint' },
    deriveLayouts: { type: Boolean, attribute: 'derive-layouts' },
    deriveStrategy: { type: Object, attribute: 'derive-strategy' },
    deriveFrom: { type: Object, attribute: 'derive-from' },
    stackBelow: { attribute: 'stack-below' },
    stackOrder: { attribute: 'stack-order' },
    stackHeight: { type: Number, attribute: 'stack-height' },
    hiddenPanelAccess: { type: Boolean, attribute: 'hidden-panel-access' },
    editable: { type: Boolean, reflect: true },
    locked: { type: Boolean, reflect: true },
    collisionMode: { attribute: 'collision-mode' },
    compact: {},
    handleVisibility: { attribute: 'handle-visibility', reflect: true },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    hysteresis: { type: Number },
    panelSizeClasses: { type: Object },
    tileClass: { attribute: false },
    unstyled: { type: Boolean, reflect: true },
    editOverlay: { type: Boolean, attribute: 'edit-overlay' },
    moveStep: { type: Number, attribute: 'move-step' },
    resizeStep: { type: Number, attribute: 'resize-step' },
    acceleratorMultiplier: {
      type: Number,
      attribute: 'accelerator-multiplier',
    },
    editShortcut: { type: Boolean, attribute: 'edit-shortcut' },
    focusOnAdd: { type: Boolean, attribute: 'focus-on-add' },
    modality: { state: true },
    tokens: { type: Object },
    opened: { state: true },
  };

  declare items: DashboardItem[];
  declare maxHeaderActions: number | undefined;
  declare layouts: Record<string, DashboardItem[]> | null;
  declare breakpoints: WarDashboardBreakpoint[] | null;
  declare columns: number | Record<string, number> | null;
  declare baseColumns: number;
  declare rowHeight: number | Record<string, number>;
  declare gap: number | Record<string, number>;
  declare padding: number;
  declare sizingMode: 'container' | 'viewport';
  declare containerWidth: number;
  declare forceBreakpoint: string;
  declare initialBreakpoint: string;
  declare deriveLayouts: boolean;
  declare deriveStrategy: WarDashboardReflowStrategy | Record<string, WarDashboardReflowStrategy>;
  declare deriveFrom: Record<string, string> | null;
  declare stackBelow: string;
  declare stackOrder: 'reading' | 'priority' | 'id';
  declare stackHeight: number;
  declare hiddenPanelAccess: boolean;
  declare editable: boolean;
  declare locked: boolean;
  /** Pointer drag policy: handle, cancel, pointerTypes, threshold, axis, canDrop. */
  dragOptions: DashboardDragOptions = {};
  declare collisionMode: 'push' | 'block';
  declare compact: 'vertical' | 'none';
  declare handleVisibility: 'always' | 'hover' | 'focus' | 'never';
  declare transitionDuration: number;
  declare hysteresis: number;
  declare panelSizeClasses: Record<string, number>;
  declare tileClass:
    ((item: DashboardItem, state: Record<string, unknown>) => string) | null;
  declare unstyled: boolean;
  declare editOverlay: boolean;
  declare moveStep: number;
  declare resizeStep: number;
  declare acceleratorMultiplier: number;
  declare editShortcut: boolean;
  declare focusOnAdd: boolean;
  declare tokens: Record<string, string> | null;
  declare modality: 'keyboard' | 'pointer' | 'none';
  declare opened: string;

  private view!: View;
  private edits: Record<string, DashboardItem[]> = {};
  private tracker = createBreakpointTracker(defaultBreakpoints);
  private trackerKey = '';
  private lastBreakpoint = '';
  private lastStacked = false;
  private lastVisible = '';
  private drag: Drag | null = null;
  private focusId = '';
  private restoreFocus = '';
  private sizeClasses = new Map<string, string>();
  private lastEdit = false;
  private mutations: MutationObserver | undefined;
  private widgetTick = 0;

  constructor() {
    super();
    this.items = [];
    this.layouts = null;
    this.breakpoints = null;
    this.columns = null;
    this.baseColumns = 12;
    this.rowHeight = 60;
    this.gap = 8;
    this.padding = 0;
    this.sizingMode = 'container';
    this.containerWidth = 0;
    this.forceBreakpoint = '';
    this.initialBreakpoint = '';
    this.deriveLayouts = true;
    this.deriveStrategy = 'scale';
    this.deriveFrom = null;
    this.stackBelow = '';
    this.stackOrder = 'reading';
    this.stackHeight = 0;
    this.hiddenPanelAccess = false;
    this.editable = false;
    this.locked = false;
    this.collisionMode = 'push';
    this.compact = 'none';
    this.handleVisibility = 'always';
    this.transitionDuration = 200;
    this.hysteresis = 0;
    this.panelSizeClasses = { sm: 0, md: 320, lg: 640 };
    this.tileClass = null;
    this.unstyled = false;
    this.editOverlay = false;
    this.moveStep = 1;
    this.resizeStep = 1;
    this.acceleratorMultiplier = 4;
    this.editShortcut = true;
    this.focusOnAdd = false;
    this.modality = 'none';
    this.tokens = null;
    this.opened = '';
  }

  // ------------------------------------------------------------ model

  private get bps(): WarDashboardBreakpoint[] {
    return [
      ...(this.breakpoints?.length ? this.breakpoints : defaultBreakpoints),
    ].sort((a, b) => a.minWidth - b.minWidth);
  }

  /** Width used to choose the breakpoint. */
  get measuredWidth(): number {
    if (this.containerWidth > 0) return this.containerWidth;
    if (this.sizingMode === 'viewport')
      return this.ownerDocument.defaultView?.innerWidth ?? 0;
    return this.hostWidth || this.clientWidth;
  }

  private declared(): DashboardItem[] {
    const own = this.items.filter((item) => item && typeof item === 'object');
    const seen = new Set(own.map((item) => String(item.id)));
    const widgets = Array.from(this.children)
      .filter((child): child is WarDashboardWidget =>
        child.localName.endsWith('dashboard-widget'),
      )
      .map((child) => ({ el: child, item: child.item }))
      .filter(({ el, item }) => {
        if (!item.id) {
          item.id = `panel-${Array.from(this.children).indexOf(el) + 1}`;
        }
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
    for (const { el, item } of widgets) el.slot = `slot-${item.id}`;
    return [...own, ...widgets.map(({ item }) => item)];
  }

  private resolveBreakpointName(): WarDashboardBreakpoint {
    const list = this.bps;
    const forced = list.find((b) => b.name === this.forceBreakpoint);
    if (forced) return forced;
    const key = JSON.stringify([list, this.hysteresis]);
    if (key !== this.trackerKey) {
      this.trackerKey = key;
      this.tracker = createBreakpointTracker(list, {
        hysteresis: this.hysteresis,
      });
    }
    const width = this.measuredWidth;
    if (width === 0) {
      const hint = list.find((b) => b.name === this.initialBreakpoint);
      if (hint) return hint;
    }
    return this.tracker.update(width);
  }

  private columnsFor(bp: WarDashboardBreakpoint): number {
    const order = this.bps.map((b) => b.name);
    const raw =
      this.columns === null
        ? bp.columns
        : pick(this.columns, bp.name, order, bp.columns);
    return Number.isInteger(raw) && raw >= 1 && raw <= 48 ? raw : bp.columns;
  }

  private explicit(name: string): DashboardItem[] | undefined {
    return this.edits[name] ?? this.layouts?.[name];
  }

  private withConstraints(item: DashboardItem, bp: string): DashboardItem {
    const own = item.constraints?.[bp];
    return own ? { ...item, ...own } : item;
  }

  /** The layout of one breakpoint before visibility and stacking. */
  layoutFor(bp: WarDashboardBreakpoint): DashboardItem[] {
    const base = this.declared();
    const columns = this.columnsFor(bp);
    const order = this.bps.map((b) => b.name);
    const cfg = this.config(columns);
    const merge = (positions: readonly LayoutItem[]) =>
      base.map((item) => {
        const at = positions.find((p) => p.id === item.id);
        return at ? { ...item, x: at.x, y: at.y, w: at.w, h: at.h } : item;
      });
    const stored = this.explicit(bp.name);
    let items: DashboardItem[];
    if (stored) items = merge(stored);
    else if (this.deriveLayouts) {
      const named = this.deriveFrom?.[bp.name];
      const sources = named
        ? [named]
        : [
            ...order.slice(order.indexOf(bp.name) + 1),
            ...order.slice(0, order.indexOf(bp.name)).reverse(),
          ];
      const source = sources.find((name) => this.explicit(name));
      const sourceBp = this.bps.find((b) => b.name === source);
      const from = sourceBp ? this.columnsFor(sourceBp) : this.baseColumns;
      const start = source
        ? merge(this.explicit(source) as DashboardItem[])
        : base;
      const strategy = pick(
        this.deriveStrategy,
        bp.name,
        order,
        'scale',
      );
      items =
        from === columns
          ? start.map((item) => ({ ...item, derived: true }))
          : reflowLayout(start, { from, to: columns, strategy }).map(
              (item) => ({
                ...item,
                derived: true,
              }),
            );
    } else items = base.map((item) => ({ ...item }));
    return resolveLayout(
      items
        .map((item) => this.withConstraints(item, bp.name))
        .map((item) => {
          const fit = constrainSize(item, item.w, item.h, columns);
          return { ...item, w: fit.w, h: fit.h };
        }),
      cfg,
    );
  }

  private config(columns: number): CollisionConfig {
    return {
      columns,
      collisionMode: this.collisionMode,
      compact: this.compact,
    };
  }

  private visibleAt(item: DashboardItem, name: string): boolean {
    if (item.visibleAt?.length && !item.visibleAt.includes(name)) return false;
    return !item.hiddenAt?.includes(name);
  }

  private buildView(): View {
    const bp = this.resolveBreakpointName();
    const list = this.bps;
    const order = list.map((b) => b.name);
    const columns = this.columnsFor(bp);
    const rowHeight = pick(this.rowHeight, bp.name, order, 60);
    const gap = pick(this.gap, bp.name, order, 8);
    const stackAt = list.find((b) => b.name === this.stackBelow);
    const stacked = Boolean(stackAt && bp.minWidth < stackAt.minWidth);
    const all = this.layoutFor(bp);
    const shown = all.filter((item) => this.visibleAt(item, bp.name));
    const hidden = all.filter((item) => !this.visibleAt(item, bp.name));
    let items = resolveLayout(shown, this.config(columns));
    if (stacked) {
      const rank = (item: DashboardItem) =>
        this.stackOrder === 'priority' ? (item.stackPriority ?? 0) : 0;
      const sorted =
        this.stackOrder === 'id'
          ? [...shown].sort((a, b) => a.id.localeCompare(b.id))
          : [...shown].sort(
              (a, b) =>
                rank(a) - rank(b) ||
                a.y - b.y ||
                a.x - b.x ||
                a.id.localeCompare(b.id),
            );
      let y = 0;
      items = sorted.map((item) => {
        const h = item.stackHeight ?? (this.stackHeight || item.h);
        const next = { ...item, x: 0, y, w: columns, h };
        y += h;
        return next;
      });
    }
    const width = Math.max(1, this.measuredWidth);
    const geometry = computeGeometry({
      width,
      columns,
      gap,
      rowHeight,
      padding: this.padding,
      rtl: this.direction === 'rtl',
    });
    return { bp, columns, rowHeight, gap, stacked, items, hidden, geometry };
  }

  // ------------------------------------------------------- public api

  /** The panels as laid out at the active breakpoint. */
  getLayout(): DashboardItem[] {
    return (this.drag?.preview ?? this.view?.items ?? []).map((item) => ({
      ...item,
    }));
  }

  getBreakpoint(): {
    name: string;
    columns: number;
    minWidth: number;
    width: number;
  } {
    const view = this.view ?? this.buildView();
    return {
      name: view.bp.name,
      columns: view.columns,
      minWidth: view.bp.minWidth,
      width: this.measuredWidth,
    };
  }

  get activeBreakpoint(): string {
    return (this.view ?? this.buildView()).bp.name;
  }

  get activeColumns(): number {
    return (this.view ?? this.buildView()).columns;
  }

  get stacked(): boolean {
    return (this.view ?? this.buildView()).stacked;
  }

  get hiddenPanels(): DashboardItem[] {
    return (this.view ?? this.buildView()).hidden;
  }

  getPanel(id: string): DashboardItem | null {
    return this.view?.items.find((item) => item.id === id) ?? null;
  }

  hasPanel(id: string): boolean {
    return this.declared().some((item) => item.id === id);
  }

  /** The layout derived or stored for any breakpoint. */
  getDerivedLayout(name: string): DashboardItem[] {
    const bp = this.bps.find((b) => b.name === name);
    return bp ? this.layoutFor(bp) : [];
  }

  /** Stores the layout of a breakpoint so later changes do not derive it. */
  materializeLayout(name: string): void {
    const bp = this.bps.find((b) => b.name === name);
    if (!bp) return;
    this.edits[name] = this.layoutFor(bp).map(
      (item) => stripDerived(item),
    );
    this.requestUpdate();
  }

  getResponsiveState(includeDerived = false): {
    version: number;
    layouts: Record<
      string,
      { id: string; x: number; y: number; w: number; h: number }[]
    >;
  } {
    const out: Record<
      string,
      { id: string; x: number; y: number; w: number; h: number }[]
    > = {};
    const plain = (list: readonly LayoutItem[]) =>
      list.map(({ id, x, y, w, h }) => ({ id, x, y, w, h }));
    for (const bp of this.bps) {
      const stored = this.explicit(bp.name);
      if (stored) out[bp.name] = plain(stored);
      else if (includeDerived) out[bp.name] = plain(this.layoutFor(bp));
    }
    return { version: 1, layouts: out };
  }

  setResponsiveState(state: {
    version?: number;
    layouts?: Record<string, DashboardItem[]>;
  }): boolean {
    if (!state || state.version !== 1 || typeof state.layouts !== 'object')
      return false;
    this.edits = { ...state.layouts };
    this.requestUpdate();
    return true;
  }

  /** Replaces the stored layout of the active breakpoint. */
  setLayout(layout: readonly LayoutItem[], reason: ChangeReason = 'api'): void {
    this.commit(layout, reason);
  }

  moveItem(id: string, x: number, y: number): boolean {
    return this.apply(id, 'move', x, y, 'api');
  }

  resizeItem(id: string, w: number, h: number): boolean {
    return this.apply(id, 'resize', w, h, 'api');
  }

  addItem(item: DashboardItem): void {
    this.items = [...this.items, item];
    this.updateComplete.then(
      () => {
        if (this.focusOnAdd) this.focusTile(item.id);
        this.speak(this.text('dashAdded', { title: item.title ?? item.id }));
        this.send('layout-change', this.change('add', 'commit', item.id));
      },
      () => {},
    );
  }

  removeItem(id: string): void {
    const item = this.declared().find((p) => p.id === id);
    if (!item) return;
    this.items = this.items.filter((p) => p.id !== id);
    for (const child of Array.from(this.children))
      if (child instanceof WarDashboardWidget && child.item.id === id) child.remove();
    const sibling = this.order().find((p) => p.id !== id)?.id;
    this.updateComplete.then(
      () => {
        if (sibling && this.focusOnAdd) this.focusTile(sibling);
        this.speak(this.text('dashRemoved', { title: item.title ?? id }));
        this.send('layout-change', this.change('remove', 'commit', id));
      },
      () => {},
    );
  }

  setEditable(value: boolean): void {
    this.editable = value;
  }

  get lastInputModality(): 'keyboard' | 'pointer' | 'none' {
    return this.modality;
  }

  get mode(): 'edit' | 'view' {
    return this.editable ? 'edit' : 'view';
  }

  /** Switches mode; a listener can cancel through `war-before-mode-change`. */
  setMode(mode: 'edit' | 'view'): boolean {
    if (mode === this.mode) return true;
    if (!this.send('before-mode-change', { from: this.mode, to: mode }, true))
      return false;
    this.editable = mode === 'edit';
    return true;
  }

  private snapshot: Record<string, DashboardItem[]> | null = null;

  get isDirty(): boolean {
    return (
      this.snapshot !== null &&
      JSON.stringify(this.snapshot) !== JSON.stringify(this.edits)
    );
  }

  beginEdit(): void {
    this.snapshot = JSON.parse(JSON.stringify(this.edits)) as Record<
      string,
      DashboardItem[]
    >;
    this.editable = true;
  }

  commitEdit(): void {
    this.send('edit-commit', { layout: this.getLayout() });
    this.snapshot = null;
    this.editable = false;
  }

  revertEdit(): void {
    if (this.snapshot) this.edits = this.snapshot;
    this.snapshot = null;
    this.editable = false;
    this.requestUpdate();
    this.send('edit-revert', { layout: this.getLayout() });
  }

  /** Speaks a message to assistive technology. */
  announceMessage(message: string): void {
    this.speak(message, 'minimal');
  }

  getPanelPositionText(id: string): string {
    const item = this.view?.items.find((p) => p.id === id);
    return item
      ? this.text('dashPosition', {
          x: item.x + 1,
          y: item.y + 1,
          w: item.w,
          h: item.h,
        })
      : '';
  }

  focusPanel(id: string, options: { announce?: boolean } = {}): boolean {
    if (!this.view?.items.some((p) => p.id === id)) return false;
    this.focusTile(id);
    if (options.announce) this.speak(this.getPanelPositionText(id));
    return true;
  }

  getFocusedPanelId(): string {
    return (
      this.renderRoot?.querySelector<HTMLElement>('.tile:focus-within')
        ?.dataset['id'] ?? ''
    );
  }

  toggleLock(id: string): void {
    const base = this.declared().find((p) => p.id === id);
    if (!base) return;
    this.send('panel-lock-change', { id, locked: !base.locked });
    this.speak(
      this.text(base.locked ? 'dashUnlockedMsg' : 'dashLocked', {
        title: base.title ?? id,
      }),
    );
    this.items = [
      ...this.items.filter((p) => p.id !== id),
      { ...base, locked: !base.locked },
    ];
  }

  /** Switches theme and tells listeners. */
  setTheme(name: 'auto' | 'light' | 'dark' | 'high-contrast'): void {
    const previous = this.theme;
    this.theme = name;
    this.send('theme-change', { theme: name, previous, source: 'api' });
  }

  getTokens(): Record<string, string> {
    const style = this.ownerDocument.defaultView?.getComputedStyle(this);
    const names = [
      'gap-column',
      'gap-row',
      'tile-bg',
      'tile-border',
      'radius-tile',
      'header-height',
      'handle-size',
      'placeholder-bg',
      'focus-color',
      'focus-width',
      'duration-reflow',
      'easing',
      'density-scale',
      'tile-padding',
    ];
    return Object.fromEntries(
      names.map((name) => [
        `--war-dash-${name}`,
        style?.getPropertyValue(`--war-dash-${name}`).trim() ?? '',
      ]),
    );
  }

  openHiddenPanel(id: string): void {
    if (!this.view?.hidden.some((item) => item.id === id)) return;
    this.opened = id;
    this.send('hidden-panel-open', { id });
  }

  closeHiddenPanel(): void {
    const id = this.opened;
    if (!id) return;
    this.opened = '';
    this.send('hidden-panel-close', { id });
  }

  get reducedMotionActive(): boolean {
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    return Boolean(
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches,
    );
  }

  override asText(): string[] {
    return (this.view?.items ?? []).map(
      (item) =>
        `${item.title ?? item.id}: column ${item.x + 1}, row ${item.y + 1}, ${item.w} by ${item.h}`,
    );
  }

  // ------------------------------------------------------ changes

  private change(
    reason: ChangeReason,
    phase: DashboardChange['phase'],
    id?: string,
  ): DashboardChange {
    return {
      layout: this.getLayout(),
      reason,
      phase,
      breakpoint: this.view?.bp.name ?? '',
      ...(id ? { id } : {}),
    };
  }

  private commit(
    layout: readonly DashboardItem[],
    reason: ChangeReason,
    id?: string,
  ): void {
    const name = this.view?.bp.name ?? this.buildView().bp.name;
    this.edits = {
      ...this.edits,
      [name]: layout.map((item) => stripDerived(item)),
    };
    this.view = this.buildView();
    this.requestUpdate();
    this.send('layout-change', this.change(reason, 'commit', id));
  }

  private apply(
    id: string,
    kind: 'move' | 'resize',
    a: number,
    b: number,
    reason: ChangeReason,
  ): boolean {
    const view = this.view ?? this.buildView();
    const item = view.items.find((p) => p.id === id);
    if (!item || view.stacked || item.static || item.locked) return false;
    const cfg = this.config(view.columns);
    let result;
    if (kind === 'move') {
      const x = Math.min(Math.max(a, 0), view.columns - item.w);
      result = moveLayoutItem(view.items, cfg, id, x, Math.max(0, b));
    } else {
      const fit = constrainSize(
        this.withConstraints(item, view.bp.name),
        a,
        b,
        view.columns,
      );
      result = resizeLayoutItem(
        view.items,
        cfg,
        id,
        Math.min(fit.w, view.columns - item.x),
        fit.h,
      );
    }
    if (result.rejected) {
      this.speak(this.text('dashRejected', { title: item.title ?? id }));
      this.send('change-rejected', result.rejected);
      return false;
    }
    this.commit(result.items, reason, id);
    return true;
  }

  // ----------------------------------------------------- dragging

  private canEdit(item: DashboardItem): boolean {
    return (
      this.editable &&
      !this.locked &&
      !item.static &&
      !item.locked &&
      !this.view.stacked
    );
  }

  private canDrag(item: DashboardItem): boolean {
    return this.canEdit(item) && item.draggable !== false;
  }

  private canResize(item: DashboardItem): boolean {
    return this.canEdit(item) && item.resizable !== false;
  }

  private begin(
    item: DashboardItem,
    mode: Drag['mode'],
    keyboard: boolean,
    x = 0,
    y = 0,
  ): boolean {
    if (mode === 'move' ? !this.canDrag(item) : !this.canResize(item)) {
      if (this.editable && (item.locked || item.static || this.locked))
        this.speak(this.text('dashLocked', { title: item.title ?? item.id }));
      return false;
    }
    this.drag = {
      id: item.id,
      mode,
      keyboard,
      origin: { ...item },
      startX: x,
      startY: y,
      preview: this.view.items.map((p) => ({ ...p })),
      invalid: false,
      target: { x: item.x, y: item.y, w: item.w, h: item.h },
    };
    this.send(mode === 'move' ? 'drag-start' : 'resize-start', {
      id: item.id,
      keyboard,
    });
    this.requestUpdate();
    return true;
  }

  private preview(x: number, y: number, w: number, h: number): void {
    const drag = this.drag;
    if (!drag) return;
    const view = this.view;
    const cfg = this.config(view.columns);
    const origin = this.withConstraints(drag.origin, view.bp.name);
    let result;
    if (drag.mode === 'move') {
      const cx = Math.min(Math.max(x, 0), view.columns - drag.origin.w);
      result = moveLayoutItem(view.items, cfg, drag.id, cx, Math.max(0, y));
    } else {
      const fit = constrainSize(origin, w, h, view.columns);
      result = resizeLayoutItem(
        view.items,
        cfg,
        drag.id,
        Math.min(fit.w, view.columns - drag.origin.x),
        fit.h,
      );
    }
    drag.invalid = Boolean(result.rejected);
    if (!result.rejected) {
      drag.preview = result.items;
      const at = drag.preview.find((p) => p.id === drag.id) as DashboardItem;
      drag.target = { x: at.x, y: at.y, w: at.w, h: at.h };
    }
    this.requestUpdate();
    this.send(
      'layout-change',
      this.change(
        drag.keyboard ? 'keyboard' : drag.mode === 'move' ? 'drag' : 'resize',
        'preview',
        drag.id,
      ),
    );
  }

  private finish(commit: boolean): void {
    const drag = this.drag;
    if (!drag) return;
    const item = drag.origin;
    const name = item.title ?? item.id;
    const reason: ChangeReason = drag.keyboard
      ? 'keyboard'
      : drag.mode === 'move'
        ? 'drag'
        : 'resize';
    const kind = drag.mode === 'move' ? 'drag-end' : 'resize-end';
    const final = drag.preview;
    this.drag = null;
    this.clearOffsets();
    if (commit && !drag.invalid) {
      this.commit(final, reason, item.id);
      const at = drag.target;
      this.speak(
        drag.mode === 'move'
          ? this.text('dashDropped', { title: name, x: at.x + 1, y: at.y + 1 })
          : this.text('dashResized', { title: name, w: at.w, h: at.h }),
      );
      this.send(kind, { id: item.id, cancelled: false });
    } else {
      this.requestUpdate();
      this.send('layout-change', this.change(reason, 'cancel', item.id));
      this.speak(
        this.text('dashCancelled', {
          title: name,
          x: item.x + 1,
          y: item.y + 1,
        }),
      );
      this.send(kind, { id: item.id, cancelled: true });
    }
  }

  private clearOffsets(): void {
    for (const tile of this.tiles()) {
      tile.style.removeProperty('--_dx');
      tile.style.removeProperty('--_dy');
    }
  }

  private tiles(): HTMLElement[] {
    return Array.from(this.renderRoot.querySelectorAll<HTMLElement>('.tile'));
  }

  private tileFor(id: string): HTMLElement | undefined {
    return this.tiles().find((tile) => tile.dataset.id === id);
  }

  private onPointerDown(
    event: PointerEvent,
    item: DashboardItem,
    mode: Drag['mode'],
  ): void {
    if (event.button !== 0) return;
    this.modality = 'pointer';
    const opts = this.dragOptions;
    if (mode === 'move') {
      if (!dashboardPointerTypeAllowed(event.pointerType || 'mouse', opts.pointerTypes))
        return;
      const panel = event.currentTarget as HTMLElement;
      const hit = event.target as Element;
      if (
        !dashboardCanStartDrag(hit, panel, {
          handle: opts.handle,
          cancel: opts.cancel,
        })
      )
        return;
    }
    const threshold = mode === 'move' ? (opts.threshold ?? 0) : 0;
    let started = false;
    const sx = event.clientX;
    const sy = event.clientY;
    const target = event.currentTarget as HTMLElement;
    if (threshold <= 0) {
      if (!this.begin(item, mode, false, sx, sy)) return;
      started = true;
    }
    target.setPointerCapture?.(event.pointerId);
    const grid = this.renderRoot.querySelector<HTMLElement>(
      '.grid',
    ) as HTMLElement;
    const move = (e: PointerEvent) => {
      if (!started) {
        if (!dashboardDragThresholdPassed(e.clientX - sx, e.clientY - sy, threshold))
          return;
        if (!this.begin(item, mode, false, sx, sy)) {
          detach();
          return;
        }
        started = true;
      }
      const drag = this.drag;
      if (!drag) return;
      const locked = dashboardLockAxis(
        e.clientX - drag.startX,
        e.clientY - drag.startY,
        mode === 'move' ? (opts.axis ?? 'none') : 'none',
      );
      const dx = locked.dx;
      const dy = locked.dy;
      const geometry = this.view.geometry;
      const rect = itemPixelRect(geometry, drag.origin);
      const tile = this.tileFor(drag.id);
      if (drag.mode === 'move') {
        tile?.style.setProperty('--_dx', `${dx}px`);
        tile?.style.setProperty('--_dy', `${dy}px`);
        const cell = snapToCell(
          geometry,
          rect.left + dx + geometry.columnWidths[0]! / 2,
          rect.top + dy + geometry.rowHeight / 2,
        );
        if (cell.x !== drag.target.x || cell.y !== drag.target.y)
          this.preview(cell.x, cell.y, drag.origin.w, drag.origin.h);
      } else {
        const cell = snapToCell(
          geometry,
          rect.left + rect.width + dx - 1,
          rect.top + rect.height + dy - 1,
        );
        const w = cell.x - drag.origin.x + 1;
        const h = cell.y - drag.origin.y + 1;
        if (w !== drag.target.w || h !== drag.target.h)
          this.preview(drag.origin.x, drag.origin.y, w, h);
      }
    };
    const detach = () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', up);
      target.removeEventListener('pointercancel', cancel);
      target.removeEventListener('keydown', esc);
    };
    const up = (e: PointerEvent) => {
      detach();
      target.releasePointerCapture?.(e.pointerId);
      if (!started) return;
      const at = this.drag?.target;
      const ok =
        !opts.canDrop || !at || mode !== 'move'
          ? true
          : dashboardValidateDrop(opts.canDrop, { id: item.id, x: at.x, y: at.y }).valid;
      this.finish(ok);
    };
    const cancel = (e: PointerEvent) => {
      detach();
      target.releasePointerCapture?.(e.pointerId);
      if (started) this.finish(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !started) return;
      detach();
      this.finish(false);
    };
    void grid;
    target.addEventListener('keydown', esc);
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', up);
    target.addEventListener('pointercancel', cancel);
  }

  // ---------------------------------------------------- keyboard

  private order(): DashboardItem[] {
    return [...this.view.items].sort(
      (a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id),
    );
  }

  private focusTile(id: string): void {
    this.focusId = id;
    this.requestUpdate();
    void this.updateComplete.then(() => this.tileFor(id)?.focus());
  }

  private onKeyDown(event: KeyboardEvent, item: DashboardItem): void {
    if (event.target !== event.currentTarget) return;
    const name = item.title ?? item.id;
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    this.modality = 'keyboard';
    if (
      event.ctrlKey &&
      event.altKey &&
      event.key.toLowerCase() === 'e' &&
      this.editShortcut
    ) {
      event.preventDefault();
      this.setMode(this.editable ? 'view' : 'edit');
      return;
    }
    const drag = this.drag;
    const rtl = this.direction === 'rtl';
    const accel =
      event.ctrlKey || event.metaKey ? this.acceleratorMultiplier : 1;
    if (drag?.keyboard) {
      const raw = arrows[event.key];
      const d: [number, number] | undefined = raw
        ? [
            (rtl ? -raw[0] : raw[0]) *
              (event.shiftKey ? this.resizeStep : this.moveStep) *
              accel,
            raw[1] * (event.shiftKey ? this.resizeStep : this.moveStep) * accel,
          ]
        : undefined;
      if (d) {
        event.preventDefault();
        if (event.shiftKey) {
          if (!this.canResize(drag.origin)) {
            this.speak(this.text('dashLocked', { title: name }));
            return;
          }
          const t = drag.target;
          drag.mode = 'resize';
          this.preview(drag.origin.x, drag.origin.y, t.w + d[0], t.h + d[1]);
          if (!drag.invalid)
            this.speak(
              this.text('dashResized', {
                title: name,
                w: drag.target.w,
                h: drag.target.h,
              }),
            );
        } else {
          drag.mode = 'move';
          const t = drag.target;
          this.preview(t.x + d[0], t.y + d[1], drag.origin.w, drag.origin.h);
          if (drag.invalid)
            this.speak(this.text('dashRejected', { title: name }));
          else
            this.speak(
              this.text('dashMoved', {
                title: name,
                x: drag.target.x + 1,
                y: drag.target.y + 1,
              }),
            );
        }
      } else if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        this.finish(true);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        this.finish(false);
      }
      return;
    }
    const raw = arrows[event.key];
    const d: [number, number] | undefined = raw
      ? [rtl ? -raw[0] : raw[0], raw[1]]
      : undefined;
    if (d) {
      event.preventDefault();
      const list = this.order();
      const at = list.findIndex((p) => p.id === item.id);
      const forward = d[0] > 0 || d[1] > 0;
      let next: DashboardItem | undefined;
      if (d[1] !== 0) {
        const cx = item.x + item.w / 2;
        const candidates = list.filter(
          (p) =>
            (forward ? p.y >= item.y + item.h : p.y + p.h <= item.y) &&
            p.id !== item.id,
        );
        next = candidates.sort(
          (a, b) =>
            Math.abs(a.y - item.y) - Math.abs(b.y - item.y) ||
            Math.abs(a.x + a.w / 2 - cx) - Math.abs(b.x + b.w / 2 - cx),
        )[0];
      } else next = list[at + (forward ? 1 : -1)];
      if (next) this.focusTile(next.id);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const list = this.order();
      const target = event.key === 'Home' ? list[0] : list.at(-1);
      if (target) this.focusTile(target.id);
    } else if ((event.key === ' ' || event.key === 'Enter') && this.editable) {
      event.preventDefault();
      if (this.begin(item, 'move', true)) {
        this.speak(
          this.text('dashGrab', { title: name, x: item.x + 1, y: item.y + 1 }),
        );
      }
    } else if (event.key === 'Escape' && this.opened) {
      this.closeHiddenPanel();
    }
  }

  // ------------------------------------------------------ lifecycle

  override connectedCallback(): void {
    super.connectedCallback();
    const mutations = new MutationObserver(() => this.requestUpdate());
    mutations.observe(this, {
      childList: true,
      attributes: true,
      subtree: false,
    });
    this.mutations = mutations;
    const onWidget = () => this.requestUpdate();
    this.addEventListener('war-widget-update', onWidget);
    this.disposables.add(() => {
      mutations.disconnect();
      this.removeEventListener('war-widget-update', onWidget);
    });
  }

  protected override willUpdate(changed: PropertyValues): void {
    void changed;
    const focused =
      this.renderRoot?.querySelector<HTMLElement>('.tile:focus-within')
        ?.dataset['id'];
    const before = this.view?.bp.name;
    this.view = this.buildView();
    const view = this.view;
    if (before && before !== view.bp.name && focused)
      this.restoreFocus = focused;
    if (view.bp.name !== this.lastBreakpoint) {
      const previous = this.lastBreakpoint;
      this.lastBreakpoint = view.bp.name;
      if (previous) {
        const duration = this.reducedMotionActive ? 0 : this.transitionDuration;
        this.send('breakpoint-change', {
          from: previous,
          to: view.bp.name,
          columns: view.columns,
          width: this.measuredWidth,
        });
        this.send('transition-start', {
          from: previous,
          to: view.bp.name,
          duration,
        });
        this.later(
          'transition',
          () => this.send('transition-end', { to: view.bp.name }),
          duration,
        );
        this.speak(
          this.text('dashBreakpoint', {
            name: view.bp.name,
            columns: view.columns,
          }),
          'verbose',
        );
      }
    }
    if (view.stacked !== this.lastStacked) {
      this.lastStacked = view.stacked;
      this.send('stack-change', {
        stacked: view.stacked,
        breakpoint: view.bp.name,
      });
    }
    const visible = view.items.map((p) => p.id).join(',');
    if (visible !== this.lastVisible) {
      if (this.lastVisible !== '')
        this.send('panel-visibility-change', {
          visible: view.items.map((p) => p.id),
          hidden: view.hidden.map((p) => p.id),
          breakpoint: view.bp.name,
        });
      this.lastVisible = visible;
    }
    if (this.editable !== this.lastEdit) {
      this.lastEdit = this.editable;
      this.send('edit-mode-change', { editable: this.editable });
      this.speak(this.text(this.editable ? 'dashEditOn' : 'dashEditOff'));
    }
  }

  protected override updated(): void {
    const view = this.view;
    const drag = this.drag;
    const list = drag?.preview ?? view.items;
    this.applyHostTokens(view);
    for (const tile of this.tiles()) {
      const item = list.find((p) => p.id === tile.dataset['id']);
      if (!item) continue;
      this.place(tile, item, view.geometry);
      for (const [name, value] of Object.entries(item.tokens ?? {}))
        tile.style.setProperty(name, value);
      const width = itemPixelRect(view.geometry, item).width;
      const names = Object.entries(this.panelSizeClasses).sort(
        (a, b) => a[1] - b[1],
      );
      const cls =
        [...names].reverse().find(([, min]) => width >= min)?.[0] ?? '';
      tile.dataset['warSize'] = cls;
      const before = this.sizeClasses.get(item.id);
      if (before !== cls) {
        this.sizeClasses.set(item.id, cls);
        if (before !== undefined)
          this.send('panel-size-class-change', {
            id: item.id,
            from: before,
            to: cls,
          });
      }
    }
    this.renderRoot
      .querySelectorAll<HTMLElement>('.guides i')
      .forEach((guide, i) => {
        guide.style.setProperty(
          '--_x',
          `${view.geometry.columnOffsets[i] ?? 0}px`,
        );
        guide.style.setProperty(
          '--_w',
          `${view.geometry.columnWidths[i] ?? 0}px`,
        );
      });
    const holder = this.renderRoot.querySelector<HTMLElement>('.placeholder');
    if (holder && drag)
      this.place(
        holder,
        drag.target as LayoutItem & { id: string },
        view.geometry,
      );
    const grid = this.renderRoot.querySelector<HTMLElement>('.grid');
    grid?.style.setProperty(
      'block-size',
      `${containerHeight(view.geometry, list) || 0}px`,
    );
    if (this.restoreFocus) {
      const id = this.restoreFocus;
      this.restoreFocus = '';
      const target = this.tileFor(id) ?? this.tiles()[0];
      target?.focus();
      this.send('focus-restored', {
        id: target?.dataset['id'] ?? '',
        requested: id,
      });
    }
  }

  private hostSheet: CSSStyleSheet | undefined;

  /** Host level tokens go through a constructed stylesheet, never a style attribute. */
  private applyHostTokens(view: View): void {
    const css = `:host{--war-dash-duration-reflow:${this.reducedMotionActive ? 0 : this.transitionDuration}ms;--war-dash-gap-column:${view.gap}px;--war-dash-gap-row:${view.gap}px;${Object.entries(
      this.tokens ?? {},
    )
      .filter(([k]) => /^--war-dash-[\w-]+$/.test(k))
      .map(([k, v]) => `${k}:${String(v).replace(/[;{}]/g, '')}`)
      .join(';')}}`;
    const root = this.renderRoot as ShadowRoot;
    if (typeof CSSStyleSheet === 'undefined' || !('adoptedStyleSheets' in root))
      return;
    try {
      this.hostSheet ??= new CSSStyleSheet();
      this.hostSheet.replaceSync(css);
      if (!root.adoptedStyleSheets.includes(this.hostSheet))
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, this.hostSheet];
    } catch {
      /* styling is optional */
    }
  }

  private place(
    el: HTMLElement,
    item: LayoutItem,
    geometry: GridGeometry,
  ): void {
    const rect = itemPixelRect(geometry, item);
    el.style.setProperty('--_x', `${rect.left}px`);
    el.style.setProperty('--_y', `${rect.top}px`);
    el.style.setProperty('--_w', `${rect.width}px`);
    el.style.setProperty('--_h', `${rect.height}px`);
  }

  // --------------------------------------------------------- render

  private tile(item: DashboardItem): TemplateResult {
    const view = this.view;
    const title = item.title ?? item.id;
    const grabbed = this.drag?.keyboard && this.drag.id === item.id;
    const dragging = this.drag?.id === item.id;
    const editing = this.canEdit(item);
    const state = {
      w: item.w,
      h: item.h,
      x: item.x,
      y: item.y,
      dragging: dragging && this.drag?.mode === 'move',
    };
    const extra = this.tileClass?.(item, state) ?? '';
    const parts = dashboardChromeParts(item.chrome);
    const headerModel = dashboardHeaderModel({
      id: item.id,
      title: item.title,
      icon: item.icon,
      subtitle: item.subtitle,
      chrome: item.chrome,
    });
    const split = dashboardSplitActions(
      item.actions ?? [],
      this.maxHeaderActions ?? 2,
    );
    const first = this.focusId
      ? this.focusId === item.id
      : this.order()[0]?.id === item.id;
    return html`<section
      class=${`tile ${extra}`.trim()}
      part="tile"
      data-id=${item.id}
      data-chrome=${item.chrome ?? 'card'}
      ?data-no-border=${!parts.border}
      ?data-flat=${!parts.elevated}
      ?data-no-background=${!parts.background}
      role="group"
      tabindex=${first ? 0 : -1}
      aria-labelledby=${`t-${item.id}`}
      aria-roledescription=${this.editable ? 'movable panel' : nothing}
      aria-describedby=${item.description ? `d-${item.id}` : nothing}
      aria-description=${item.locked || item.static ? `${this.text('dashLockedBadge')}. ${this.getPanelPositionText(item.id)}` : editing ? `${this.getPanelPositionText(item.id)}. ${this.text('dashKeyMove')}` : this.getPanelPositionText(item.id)}
      aria-posinset=${this.order().findIndex((p) => p.id === item.id) + 1}
      aria-setsize=${view.items.length}
      ?data-dragging=${dragging && this.drag?.mode === 'move'}
      ?data-resizing=${dragging && this.drag?.mode === 'resize'}
      ?data-selected=${grabbed}
      ?data-locked=${Boolean(item.locked || item.static || this.locked)}
      ?data-derived=${item.derived}
      @focusin=${() => (this.focusId = item.id)}
      @keydown=${(e: KeyboardEvent) => this.onKeyDown(e, item)}
    >
      ${
        parts.header && headerModel.visible
          ? html`<header part="header" data-part="header">
              ${headerModel.icon ? html`<span class="icon" part="icon" aria-hidden="true">${headerModel.icon}</span>` : nothing}
              <slot name=${`header-${item.id}`}
                ><span class="title" part="title" id=${`t-${item.id}`}
                  >${this.isolate(title)}</span
                >${headerModel.subtitle ? html`<span class="subtitle" part="subtitle">${headerModel.subtitle}</span>` : nothing}</slot
              >
              ${item.locked || item.static ? html`<span class="lock" part="lock" role="img" aria-label=${this.text('dashLockedBadge')}>${this.text('dashLockedBadge')}</span>` : nothing}
              <slot name="actions"></slot>
              ${split.visible.map((a) => html`<button type="button" class="action" part="action" data-action=${a.id} ?disabled=${a.disabled} @click=${() => this.send('panel-action', { id: item.id, action: a.id })}>${a.label}</button>`)}
              ${split.overflow.length ? html`<details class="overflow" part="overflow"><summary aria-label=${this.text('dashHidden')}>…</summary>${split.overflow.map((a) => html`<button type="button" class="action" part="action" data-action=${a.id} ?disabled=${a.disabled} @click=${() => this.send('panel-action', { id: item.id, action: a.id })}>${a.label}</button>`)}</details>` : nothing}
              <button
                type="button"
                class="grip"
                part="grip"
                tabindex="-1"
                aria-label=${this.text('dashGrip', { title })}
                aria-pressed=${grabbed ? 'true' : 'false'}
                ?disabled=${!this.canDrag(item)}
                @pointerdown=${(e: PointerEvent) => this.onPointerDown(e, item, 'move')}
              >
                ⠿
              </button>
            </header>`
          : html`<span class="sr-only" id=${`t-${item.id}`}>${title}</span>${this.editable ? html`<button type="button" class="grip" part="grip" tabindex="-1" aria-label=${this.text('dashGrip', { title })} aria-pressed=${grabbed ? 'true' : 'false'} ?disabled=${!this.canDrag(item)} @pointerdown=${(e: PointerEvent) => this.onPointerDown(e, item, 'move')}>⠿</button>` : nothing}`
      }
      ${item.description ? html`<span id=${`d-${item.id}`} class="sr-only">${item.description}</span>` : nothing}
      <div class=${`body overflow-${dashboardBodyOverflow(item.bodyOverflow)}`} part="body">
        <slot name=${`slot-${item.id}`}>${item.content ?? ''}</slot>
      </div>
      ${
        this.canResize(item)
          ? html`<button
              type="button"
              class="handle"
              part="handle"
              tabindex="-1"
              aria-label=${this.text('dashHandle', { title })}
              @pointerdown=${(e: PointerEvent) => this.onPointerDown(e, item, 'resize')}
            ></button>`
          : nothing
      }
    </section>`;
  }

  protected override render(): TemplateResult {
    const view = this.view ?? this.buildView();
    const list = this.drag?.preview ?? view.items;
    const opened = view.hidden.find((p) => p.id === this.opened);
    return this.kit(
      html`<div
          class="grid"
          part="grid"
          role="region"
          aria-label=${this.label || this.text('dashLabel')}
          aria-roledescription="dashboard"
          aria-colcount=${view.columns}
          data-breakpoint=${view.bp.name}
          ?data-stacked=${view.stacked}
          ?data-unstyled=${this.unstyled}
        >
          ${
            this.editable && this.editOverlay
              ? html`<div class="guides" part="guides" aria-hidden="true">
                  ${view.geometry.columnOffsets.map((_, i) => html`<i data-col=${i}></i>`)}
                </div>`
              : nothing
          }
          ${
            list.length === 0
              ? html`<slot name="empty"><p>${this.text('dashEmpty')}</p></slot>`
              : nothing
          }
          ${repeat(
            [...list.filter((i) => view.items.some((v) => v.id === i.id))].sort(
              (a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id),
            ),
            (item) => item.id,
            (item) => this.tile(item),
          )}
          ${
            this.drag
              ? html`<div
                  class="placeholder"
                  part="placeholder"
                  aria-hidden="true"
                  ?data-invalid=${this.drag.invalid}
                ></div>`
              : nothing
          }
          <slot @slotchange=${() => this.requestUpdate()}></slot>
        </div>
        ${
          this.hiddenPanelAccess && view.hidden.length
            ? html`<nav
                class="hidden-menu"
                part="hidden-menu"
                aria-label=${this.text('dashHidden')}
              >
                ${view.hidden.map(
                  (item) =>
                    html`<button
                      type="button"
                      @click=${() => this.openHiddenPanel(item.id)}
                    >
                      ${item.title ?? item.id}
                    </button>`,
                )}
              </nav>`
            : nothing
        }
        ${
          opened
            ? html`<section
                role="dialog"
                aria-label=${opened.title ?? opened.id}
                class="hidden-open"
                part="hidden-open"
              >
                <button type="button" @click=${() => this.closeHiddenPanel()}>
                  Close
                </button>
                <slot name=${`slot-${opened.id}`}>${opened.content ?? ''}</slot>
              </section>`
            : nothing
        }
        ${this.renderExtras()}`,
    );
  }

  protected override get defaultKeys(): Record<string, string> {
    return {
      'Arrow keys': this.text('dashKeyFocus'),
      Space: this.text('dashKeyMove'),
      'Shift+Arrow': this.text('dashKeyResize'),
    };
  }
}

defineWarElement('dashboard-widget', WarDashboardWidget);
defineWarElement('dashboard-layout', WarDashboardLayout);
