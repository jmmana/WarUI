import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import {
  balance,
  moveDivider,
  resolveSizes,
  snapPosition,
  toPixels,
  type WarSplitterLimits,
  type WarSplitterPane,
} from './splitter-model.js';
import { splitterStyles } from './splitter-styles.js';
import { en as splitterMessages } from '@warlockcode/warui-core/i18n/messages/splitter';
import { registerMessages } from '../../base/messages.js';

registerMessages('splitter', 'en', splitterMessages);

export type WarSplitterOrientation = 'horizontal' | 'vertical' | 'auto';
export type WarSplitterCause =
  | 'api'
  | 'pointer'
  | 'keyboard'
  | 'button'
  | 'dblclick'
  | 'container'
  | 'undo'
  | 'link';

export interface WarSplitterLayout {
  sizes: string[];
  collapsed: number[];
  hidden: number[];
  order: number[];
}

export interface WarSplitterState {
  orientation: 'horizontal' | 'vertical';
  pixels: number[];
  percent: number[];
  collapsed: number[];
  hidden: number[];
  order: number[];
  maximized: number;
  dragging: boolean;
}

export interface WarSplitterBreakpoint {
  orientation?: 'horizontal' | 'vertical';
  hide?: number[];
}

export interface WarSplitterPreset {
  name: string;
  sizes: string[];
  collapsed?: number[];
}

interface Info {
  /** Position in the source order. */
  key: number;
  element: HTMLElement | null;
  data: WarSplitterPane;
}

const links = new Map<string, Set<WarSplitter>>();

/**
 * @tag war-splitter
 *
 * Resizable panes separated by dividers. Each child element is a pane,
 * configured with `data-size`, `data-min`, `data-max`, `data-title`,
 * `data-collapsible`, `data-fixed`, `data-closable`, `data-priority`,
 * `data-lazy` and `data-sync`.
 *
 * @fires war-resize-start - Cancelable; a divider is about to move.
 * @fires war-resize - Sizes are changing.
 * @fires war-resize-end - The movement finished or was cancelled.
 * @fires war-layout-change - Cancelable; the layout is about to be applied.
 * @fires war-pane-resize - One pane has a new width or height.
 * @fires war-collapse - A pane was collapsed or expanded.
 * @fires war-close - A pane was closed or reopened.
 * @fires war-reorder - Panes changed places.
 * @fires war-dock - A pane was docked by drop: beside another one or as a tab.
 * @fires war-float - A pane left the layout to float, or came back.
 * @csspart base
 * @csspart panes
 * @csspart pane
 * @csspart header
 * @csspart body
 * @csspart divider
 * @csspart grip
 * @csspart ghost
 * @slot - The panes.
 * @slot empty - Content of the empty state.
 */
export class WarSplitter extends WarKitElement {
  static readonly suffix = 'splitter';

  static override styles = [WarKitElement.styles as never, splitterStyles];

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'animate'];
  }

  override attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null,
  ): void {
    super.attributeChangedCallback(name, old, value);
    if (name === 'animate') this.requestUpdate();
  }

  static override properties = {
    ...WarKitElement.properties,
    panes: { type: Array },
    orientation: { reflect: true },
    sizes: { type: Array },
    defaultSizes: { type: Array, attribute: 'default-sizes' },
    controlled: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
    lockedDividers: { type: Array, attribute: 'locked-dividers' },
    resizeMode: { attribute: 'resize-mode' },
    distribution: {},
    step: { type: Number },
    dblclickAction: { attribute: 'dblclick-action' },
    snapPoints: { type: Array, attribute: 'snap-points' },
    snapRange: { type: Number, attribute: 'snap-range' },
    collapseThreshold: { type: Number, attribute: 'collapse-threshold' },
    collapseButtons: { type: Boolean, attribute: 'collapse-buttons' },
    grip: {},
    gripText: { attribute: 'grip-text' },
    presets: { type: Array },
    rearrange: { type: Boolean },
    dockable: { type: Boolean },
    floatable: { type: Boolean },
    link: {},
    breakpoints: { type: Object },
    stackBelow: { type: Number, attribute: 'stack-below' },
    collapseBelow: { type: Number, attribute: 'collapse-below' },
    drawerBelow: { type: Number, attribute: 'drawer-below' },
    safeAreas: { type: Boolean, attribute: 'safe-areas', reflect: true },
    keyboardAvoidance: {
      type: Boolean,
      attribute: 'keyboard-avoidance',
      reflect: true,
    },
    safeAreaOffset: { type: Number, attribute: 'safe-area-offset' },
    showSize: { type: Boolean, attribute: 'show-size' },
  };

  declare panes: WarSplitterPane[];
  declare orientation: WarSplitterOrientation;
  declare sizes: string[];
  declare defaultSizes: string[];
  declare controlled: boolean;
  declare disabled: boolean;
  declare lockedDividers: number[];
  declare resizeMode: 'live' | 'deferred';
  declare distribution: 'push' | 'neighbors' | 'proportional';
  declare step: number;
  declare dblclickAction: 'reset' | 'collapse' | 'equalize' | 'none';
  declare snapPoints: (string | number)[];
  declare snapRange: number;
  declare collapseThreshold: number;
  declare collapseButtons: boolean;
  declare grip: 'dots' | 'lines' | 'none';
  declare gripText: string;
  declare presets: WarSplitterPreset[];
  declare rearrange: boolean;
  /** Dropping a pane on another one docks it: edges split, the middle tabs. */
  declare dockable: boolean;
  /** Panes get a button that detaches them into a floating window. */
  declare floatable: boolean;
  declare link: string;
  declare breakpoints: Record<string, WarSplitterBreakpoint> | null;
  declare stackBelow: number;
  declare collapseBelow: number;
  declare drawerBelow: number;
  declare safeAreas: boolean;
  /** Keeps panes above the on-screen keyboard, from `visualViewport`. */
  declare keyboardAvoidance: boolean;
  /** Extra space in pixels kept free at the top and bottom, on top of the safe areas. */
  declare safeAreaOffset: number;
  declare showSize: boolean;

  private items: Info[] = [];
  private order: number[] = [];
  private readonly collapsed = new Set<number>();
  private readonly closed = new Set<number>();
  private readonly auto = new Set<number>();

  private pixels: number[] = [];
  private maximized = -1;
  private extent = { width: 0, height: 0 };
  private drawerOpen = false;
  private ghost: number | null = null;
  private drag: {
    id: number;
    divider: number;
    from: number;
    start: number[];
    layout: WarSplitterLayout;
    moved: boolean;
  } | null = null;
  private undoStack: WarSplitterLayout[] = [];
  private redoStack: WarSplitterLayout[] = [];
  private dragged = -1;
  private zone: { key: number; zone: 'start' | 'end' | 'tab' } | null = null;
  private stacks: number[][] = [];
  private floats = new Map<number, { x: number; y: number; at: number }>();
  private reported: string[] = [];
  private mutations: MutationObserver | undefined;
  private ready = false;

  constructor() {
    super();
    this.panes = [];
    this.orientation = 'horizontal';
    this.sizes = [];
    this.defaultSizes = [];
    this.controlled = false;
    this.disabled = false;
    this.lockedDividers = [];
    this.resizeMode = 'live';
    this.distribution = 'push';
    this.step = 10;
    this.dblclickAction = 'reset';
    this.snapPoints = [];
    this.snapRange = 12;
    this.collapseThreshold = 0;
    this.collapseButtons = false;
    this.grip = 'dots';
    this.gripText = '';
    this.presets = [];
    this.rearrange = false;
    this.dockable = false;
    this.floatable = false;
    this.link = '';
    this.breakpoints = null;
    this.stackBelow = 0;
    this.collapseBelow = 0;
    this.drawerBelow = 0;
    this.safeAreas = false;
    this.keyboardAvoidance = false;
    this.safeAreaOffset = 0;
    this.showSize = false;
  }

  // ------------------------------------------------------------- panes

  private collect(): void {
    if (this.panes.length) {
      let data = this.panes;
      data = this.adapt(this.panes, data);
      this.items = data.map((pane, key) => ({
        key,
        element: null,
        data: pane,
      }));
    } else {
      const children = Array.from(this.children).filter(
        (child): child is HTMLElement =>
          child instanceof HTMLElement &&
          !['empty', 'grip'].includes(child.slot),
      );
      this.items = children.map((element, key) => {
        const d = element.dataset;
        const slot = `pane-${key}`;
        if (element.slot !== slot) element.slot = slot;
        return {
          key,
          element,
          data: {
            id: element.id,
            title: d.title,
            size: d.size,
            min: d.min,
            max: d.max,
            collapsible: d.collapsible !== undefined,
            fixed: d.fixed !== undefined,
            closable: d.closable !== undefined,
            priority: d.priority ? Number(d.priority) : undefined,
          },
        };
      });
    }
    if (
      this.order.length !== this.items.length ||
      this.order.some((key) => key >= this.items.length)
    ) {
      // Chosen sizes describe another set of panes.
      if (this.order.length) this.sizes = [...this.defaultSizes];
      this.order = this.items.map((item) => item.key);
    }
  }

  private get ordered(): Info[] {
    return this.order.map((key) => this.items[key]!).filter(Boolean);
  }

  /** Panes that take part in the layout, in screen order. */
  private get shown(): Info[] {
    const rule = this.rule;
    return this.ordered.filter(
      (item) =>
        !this.closed.has(item.key) &&
        !item.element?.hidden &&
        !rule.hide?.includes(item.key) &&
        !(this.drawer && item.key === 0) &&
        (this.maximized < 0 || this.maximized === item.key),
    );
  }

  private get rule(): WarSplitterBreakpoint {
    const width = this.extent.width;
    const out: WarSplitterBreakpoint = {};
    const keys = Object.keys(this.breakpoints ?? {})
      .map(Number)
      .filter((key) => key <= width)
      .sort((a, b) => a - b);
    for (const key of keys) Object.assign(out, this.breakpoints![String(key)]);
    return out;
  }

  private get drawer(): boolean {
    return (
      this.drawerBelow > 0 &&
      this.extent.width > 0 &&
      this.extent.width < this.drawerBelow
    );
  }

  /** The orientation in use after `auto`, stacking and breakpoints. */
  get currentOrientation(): 'horizontal' | 'vertical' {
    const { width, height } = this.extent;
    if (this.stackBelow && width && width < this.stackBelow) return 'vertical';
    const rule = this.rule.orientation;
    if (rule) return rule;
    if (this.orientation === 'auto')
      return width && width < height ? 'vertical' : 'horizontal';
    return this.orientation;
  }

  private get total(): number {
    const size =
      this.currentOrientation === 'vertical'
        ? this.extent.height
        : this.extent.width;
    const base = size || 600;
    const divider = this.dividerSize;
    return Math.max(0, base - divider * Math.max(0, this.shown.length - 1));
  }

  private get dividerSize(): number {
    const view = this.ownerDocument.defaultView;
    const value = view?.getComputedStyle?.(this).getPropertyValue('--_divider');
    return toPixels(value?.trim(), 0) ?? 6;
  }

  private get rem(): number {
    const view = this.ownerDocument.defaultView;
    const size = Number.parseFloat(
      view?.getComputedStyle?.(this).fontSize ?? '',
    );
    return (size || 16) * (this.fontScale ?? 1);
  }

  private limitsFor(list: Info[]): WarSplitterLimits[] {
    const total = this.total;
    const rem = this.rem;
    return list.map((item) => {
      if (this.collapsed.has(item.key) || this.auto.has(item.key))
        return { min: 0, max: 0, fixed: true };
      let min = toPixels(item.data.min, total, rem) ?? 0;
      if (item.data.min === 'content' && item.element) {
        const vertical = this.currentOrientation === 'vertical';
        const { style } = item.element;
        const property = vertical ? 'height' : 'width';
        const before = style[property];
        style[property] = 'max-content';
        min = item.element.getBoundingClientRect()[property] + 16;
        style[property] = before;
      }
      return {
        min,
        max: toPixels(item.data.max, total, rem) ?? total,
        fixed: Boolean(item.data.fixed),
      };
    });
  }

  private specs(list: Info[]): (string | undefined)[] {
    return list.map((item) => {
      if (this.collapsed.has(item.key) || this.auto.has(item.key)) return '0px';
      return this.sizes[item.key] || item.data.size;
    });
  }

  private compute(): void {
    const list = this.shown;
    const limits = this.limitsFor(list);
    this.pixels =
      this.maximized >= 0
        ? [this.total]
        : resolveSizes(this.specs(list), limits, this.total, this.rem);
  }

  // --------------------------------------------------------- public API

  /** Number of panes, closed ones included. */
  get paneCount(): number {
    return this.items.length;
  }

  getLayout(): WarSplitterLayout {
    return {
      sizes: [...this.sizes],
      collapsed: [...this.collapsed],
      hidden: [...this.closed],
      order: [...this.order],
    };
  }

  getState(): WarSplitterState {
    const total = this.total || 1;
    return {
      orientation: this.currentOrientation,
      pixels: this.pixels.map((value) => Math.round(value)),
      percent: this.pixels.map(
        (value) => Math.round((value / total) * 1000) / 10,
      ),
      collapsed: [...this.collapsed, ...this.auto],
      hidden: [...this.closed],
      order: [...this.order],
      maximized: this.maximized,
      dragging: this.drag !== null,
    };
  }

  /** Applies a saved layout. */
  setLayout(
    layout: Partial<WarSplitterLayout>,
    cause: WarSplitterCause = 'api',
  ): boolean {
    const next = { ...this.getLayout(), ...layout };
    if (!this.send('layout-change', { layout: next, cause }, true))
      return false;
    if (this.controlled && cause !== 'api') return false;
    this.write(next);
    this.persist();
    this.share(cause);
    return true;
  }

  private write(layout: WarSplitterLayout): void {
    this.sizes = [...layout.sizes];
    this.collapsed.clear();
    for (const key of layout.collapsed) this.collapsed.add(key);
    this.closed.clear();
    for (const key of layout.hidden) this.closed.add(key);
    this.order = [...layout.order];
    this.requestUpdate();
  }

  /** Sizes by pane, for example `['30%', '70%']`. */
  setSizes(sizes: string[], cause: WarSplitterCause = 'api'): boolean {
    this.checkpoint();
    return this.setLayout({ sizes }, cause);
  }

  resizePane(key: number, size: string): boolean {
    const sizes = this.items.map(
      (item) => this.sizes[item.key] ?? item.data.size ?? '',
    );
    sizes[key] = size;
    return this.setSizes(sizes);
  }

  /** Returns to `default-sizes`, or to the sizes of the markup. */
  reset(): void {
    this.checkpoint();
    this.maximized = -1;
    this.auto.clear();
    this.setLayout({
      sizes: [...this.defaultSizes],
      collapsed: [],
      hidden: [],
      order: this.items.map((item) => item.key),
    });
  }

  equalize(): void {
    this.setSizes(this.items.map(() => '1fr'));
  }

  applyPreset(name: string): boolean {
    const preset = this.presets.find((candidate) => candidate.name === name);
    if (!preset) return false;
    this.checkpoint();
    this.remember(name);
    return this.setLayout({
      sizes: preset.sizes,
      collapsed: preset.collapsed ?? [],
    });
  }

  collapse(key: number, cause: WarSplitterCause = 'api'): boolean {
    if (this.collapsed.has(key) || !this.items[key]) return false;
    this.checkpoint();

    const done = this.setLayout({ collapsed: [...this.collapsed, key] }, cause);
    if (done) this.announceCollapse(key, true);
    return done;
  }

  expand(key: number, cause: WarSplitterCause = 'api'): boolean {
    if (!this.collapsed.has(key) && !this.auto.has(key)) return false;
    this.checkpoint();
    this.auto.delete(key);

    const done = this.setLayout(
      { collapsed: [...this.collapsed].filter((other) => other !== key) },
      cause,
    );
    if (done) this.announceCollapse(key, false);
    return done;
  }

  toggle(key: number, cause: WarSplitterCause = 'api'): boolean {
    return this.collapsed.has(key) || this.auto.has(key)
      ? this.expand(key, cause)
      : this.collapse(key, cause);
  }

  private announceCollapse(key: number, collapsed: boolean): void {
    this.count('collapse');
    this.send('collapse', { pane: key, collapsed });
    this.speak(
      this.text(collapsed ? 'splitterCollapsed' : 'splitterExpanded', {
        name: this.paneName(key),
      }),
    );
  }

  close(key: number): boolean {
    if (this.closed.has(key) || !this.items[key]) return false;
    this.checkpoint();
    const done = this.setLayout({ hidden: [...this.closed, key] });
    if (done) this.send('close', { pane: key, closed: true });
    return done;
  }

  reopen(key: number): boolean {
    if (!this.closed.has(key)) return false;
    this.checkpoint();
    const done = this.setLayout({
      hidden: [...this.closed].filter((other) => other !== key),
    });
    if (done) this.send('close', { pane: key, closed: false });
    return done;
  }

  maximize(key: number): void {
    this.maximized = key;
    this.send('layout-change', { layout: this.getLayout(), cause: 'api' });
    this.requestUpdate();
  }

  unmaximize(): void {
    this.maximized = -1;
    this.requestUpdate();
  }

  /** Moves the pane at screen position `from` to position `to`. */
  movePane(from: number, to: number): boolean {
    if (from === to || this.order[from] === undefined) return false;
    this.checkpoint();
    const order = [...this.order];
    const [key] = order.splice(from, 1);
    order.splice(Math.max(0, Math.min(order.length, to)), 0, key!);
    const done = this.setLayout({ order });
    if (done) this.send('reorder', { from, to, order });
    return done;
  }

  private checkpoint(): void {
    this.undoStack.push(this.getLayout());
    if (this.undoStack.length > 50) this.undoStack.shift();
    this.redoStack = [];
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  undo(): boolean {
    const layout = this.undoStack.pop();
    if (!layout) return false;
    this.redoStack.push(this.getLayout());
    return this.setLayout(layout, 'undo');
  }

  redo(): boolean {
    const layout = this.redoStack.pop();
    if (!layout) return false;
    this.undoStack.push(this.getLayout());
    return this.setLayout(layout, 'undo');
  }

  /** Moves focus into a pane. */
  focusPane(key: number): void {
    this.renderRoot
      .querySelector<HTMLElement>(`.pane[data-key="${key}"] .body`)
      ?.focus();
  }

  toggleDrawer(open = !this.drawerOpen): void {
    this.drawerOpen = open;
    this.requestUpdate();
    void this.updateComplete.then(() => {
      if (open) this.focusPane(0);
    });
  }

  /** Forgets the saved layout. */
  clearSaved(): void {
    this.store(null);
  }

  private persist(): void {
    this.store(this.getLayout());
  }

  private share(cause: WarSplitterCause): void {
    if (!this.link || cause === 'link') return;
    for (const other of links.get(this.link) ?? [])
      if (other !== this) other.write(this.getLayout());
  }

  private paneName(key: number): string {
    return (
      this.items[key]?.data.title ||
      this.text('splitterPane', { index: key + 1 })
    );
  }

  asText(): string[] {
    const total = this.total || 1;
    return this.shown.map((item, i) =>
      this.text('splitterPaneSize', {
        name: this.paneName(item.key),
        size: this.format(Math.round(this.pixels[i] ?? 0)),
        percent: this.format(Math.round(((this.pixels[i] ?? 0) / total) * 100)),
      }),
    );
  }

  protected override get defaultKeys(): Record<string, string> {
    return {
      ArrowLeft: this.text('splitterKeyShrink'),
      ArrowRight: this.text('splitterKeyGrow'),
      Shift: this.text('splitterKeyBig'),
      Home: this.text('splitterKeyMin'),
      End: this.text('splitterKeyMax'),
      Enter: this.text('splitterKeyToggle'),
      Escape: this.text('splitterKeyCancel'),
      F6: this.text('splitterKeyNext'),
    };
  }

  // --------------------------------------------------------- resizing

  /** Writes pixel sizes back as sizes: fixed ones in px, others in %. */
  private specsFrom(pixels: number[], list: Info[]): string[] {
    const total = this.total || 1;
    const sizes = this.items.map(
      (item) => this.sizes[item.key] ?? item.data.size ?? '',
    );
    list.forEach((item, i) => {
      if (this.collapsed.has(item.key)) return;
      const spec = sizes[item.key]!;
      sizes[item.key] = /px|rem|em/.test(spec)
        ? `${Math.round(pixels[i]!)}px`
        : `${Math.round((pixels[i]! / total) * 10000) / 100}%`;
    });
    return sizes;
  }

  private moved(
    start: number[],
    divider: number,
    delta: number,
    list: Info[],
  ): number[] {
    const limits = this.limitsFor(list);
    if (this.snapPoints.length) {
      const before = start.slice(0, divider + 1).reduce((a, b) => a + b, 0);
      delta =
        snapPosition(
          before + delta,
          this.snapPoints,
          this.total,
          this.snapRange,
        ) - before;
    }
    if (this.distribution === 'proportional') {
      const next = [...start];
      const limit = limits[divider]!;
      next[divider] = Math.min(
        limit.max,
        Math.max(limit.min, start[divider]! + delta),
      );
      return balance(
        next,
        limits.map((l, i) => (i === divider ? { ...l, fixed: true } : l)),
        this.total,
      );
    }
    return moveDivider(
      start,
      limits,
      divider,
      delta,
      this.distribution === 'push',
    );
  }

  private apply(pixels: number[], cause: WarSplitterCause): boolean {
    const list = this.shown;
    const sizes = this.specsFrom(pixels, list);
    if (!this.setLayout({ sizes }, cause)) return false;
    this.send('resize', { pixels: pixels.map(Math.round), sizes, cause });
    return true;
  }

  /** Collapses the pane next to a divider that was pushed past it. */
  private collapseByDrag(
    start: number[],
    divider: number,
    delta: number,
  ): number {
    if (!this.collapseThreshold) return -1;
    const list = this.shown;
    for (const [index, size] of [
      [divider, start[divider]! + delta],
      [divider + 1, start[divider + 1]! - delta],
    ] as const) {
      const item = list[index]!;
      if (item.data.collapsible && size < this.collapseThreshold)
        return item.key;
    }
    return -1;
  }

  /** Moves a divider by a number of pixels, as the keyboard does. */
  nudge(
    divider: number,
    delta: number,
    cause: WarSplitterCause = 'api',
  ): boolean {
    if (this.locked(divider)) return false;
    if (!this.send('resize-start', { divider, cause }, true)) return false;
    // Another change may not have been drawn yet.
    this.compute();
    this.checkpoint();
    const start = [...this.pixels];
    const done = this.apply(
      this.moved(start, divider, delta, this.shown),
      cause,
    );
    this.send('resize-end', { divider, cause, cancelled: !done });
    this.count('resize');
    return done;
  }

  private locked(divider: number): boolean {
    return (
      this.disabled ||
      this.lockedDividers.includes(divider) ||
      divider < 0 ||
      divider >= this.shown.length - 1
    );
  }

  private point(event: PointerEvent): number {
    if (this.currentOrientation === 'vertical') return event.clientY;
    return this.direction === 'rtl' ? -event.clientX : event.clientX;
  }

  private onPointerDown(event: PointerEvent, divider: number): void {
    if (event.button !== 0 || this.locked(divider)) return;
    if ((event.target as Element).closest('button')) return;
    if (!this.send('resize-start', { divider, cause: 'pointer' }, true)) return;
    event.preventDefault();
    const target = event.currentTarget as HTMLElement;
    try {
      target.setPointerCapture?.(event.pointerId);
    } catch {
      // A scripted event has no active pointer to capture.
    }
    target.focus({ preventScroll: true });
    this.drag = {
      id: event.pointerId,
      divider,
      from: this.point(event),
      start: [...this.pixels],
      layout: this.getLayout(),
      moved: false,
    };
    this.setAttribute('data-war-dragging', event.pointerType || 'mouse');
    this.requestUpdate();
  }

  private onPointerMove(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    const delta = this.point(event) - drag.from;
    drag.moved ||= delta !== 0;
    const gone = this.collapseByDrag(drag.start, drag.divider, delta);
    if (gone >= 0) {
      // Expanding again returns to the size from before this drag.
      const before = drag.layout;
      this.endDrag(false);
      this.write(before);
      this.compute();
      this.collapse(gone, 'pointer');
      return;
    }
    const next = this.moved(drag.start, drag.divider, delta, this.shown);
    if (this.resizeMode === 'deferred') {
      this.ghost =
        next.slice(0, drag.divider + 1).reduce((a, b) => a + b, 0) +
        drag.divider * this.dividerSize;
      this.requestUpdate();
    } else this.apply(next, 'pointer');
  }

  private onPointerUp(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    if (this.resizeMode === 'deferred' && drag.moved)
      this.apply(
        this.moved(
          drag.start,
          drag.divider,
          this.point(event) - drag.from,
          this.shown,
        ),
        'pointer',
      );
    this.endDrag(false);
  }

  private endDrag(cancelled: boolean): void {
    const drag = this.drag;
    if (!drag) return;
    this.drag = null;
    this.ghost = null;
    this.removeAttribute('data-war-dragging');
    if (cancelled) this.write(drag.layout);
    else if (drag.moved) {
      this.undoStack.push(drag.layout);
      this.redoStack = [];
      this.count('resize');
      this.speak(this.asText().join('. '), 'verbose');
    }
    this.send('resize-end', {
      divider: drag.divider,
      cause: 'pointer',
      cancelled,
    });
    this.requestUpdate();
  }

  private onKeydown(event: KeyboardEvent, divider: number): void {
    const vertical = this.currentOrientation === 'vertical';
    const rtl = !vertical && this.direction === 'rtl';
    const less = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    const more = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const step = this.step * (event.shiftKey ? 5 : 1);
    const list = this.shown;
    if (event.key === 'Escape') this.endDrag(true);
    else if (this.disabled || this.lockedDividers.includes(divider)) return;
    else if (event.key === less) this.nudge(divider, -step, 'keyboard');
    else if (event.key === more) this.nudge(divider, step, 'keyboard');
    else if (event.key === 'Home') this.nudge(divider, -this.total, 'keyboard');
    else if (event.key === 'End') this.nudge(divider, this.total, 'keyboard');
    else if (event.key === 'Enter') {
      const item = [list[divider], list[divider + 1]].find(
        (candidate) => candidate?.data.collapsible,
      );
      if (!item) return;
      this.toggle(item.key, 'keyboard');
    } else return;
    event.preventDefault();
    const value = this.valueOf(divider);
    if (event.key !== 'Escape')
      this.speak(this.text('splitterValue', { percent: this.format(value) }));
  }

  private onDblClick(divider: number): void {
    if (this.locked(divider)) return;
    if (this.dblclickAction === 'reset') this.reset();
    else if (this.dblclickAction === 'equalize') this.equalize();
    else if (this.dblclickAction === 'collapse') {
      const list = this.shown;
      const item =
        [list[divider], list[divider + 1]].find(
          (candidate) => candidate?.data.collapsible,
        ) ?? list[divider];
      if (item) this.toggle(item.key, 'dblclick');
    }
  }

  private onPanesKey = (event: KeyboardEvent): void => {
    if (event.key !== 'F6') return;
    const list = this.shown;
    const path = event.composedPath() as Element[];
    const current = list.findIndex((item) =>
      path.some(
        (node) =>
          node === item.element ||
          node.getAttribute?.('data-key') === String(item.key),
      ),
    );
    const next =
      list[(current + (event.shiftKey ? -1 : 1) + list.length) % list.length];
    if (!next) return;
    event.preventDefault();
    event.stopPropagation();
    this.focusPane(next.key);
  };

  // ---------------------------------------------------------- observing

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      const observer = new view.ResizeObserver(() => this.measure());
      observer.observe(this);
      this.disposables.add(() => observer.disconnect());
    }
    const viewport = view?.visualViewport;
    if (viewport) {
      const follow = () => this.followKeyboard();
      viewport.addEventListener('resize', follow);
      viewport.addEventListener('scroll', follow);
      this.disposables.add(() => {
        viewport.removeEventListener('resize', follow);
        viewport.removeEventListener('scroll', follow);
      });
    }
    this.mutations = new MutationObserver((records) => {
      if (
        records.some(
          (record) =>
            record.target === this || record.target.parentNode === this,
        )
      )
        this.requestUpdate();
    });
    this.mutations.observe(this, {
      childList: true,
      subtree: true,
      attributeFilter: [
        'hidden',
        'data-size',
        'data-min',
        'data-max',
        'data-title',
        'data-fixed',
      ],
    });
    const sync = (event: Event) => this.syncScroll(event);
    this.addEventListener('scroll', sync, true);
    this.disposables.add(() => {
      this.mutations?.disconnect();
      this.removeEventListener('scroll', sync, true);
      this.drag = null;
      links.get(this.link)?.delete(this);
    });
    if (this.ready) this.requestUpdate();
  }

  private syncing = false;

  /** Panes marked with the same `data-sync` scroll together. */
  private syncScroll(event: Event): void {
    const source = event.target as HTMLElement;
    const group = source.dataset?.sync;
    if (!group || this.syncing) return;
    this.syncing = true;
    for (const other of this.querySelectorAll<HTMLElement>(
      `[data-sync="${group}"]`,
    ))
      if (other !== source) {
        other.scrollTop = source.scrollTop;
        other.scrollLeft = source.scrollLeft;
      }
    requestAnimationFrame(() => (this.syncing = false));
  }

  /** Space the on-screen keyboard takes from the bottom of the layout viewport. */
  keyboardInset(): number {
    const view = this.ownerDocument.defaultView;
    const viewport = view?.visualViewport;
    if (!this.keyboardAvoidance || !view || !viewport) return 0;
    return Math.max(
      0,
      Math.round(view.innerHeight - viewport.height - viewport.offsetTop),
    );
  }

  private followKeyboard(): void {
    this.style?.setProperty('--_keyboard', `${this.keyboardInset()}px`);
    this.measure();
  }

  /** Reads the size of the element and adapts the layout to it. */
  measure(): void {
    const box = this.renderRoot?.querySelector<HTMLElement>('.panes');
    if (!box) return;
    const width = box.clientWidth;
    const height = box.clientHeight;
    if (width === this.extent.width && height === this.extent.height) return;
    this.extent = { width, height };
    this.autoCollapse();
    this.requestUpdate();
  }

  private autoCollapse(): void {
    const narrow =
      this.collapseBelow > 0 && this.extent.width < this.collapseBelow;
    const candidates = this.items.filter(
      (item) => item.data.priority !== undefined,
    );
    this.auto.clear();
    if (!narrow) return;
    for (const item of candidates)
      if (item.data.priority! > 1) this.auto.add(item.key);
  }

  protected override willUpdate(changed: PropertyValues = new Map()): void {
    super.willUpdate();
    this.style?.setProperty('--_offset', `${this.safeAreaOffset}px`);
    this.collect();
    if (!this.ready && this.items.length) {
      this.ready = true;
      if (!this.sizes.length) this.sizes = [...this.defaultSizes];
      const saved = this.load<WarSplitterLayout | null>(null);
      if (saved && saved.order?.length === this.items.length) this.write(saved);
    }
    if (changed.has('link')) {
      links.get(changed.get('link') as string)?.delete(this);
      if (this.link) {
        const group = links.get(this.link) ?? new Set<WarSplitter>();
        group.add(this);
        links.set(this.link, group);
      }
    }
    this.compute();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('keyboardAvoidance')) this.followKeyboard();
    this.measure();
    this.stampLazy();
    this.reportSizes();
    const state = this.getState();
    this.setAttribute('data-war-sizes', state.percent.join(','));
    this.setAttribute('data-war-orientation', state.orientation);
  }

  /** Fills `data-lazy` panes from their template once they have room. */
  private stampLazy(): void {
    this.shown.forEach((item, i) => {
      const element = item.element;
      if (!element?.hasAttribute('data-lazy') || (this.pixels[i] ?? 0) <= 0)
        return;
      const template = element.querySelector(':scope > template');
      if (!template) return;
      element.append((template as HTMLTemplateElement).content.cloneNode(true));
      template.remove();
    });
  }

  private reportSizes(): void {
    const vertical = this.currentOrientation === 'vertical';
    this.shown.forEach((item, i) => {
      const size = Math.round(this.pixels[i] ?? 0);
      const width = vertical ? Math.round(this.extent.width) : size;
      const height = vertical ? size : Math.round(this.extent.height);
      const key = `${width}x${height}`;
      if (this.reported[item.key] === key || !this.extent.width) return;
      this.reported[item.key] = key;
      this.send('pane-resize', { pane: item.key, width, height });
    });
  }

  // ------------------------------------------------------------- render

  private valueOf(divider: number): number {
    const before = this.pixels.slice(0, divider + 1).reduce((a, b) => a + b, 0);
    return Math.round((before / (this.total || 1)) * 100);
  }

  private divider(index: number, list: Info[]): TemplateResult {
    const vertical = this.currentOrientation === 'vertical';
    const before = list[index]!;
    const after = list[index + 1]!;
    const locked = this.locked(index);
    const value = this.valueOf(index);
    const collapsible = [before, after].find((item) => item.data.collapsible);
    const gone =
      collapsible &&
      (this.collapsed.has(collapsible.key) || this.auto.has(collapsible.key));
    return html`<div
      class="divider"
      part="divider"
      role="separator"
      tabindex="0"
      data-divider=${index}
      ?data-dragging=${this.drag?.divider === index}
      aria-orientation=${vertical ? 'horizontal' : 'vertical'}
      aria-label=${this.text('splitterDivider', {
        before: this.paneName(before.key),
        after: this.paneName(after.key),
      })}
      aria-valuenow=${value}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuetext=${this.text('splitterValue', {
        percent: this.format(value),
      })}
      aria-disabled=${locked ? 'true' : 'false'}
      @pointerdown=${(event: PointerEvent) => this.onPointerDown(event, index)}
      @pointermove=${(event: PointerEvent) => this.onPointerMove(event)}
      @pointerup=${(event: PointerEvent) => this.onPointerUp(event)}
      @pointercancel=${() => this.endDrag(true)}
      @keydown=${(event: KeyboardEvent) => this.onKeydown(event, index)}
      @dblclick=${() => this.onDblClick(index)}
    >
      ${
        this.grip === 'none'
          ? nothing
          : html`<span class="grip" part="grip" data-grip=${this.grip}>
              ${this.gripText || html`<i></i><i></i><i></i>`}
            </span>`
      }
      ${
        this.collapseButtons && collapsible
          ? html`<span class="toggles">
              <button
                type="button"
                aria-label=${this.text(
                  gone ? 'splitterExpand' : 'splitterCollapse',
                  { name: this.paneName(collapsible.key) },
                )}
                aria-expanded=${gone ? 'false' : 'true'}
                @click=${() => this.toggle(collapsible.key, 'button')}
              >
                ${gone ? '+' : '−'}
              </button>
            </span>`
          : nothing
      }
      ${
        this.showSize
          ? html`<span class="tip" role="tooltip">${this.format(value)}%</span>`
          : nothing
      }
    </div>`;
  }

  /**
   * Before the container is measured (server HTML, first client frame) a pane
   * takes a share of the container, so the layout is right without any browser
   * measurement and does not jump when the real pixel sizes arrive.
   */
  private basis(size: number): string {
    const axis =
      this.currentOrientation === 'vertical'
        ? this.extent.height
        : this.extent.width;
    if (axis) return `${size}px`;
    const total = this.total;
    return total ? `${Math.round((size / total) * 10000) / 100}%` : '0px';
  }

  private pane(item: Info, index: number, drawer = false): TemplateResult {
    const size = this.pixels[index] ?? 0;
    const collapsed = this.collapsed.has(item.key) || this.auto.has(item.key);
    const name = this.paneName(item.key);
    const header =
      item.data.title !== undefined &&
      (this.rearrange ||
        this.dockable ||
        this.floatable ||
        item.data.closable ||
        item.data.title !== '');
    const colour = this.palette
      ? this.swatches(this.items.length)[item.key]
      : undefined;
    return html`<div
      class="pane"
      part="pane"
      role="group"
      aria-label=${name}
      data-key=${item.key}
      ?data-collapsed=${collapsed && !drawer}
      ?data-drawer=${drawer}
      ?data-open=${drawer && this.drawerOpen}
      style=${styleMap({
        flexBasis: drawer ? 'auto' : this.basis(size),
        '--_pane-colour': colour ?? '',
      })}
      @keydown=${(event: KeyboardEvent) => {
        if (drawer && event.key === 'Escape') this.toggleDrawer(false);
      }}
      data-zone=${this.zone?.key === item.key ? this.zone.zone : nothing}
      @dragover=${(event: DragEvent) => {
        if (this.dockable && this.dragged >= 0) {
          event.preventDefault();
          const zone = this.zoneAt(event.currentTarget as HTMLElement, event);
          if (this.zone?.key !== item.key || this.zone.zone !== zone) {
            this.zone = { key: item.key, zone };
            this.requestUpdate();
          }
        } else if (this.rearrange && this.dragged >= 0) event.preventDefault();
      }}
      @dragleave=${() => {
        if (this.zone?.key === item.key) {
          this.zone = null;
          this.requestUpdate();
        }
      }}
      @drop=${(event: DragEvent) => {
        event.preventDefault();
        const from = this.dragged;
        const where = this.dockable
          ? this.zoneAt(event.currentTarget as HTMLElement, event)
          : null;
        this.dragged = -1;
        this.zone = null;
        if (from >= 0 && where) this.dock(this.order[from]!, item.key, where);
        else if (from >= 0) this.movePane(from, this.order.indexOf(item.key));
        this.requestUpdate();
      }}
    >
      ${
        header
          ? html`<div
              class="head"
              part="header"
              draggable=${this.rearrange || this.dockable ? 'true' : 'false'}
              @dragstart=${() => (this.dragged = this.order.indexOf(item.key))}
            >
              ${
                this.stackOf(item.key).length > 1
                  ? html`<span role="tablist" part="tabs"
                      >${this.stackOf(item.key).map(
                        (key) =>
                          html`<button
                            type="button"
                            role="tab"
                            aria-selected=${key === item.key ? 'true' : 'false'}
                            @click=${() => this.activateTab(key)}
                          >
                            ${this.paneName(key)}
                          </button>`,
                      )}</span
                    >`
                  : html`<strong
                      >${this.isolate(item.data.title ?? '')}</strong
                    >`
              }
              ${
                this.floatable
                  ? html`<button
                      type="button"
                      aria-label=${this.text('splitterFloat', { name })}
                      @click=${() => this.float(item.key)}
                    >
                      ⇱
                    </button>`
                  : nothing
              }
              ${
                this.rearrange
                  ? html`<button
                        type="button"
                        aria-label=${this.text('splitterMoveBack', { name })}
                        @click=${() => this.stepPane(item.key, -1)}
                      >
                        ‹</button
                      ><button
                        type="button"
                        aria-label=${this.text('splitterMoveOn', { name })}
                        @click=${() => this.stepPane(item.key, 1)}
                      >
                        ›
                      </button>`
                  : nothing
              }
              ${
                item.data.closable
                  ? html`<button
                        type="button"
                        aria-label=${this.text(
                          this.maximized === item.key
                            ? 'splitterRestore'
                            : 'splitterMaximize',
                          { name },
                        )}
                        @click=${() =>
                          this.maximized === item.key
                            ? this.unmaximize()
                            : this.maximize(item.key)}
                      >
                        ${this.maximized === item.key ? '❐' : '□'}</button
                      ><button
                        type="button"
                        aria-label=${this.text('splitterClose', { name })}
                        @click=${() => this.close(item.key)}
                      >
                        ×
                      </button>`
                  : nothing
              }
            </div>`
          : nothing
      }
      <div class="body" part="body" tabindex="-1">
        ${
          item.element
            ? html`<slot name="pane-${item.key}"></slot>`
            : this.isolate(item.data.text ?? '')
        }
      </div>
    </div>`;
  }

  /** Where on `target` a drop at `point` lands: an edge splits, the middle tabs. */
  private zoneAt(
    target: HTMLElement,
    event: DragEvent,
  ): 'start' | 'end' | 'tab' {
    const box = target.getBoundingClientRect();
    const vertical = this.currentOrientation === 'vertical';
    const at = vertical
      ? (event.clientY - box.top) / (box.height || 1)
      : (event.clientX - box.left) / (box.width || 1);
    return at < 0.25 ? 'start' : at > 0.75 ? 'end' : 'tab';
  }

  /**
   * Docks `key` on `target`. `start` and `end` put it before or after the
   * target as its own pane, `tab` stacks it behind the target.
   */
  dock(key: number, target: number, zone: 'start' | 'end' | 'tab'): boolean {
    if (key === target || !this.items[key] || !this.items[target]) return false;
    this.floats.delete(key);
    let done: boolean;
    if (zone === 'tab') {
      this.checkpoint();
      const group = this.stacks.find((g) => g.includes(target)) ?? [target];
      if (!this.stacks.includes(group)) this.stacks.push(group);
      for (const other of this.stacks)
        if (other !== group && other.includes(key))
          other.splice(other.indexOf(key), 1);
      if (!group.includes(key)) group.push(key);
      done = this.setLayout({
        hidden: [
          ...[...this.closed].filter((k) => !group.includes(k)),
          ...group.filter((k) => k !== target),
        ],
      });
    } else {
      this.leaveStack(key);
      const rest = this.order.filter((k) => k !== key);
      const to = rest.indexOf(target) + (zone === 'end' ? 1 : 0);
      this.checkpoint();
      const order = [...rest];
      order.splice(to, 0, key);
      done = this.setLayout({
        order,
        hidden: [...this.closed].filter((k) => k !== key),
      });
    }
    if (done) {
      this.send('dock', { pane: key, target, zone, order: [...this.order] });
      this.speak(
        this.text('splitterDocked', {
          name: this.paneName(key),
          target: this.paneName(target),
        }),
      );
    }
    this.requestUpdate();
    return done;
  }

  private leaveStack(key: number): void {
    for (const group of this.stacks) {
      const at = group.indexOf(key);
      if (at >= 0) group.splice(at, 1);
    }
    this.stacks = this.stacks.filter((group) => group.length > 1);
  }

  /** Shows the tab `key` of its stack and hides the rest of the stack. */
  activateTab(key: number): boolean {
    const group = this.stacks.find((g) => g.includes(key));
    if (!group) return false;
    this.checkpoint();
    const done = this.setLayout({
      hidden: [
        ...[...this.closed].filter((k) => !group.includes(k)),
        ...group.filter((k) => k !== key),
      ],
    });
    this.requestUpdate();
    return done;
  }

  /** Panes currently floating, with their position. */
  get floating(): { pane: number; x: number; y: number }[] {
    return [...this.floats].map(([pane, { x, y }]) => ({ pane, x, y }));
  }

  /** Detaches a pane into a floating window that keeps its position. */
  float(key: number, x = 24, y = 24): boolean {
    if (!this.items[key] || this.floats.has(key)) return false;
    const at = this.order.indexOf(key);
    this.leaveStack(key);
    this.checkpoint();
    const done = this.setLayout({ hidden: [...this.closed, key] });
    if (!done) return false;
    this.floats.set(key, { x, y, at });
    this.send('float', { pane: key, floating: true, x, y });
    this.speak(this.text('splitterFloated', { name: this.paneName(key) }));
    this.requestUpdate();
    return true;
  }

  /** Moves a floating pane. */
  moveFloat(key: number, x: number, y: number): void {
    const pane = this.floats.get(key);
    if (!pane) return;
    pane.x = Math.max(0, x);
    pane.y = Math.max(0, y);
    this.send('float', { pane: key, floating: true, x: pane.x, y: pane.y });
    this.requestUpdate();
  }

  /** Returns a floating pane to the place it came from. */
  unfloat(key: number): boolean {
    const pane = this.floats.get(key);
    if (!pane) return false;
    this.floats.delete(key);
    this.checkpoint();
    const order = this.order.filter((k) => k !== key);
    order.splice(Math.min(pane.at, order.length), 0, key);
    const done = this.setLayout({
      order,
      hidden: [...this.closed].filter((k) => k !== key),
    });
    this.send('float', { pane: key, floating: false, x: pane.x, y: pane.y });
    this.speak(this.text('splitterDockedBack', { name: this.paneName(key) }));
    this.requestUpdate();
    return done;
  }

  private renderFloat(key: number): TemplateResult {
    const pane = this.floats.get(key)!;
    const name = this.paneName(key);
    const item = this.items[key]!;
    const move = (event: PointerEvent) => {
      const head = event.currentTarget as HTMLElement;
      const startX = event.clientX - pane.x;
      const startY = event.clientY - pane.y;
      head.setPointerCapture?.(event.pointerId);
      const over = (next: PointerEvent) =>
        this.moveFloat(key, next.clientX - startX, next.clientY - startY);
      const end = () => {
        head.removeEventListener('pointermove', over);
        head.removeEventListener('pointerup', end);
      };
      head.addEventListener('pointermove', over);
      head.addEventListener('pointerup', end);
    };
    return html`<div
      class="float"
      part="float"
      role="dialog"
      aria-label=${name}
      data-key=${key}
      style=${styleMap({ insetInlineStart: `${pane.x}px`, top: `${pane.y}px` })}
      @keydown=${(event: KeyboardEvent) => {
        const by = event.shiftKey ? 40 : 10;
        const keys: Record<string, [number, number]> = {
          ArrowLeft: [-by, 0],
          ArrowRight: [by, 0],
          ArrowUp: [0, -by],
          ArrowDown: [0, by],
        };
        if (event.target === event.currentTarget && keys[event.key]) {
          event.preventDefault();
          this.moveFloat(
            key,
            pane.x + keys[event.key]![0],
            pane.y + keys[event.key]![1],
          );
        } else if (event.key === 'Escape') this.unfloat(key);
      }}
      tabindex="0"
    >
      <div class="head" part="header" @pointerdown=${move}>
        <strong>${this.isolate(item.data.title ?? name)}</strong>
        <button
          type="button"
          aria-label=${this.text('splitterDockBack', { name })}
          @click=${() => this.unfloat(key)}
        >
          ⇲
        </button>
      </div>
      <div class="body" part="body">
        ${
          item.element
            ? html`<slot name="pane-${key}"></slot>`
            : this.isolate(item.data.text ?? '')
        }
      </div>
    </div>`;
  }

  private stackOf(key: number): number[] {
    return this.stacks.find((g) => g.includes(key)) ?? [];
  }

  private stepPane(key: number, by: number): void {
    const at = this.order.indexOf(key);
    this.movePane(at, at + by);
  }

  protected override render(): TemplateResult {
    const list = this.shown;
    const empty = !this.items.length;
    const status = this.error
      ? this.renderStatus(false)
      : this.loading || empty
        ? this.renderStatus(empty)
        : null;
    const vertical = this.currentOrientation === 'vertical';
    const drawerPane = this.drawer ? this.items[0] : undefined;
    const closed = [...this.closed];
    const body = html`<div
      class="root"
      role="group"
      aria-label=${this.label || this.text('splitterLabel')}
      @keydown=${this.onPanesKey}
    >
      ${
        drawerPane
          ? html`<button
              type="button"
              aria-expanded=${this.drawerOpen ? 'true' : 'false'}
              @click=${() => this.toggleDrawer()}
            >
              ${this.paneName(drawerPane.key)}
            </button>`
          : nothing
      }
      ${
        status ??
        html`<div
          class="panes ${this.hasAttribute('animate') ? 'animate' : ''}"
          part="panes"
          data-orientation=${vertical ? 'vertical' : 'horizontal'}
          ?data-resizing=${this.drag !== null}
        >
          ${list.map(
            (item, i) =>
              html`${this.pane(item, i)}${
                i < list.length - 1 ? this.divider(i, list) : nothing
              }`,
          )}
          ${drawerPane ? this.pane(drawerPane, 0, true) : nothing}
          ${[...this.floats.keys()].map((key) => this.renderFloat(key))}
          ${
            this.ghost === null
              ? nothing
              : html`<div
                  class="ghost"
                  part="ghost"
                  style=${styleMap(
                    vertical
                      ? { top: `${this.ghost}px` }
                      : { insetInlineStart: `${this.ghost}px` },
                  )}
                ></div>`
          }
        </div>`
      }
      ${
        closed.length
          ? html`<div class="restore">
              ${closed.map(
                (key) =>
                  html`<button type="button" @click=${() => this.reopen(key)}>
                    ${this.text('splitterReopen', { name: this.paneName(key) })}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      ${this.renderExtras()}
    </div>`;
    return this.kit(body);
  }
}

defineWarElement('splitter', WarSplitter);

declare global {
  interface HTMLElementTagNameMap {
    'war-splitter': WarSplitter;
  }
}
