import type { PropertyValues, ReactiveController } from 'lit';
import { clamp } from '../../base/variants.js';
import {
  AUTO_AVOID_SELECTOR,
  DEFAULT_COLLAPSE_DELAY_MS,
  DEFAULT_GROUP_GAP,
  DEFAULT_SCROLL_THRESHOLD,
  FAB_SNAPS,
  MAX_COLLAPSE_DELAY_MS,
  MAX_GROUP_GAP,
  MAX_SCROLL_THRESHOLD,
  avoidInset,
  evaluateShowIn,
  isEmbedded,
  keyboardInset,
  parsePosition,
  parsePrintHidden,
  parseResponsive,
  parseShowIn,
  parseStoredPoint,
  parseZIndex,
  resolveResponsive,
  scrollStep,
  snapPoint,
  stackOffsets,
  type Box,
  type FabEffective,
  type ScrollTrack,
} from './fab-placement.js';
import type { WarFab } from './war-fab.js';

const DRAG_START_PX = 6;
const KEY_STEP = 16;
const KEY_STEP_LARGE = 64;
const AVOID_GAP = 8;
const STORAGE_PREFIX = 'warui:fab:';
const KEY_PATTERN = /^[\w.:-]{1,64}$/;
const MOVE_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

/** Why the FAB is hidden or shown by placement rules. */
export type WarFabVisibilityReason =
  'scroll' | 'route' | 'responsive' | 'embedded';

const groups = new Map<string, Set<FabPlacement>>();

/**
 * Placement behaviour of a `war-fab`: position, scroll reactions, obstacle avoidance,
 * stacking, route rules, responsive rules, dragging, safe areas and print rules.
 * Results are written to the host as `data-*` attributes and `--war-fab-*` custom properties.
 */
export class FabPlacement implements ReactiveController {
  scrollHidden = false;
  collapsed = false;
  effective: FabEffective = {
    position: undefined,
    offset: { x: 16, y: 16 },
    size: undefined,
    extended: undefined,
    hidden: false,
  };

  private routeHidden = false;
  private embeddedHidden = false;
  private avoid = 0;
  private keyboard = 0;
  private stack = 0;
  private drag: { x: number; y: number } | undefined;
  private ready = false;
  private connected = false;
  private cleanups: (() => void)[] = [];
  private track: ScrollTrack = { last: 0, travel: 0 };
  private collapseTimer: ReturnType<typeof setTimeout> | undefined;
  private shownBefore = true;
  private groupName = '';
  private restored = false;
  private justDragged = false;
  private start:
    | {
        id: number;
        px: number;
        py: number;
        x: number;
        y: number;
        moved: boolean;
      }
    | undefined;

  constructor(private readonly host: WarFab) {
    host.addController(this);
  }

  /** Whether placement rules currently show the FAB. */
  get shown(): boolean {
    return !this.scrollHidden && !this.hiddenByRules;
  }

  private get hiddenByRules(): boolean {
    return this.routeHidden || this.effective.hidden || this.embeddedHidden;
  }

  private get view(): Window | null {
    return this.host.ownerDocument.defaultView;
  }

  hostConnected(): void {
    this.connected = true;
    this.restart();
  }

  hostDisconnected(): void {
    this.connected = false;
    this.stop();
    this.leaveGroup();
  }

  /** Called from `willUpdate` with the changed properties. */
  update(changed: PropertyValues): void {
    const watched = [
      'position',
      'mode',
      'hideOnScroll',
      'collapseOnScroll',
      'scrollTarget',
      'avoid',
      'showIn',
      'route',
      'responsive',
      'movable',
      'safeArea',
      'printHidden',
    ];
    const first = !this.ready;
    if (watched.some((key) => changed.has(key as never)) && this.connected)
      this.restart();
    else this.evaluate();
    if (first) this.ready = true;
  }

  /** Called after each render, once sizes are known. */
  afterRender(): void {
    this.restore();
    this.restack();
  }

  /** Recomputes everything that depends on the page (obstacles, sections, routes, viewport). */
  refresh(): void {
    this.evaluate();
  }

  // ----- watchers -----

  private stop(): void {
    for (const cleanup of this.cleanups.splice(0)) cleanup();
    clearTimeout(this.collapseTimer);
  }

  private restart(): void {
    this.stop();
    const view = this.view;
    if (!view) return;
    const host = this.host;
    const listen = (
      target: EventTarget | null | undefined,
      type: string,
      handler: EventListener,
      options?: AddEventListenerOptions | boolean,
    ) => {
      if (!target) return;
      target.addEventListener(type, handler, options);
      this.cleanups.push(() =>
        target.removeEventListener(type, handler, options),
      );
    };
    const sync = () => this.evaluate();
    listen(view, 'resize', () => {
      this.setCollapsed(false);
      sync();
    });
    listen(view, 'popstate', sync);
    listen(view, 'hashchange', sync);
    const navigation = (view as unknown as { navigation?: EventTarget })
      .navigation;
    listen(navigation, 'navigatesuccess', sync);
    listen(view.visualViewport, 'resize', sync);
    listen(view.visualViewport, 'scroll', sync);
    if (host.hideOnScroll || host.collapseOnScroll) this.watchScroll(listen);
    const sections = parseShowIn(host.showIn).some(
      (rule) => !rule.replace(/^!/, '').startsWith('/'),
    );
    if (this.avoidSelector() || sections) {
      listen(view, 'scroll', sync, { capture: true, passive: true });
      const Observer = (view as Window & typeof globalThis).MutationObserver;
      const body = host.ownerDocument.body;
      if (Observer && body) {
        const observer = new Observer(sync);
        observer.observe(body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['class', 'hidden', 'style'],
        });
        this.cleanups.push(() => observer.disconnect());
      }
    }
    if (host.movable) {
      listen(host, 'pointerdown', this.onPointerDown as EventListener);
      listen(host, 'click', this.onClick, true);
      listen(host, 'keydown', this.onKeydown as EventListener, true);
    }
    this.evaluate();
  }

  private watchScroll(
    listen: (
      target: EventTarget | null | undefined,
      type: string,
      handler: EventListener,
      options?: AddEventListenerOptions,
    ) => void,
  ): void {
    const host = this.host;
    const source = this.scroller();
    if (!source) return;
    this.track = { last: source.y(), travel: 0 };
    listen(
      source.target,
      'scroll',
      () => {
        const y = source.y();
        const previous = this.track.last;
        const threshold = clamp(
          host.scrollThreshold,
          0,
          MAX_SCROLL_THRESHOLD,
          DEFAULT_SCROLL_THRESHOLD,
        );
        const direction = scrollStep(this.track, y, threshold);
        if (host.collapseOnScroll && y !== previous) this.scrolling();
        if (!host.hideOnScroll) return;
        if (y <= 0) this.setScrollHidden(false);
        else if (direction === 'up') this.setScrollHidden(false);
        else if (direction === 'down' && source.max() > threshold)
          this.setScrollHidden(true);
      },
      { passive: true },
    );
  }

  private scroller():
    { target: EventTarget; y: () => number; max: () => number } | undefined {
    const view = this.view;
    const doc = this.host.ownerDocument;
    if (!view) return undefined;
    const selector = this.host.scrollTarget;
    if (selector) {
      let element: Element | null = null;
      try {
        element = doc.querySelector(selector);
      } catch {
        element = null;
      }
      if (element)
        return {
          target: element,
          y: () => element.scrollTop,
          max: () => element.scrollHeight - element.clientHeight,
        };
    }
    return {
      target: view,
      y: () => view.scrollY,
      max: () => doc.documentElement.scrollHeight - view.innerHeight,
    };
  }

  private scrolling(): void {
    this.setCollapsed(true);
    clearTimeout(this.collapseTimer);
    this.collapseTimer = setTimeout(
      () => this.setCollapsed(false),
      clamp(
        this.host.collapseDelay,
        0,
        MAX_COLLAPSE_DELAY_MS,
        DEFAULT_COLLAPSE_DELAY_MS,
      ),
    );
  }

  private setCollapsed(value: boolean): void {
    if (this.collapsed === value) return;
    this.collapsed = value;
    this.host.requestUpdate();
    this.apply();
    this.host.emitPlacement('collapse-change', { collapsed: value });
  }

  private setScrollHidden(value: boolean): void {
    if (this.scrollHidden === value) return;
    if (value && this.hasFocus()) return;
    this.scrollHidden = value;
    this.visibilityChanged('scroll');
  }

  private hasFocus(): boolean {
    const active = this.host.ownerDocument.activeElement;
    return (
      !!this.host.shadowRoot?.activeElement ||
      (active !== null && this.host.contains(active))
    );
  }

  private visibilityChanged(reason: WarFabVisibilityReason): void {
    this.apply();
    this.restackAll();
    const shown = this.shown;
    if (shown === this.shownBefore) return;
    this.shownBefore = shown;
    if (this.ready)
      this.host.emitPlacement('visibility-change', { visible: shown, reason });
  }

  // ----- evaluation -----

  private avoidSelector(): string {
    const value = (this.host.avoid ?? '').trim();
    if (value === '' || value === 'none' || value === 'false') return '';
    return value
      .split(',')
      .map((part) =>
        part.trim() === 'auto' ? AUTO_AVOID_SELECTOR : part.trim(),
      )
      .filter(Boolean)
      .join(', ');
  }

  /** Elements matching a selector list; an invalid entry is skipped without hiding the others. */
  private query(selector: string): Element[] {
    const found = new Set<Element>();
    for (const part of selector.split(',')) {
      if (!part.trim()) continue;
      try {
        for (const element of this.host.ownerDocument.querySelectorAll(part))
          found.add(element);
      } catch {
        // Invalid selectors match nothing.
      }
    }
    return [...found];
  }

  private evaluate(): void {
    const host = this.host;
    const view = this.view;
    const width = view?.innerWidth ?? 0;
    const before = JSON.stringify(this.effective);
    this.effective = resolveResponsive(
      { position: parsePosition(host.position), offset: host.offset },
      parseResponsive(host.responsive),
      width,
    );
    const previous = { embedded: this.embeddedHidden, route: this.routeHidden };
    const printRule = parsePrintHidden(host.printHidden);
    this.embeddedHidden = printRule === 'all' && !!view && isEmbedded(view);
    const rules = parseShowIn(host.showIn);
    const path = host.route ?? view?.location?.pathname ?? '/';
    this.routeHidden =
      rules.length > 0 &&
      !evaluateShowIn(rules, {
        path,
        section: (selector) => this.sectionVisible(selector),
      });
    const positioned = this.effective.position !== undefined;
    this.keyboard =
      positioned && host.safeArea && view && host.mode !== 'anchored'
        ? keyboardInset(view, view.visualViewport)
        : 0;
    this.avoid = positioned ? this.computeAvoid() : 0;
    this.clampDrag();
    this.apply();
    if (JSON.stringify(this.effective) !== before) host.requestUpdate();
    if (previous.route !== this.routeHidden) this.visibilityChanged('route');
    else if (previous.embedded !== this.embeddedHidden)
      this.visibilityChanged('embedded');
    else this.visibilityChanged('responsive');
    this.restackAll();
  }

  private sectionVisible(selector: string): boolean {
    const height = this.view?.innerHeight ?? 0;
    return this.query(selector).some((element) => {
      const rect = element.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < height;
    });
  }

  private computeAvoid(): number {
    const selector = this.avoidSelector();
    const position = this.effective.position;
    if (!selector || !position || !position.startsWith('bottom')) return 0;
    const host = this.host;
    const view = this.view as Window;
    const anchored = host.mode === 'anchored';
    const parent = host.offsetParent;
    const edge =
      anchored && parent
        ? parent.getBoundingClientRect().bottom
        : view.innerHeight;
    const own = host.getBoundingClientRect();
    const boxes: Box[] = this.query(selector)
      .filter((element) => !element.contains(host) && !host.contains(element))
      .map((element) => element.getBoundingClientRect());
    const base = this.effective.offset.y + this.keyboard;
    const inset = avoidInset(own, boxes, edge, base, AVOID_GAP);
    if (inset !== this.avoid)
      this.host.emitPlacement('avoid-change', { inset });
    return inset;
  }

  // ----- applying results to the host -----

  private apply(): void {
    const host = this.host;
    const { position, offset } = this.effective;
    const flag = (name: string, on: boolean) => host.toggleAttribute(name, on);
    const variable = (name: string, value: string | undefined) => {
      if (value === undefined) host.style.removeProperty(name);
      else if (host.style.getPropertyValue(name) !== value)
        host.style.setProperty(name, value);
    };
    if (position) host.setAttribute('data-position', position);
    else host.removeAttribute('data-position');
    flag('data-anchored', host.mode === 'anchored');
    flag('data-hidden', this.hiddenByRules);
    flag('data-scroll-hidden', this.scrollHidden);
    flag('data-collapsed', this.collapsed);
    flag('data-no-safe-area', !host.safeArea);
    flag('data-embedded', this.embeddedHidden);
    flag('data-print-hidden', parsePrintHidden(host.printHidden) !== 'none');
    flag('data-dragged', this.drag !== undefined);
    const layer = parseZIndex(host.zIndex);
    flag('data-layer', layer !== undefined);
    variable(
      '--war-fab-layer',
      layer === undefined ? undefined : String(layer),
    );
    variable('--war-fab-place-x', position ? `${offset.x}px` : undefined);
    variable('--war-fab-place-y', position ? `${offset.y}px` : undefined);
    variable('--war-fab-avoid', this.avoid ? `${this.avoid}px` : undefined);
    variable(
      '--war-fab-keyboard',
      this.keyboard ? `${this.keyboard}px` : undefined,
    );
    variable('--war-fab-stack', this.stack ? `${this.stack}px` : undefined);
    variable('--war-fab-drag-x', this.drag ? `${this.drag.x}px` : undefined);
    variable('--war-fab-drag-y', this.drag ? `${this.drag.y}px` : undefined);
  }

  // ----- stacking -----

  private restackAll(): void {
    if (this.groupName !== this.currentGroup()) this.leaveGroup();
    this.restack();
  }

  private currentGroup(): string {
    return (this.host.group ?? '').trim();
  }

  private leaveGroup(): void {
    const set = groups.get(this.groupName);
    set?.delete(this);
    if (set?.size === 0) groups.delete(this.groupName);
    const peers = set ? [...set] : [];
    this.groupName = '';
    this.stack = 0;
    for (const peer of peers) peer.restack();
  }

  private restack(): void {
    const name = this.currentGroup();
    if (name !== this.groupName) {
      this.leaveGroup();
      this.groupName = name;
      if (name) {
        const set = groups.get(name) ?? new Set<FabPlacement>();
        set.add(this);
        groups.set(name, set);
      }
    }
    if (!name || !this.connected) return;
    const position = this.effective.position;
    const members = [...(groups.get(name) ?? [])]
      .filter(
        (member) => member.effective.position === position && member.shown,
      )
      .sort(
        (a, b) =>
          b.host.priority - a.host.priority ||
          (a.host.compareDocumentPosition(b.host) &
          Node.DOCUMENT_POSITION_FOLLOWING
            ? -1
            : 1),
      );
    const gap = clamp(this.host.groupGap, 0, MAX_GROUP_GAP, DEFAULT_GROUP_GAP);
    const offsets = stackOffsets(
      members.map((member) => ({
        priority: member.host.priority,
        height:
          member.host.getBoundingClientRect().height ||
          member.host.offsetHeight,
      })),
      gap,
    );
    for (const peer of groups.get(name) ?? []) {
      const index = members.indexOf(peer);
      const next = index < 0 ? 0 : (offsets[index] ?? 0);
      if (peer.stack !== next) {
        peer.stack = next;
        peer.apply();
      }
    }
  }

  // ----- dragging -----

  private area(): { width: number; height: number; left: number; top: number } {
    const view = this.view as Window;
    const parent = this.host.offsetParent;
    if (this.host.mode === 'anchored' && parent) {
      const rect = parent.getBoundingClientRect();
      return {
        width: rect.width,
        height: rect.height,
        left: rect.left,
        top: rect.top,
      };
    }
    return {
      width: view.innerWidth,
      height: view.innerHeight,
      left: 0,
      top: 0,
    };
  }

  private bounds() {
    const own = this.host.getBoundingClientRect();
    const area = this.area();
    return {
      area,
      own,
      free: {
        width: area.width - own.width,
        height: area.height - own.height,
        margin: this.effective.offset,
      },
    };
  }

  private clampDrag(): void {
    if (!this.drag || !this.view) return;
    const { free } = this.bounds();
    const next = snapPoint(this.drag, free, 'none');
    if (next.x !== this.drag.x || next.y !== this.drag.y) this.drag = next;
  }

  private storageKey(): string | undefined {
    const key = this.host.persistKey;
    return typeof key === 'string' && KEY_PATTERN.test(key)
      ? `${STORAGE_PREFIX}${key}`
      : undefined;
  }

  private restore(): void {
    if (this.restored || !this.host.movable || !this.view) return;
    this.restored = true;
    const key = this.storageKey();
    if (!key || !this.effective.position) return;
    let stored: string | null = null;
    try {
      stored = this.view.localStorage.getItem(key);
    } catch {
      return;
    }
    const ratio = parseStoredPoint(stored);
    if (!ratio) return;
    const { free } = this.bounds();
    const spanX = Math.max(0, free.width - 2 * free.margin.x);
    const spanY = Math.max(0, free.height - 2 * free.margin.y);
    this.drag = {
      x: free.margin.x + ratio.x * spanX,
      y: free.margin.y + ratio.y * spanY,
    };
    this.apply();
  }

  private persist(): void {
    const key = this.storageKey();
    if (!key || !this.drag || !this.view) return;
    const { free } = this.bounds();
    const spanX = Math.max(1, free.width - 2 * free.margin.x);
    const spanY = Math.max(1, free.height - 2 * free.margin.y);
    const value = {
      x: clamp((this.drag.x - free.margin.x) / spanX, 0, 1),
      y: clamp((this.drag.y - free.margin.y) / spanY, 0, 1),
    };
    try {
      this.view.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage may be unavailable; the position is still kept for this page.
    }
  }

  /** Forgets the dragged position (and the stored one) and returns to `position`. */
  reset(): void {
    this.drag = undefined;
    const key = this.storageKey();
    try {
      if (key) this.view?.localStorage.removeItem(key);
    } catch {
      // Ignored: nothing was stored.
    }
    this.apply();
  }

  private get canMove(): boolean {
    return (
      this.host.movable &&
      !this.host.disabled &&
      this.effective.position !== undefined &&
      this.view !== null
    );
  }

  private currentPoint(): { x: number; y: number } {
    if (this.drag) return this.drag;
    const { own, area } = this.bounds();
    return { x: own.left - area.left, y: own.top - area.top };
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (!this.canMove || (event.button !== undefined && event.button !== 0))
      return;
    const view = this.view as Window;
    const point = this.currentPoint();
    this.start = {
      id: event.pointerId,
      px: event.clientX,
      py: event.clientY,
      x: point.x,
      y: point.y,
      moved: false,
    };
    const move = (e: Event) => this.onPointerMove(e as PointerEvent);
    const end = (e: Event) => {
      view.removeEventListener('pointermove', move);
      view.removeEventListener('pointerup', end);
      view.removeEventListener('pointercancel', end);
      this.onPointerEnd(e as PointerEvent);
    };
    view.addEventListener('pointermove', move);
    view.addEventListener('pointerup', end);
    view.addEventListener('pointercancel', end);
  };

  private onPointerMove(event: PointerEvent): void {
    const start = this.start;
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.px;
    const dy = event.clientY - start.py;
    if (!start.moved && Math.hypot(dx, dy) < DRAG_START_PX) return;
    start.moved = true;
    const { free } = this.bounds();
    this.drag = snapPoint({ x: start.x + dx, y: start.y + dy }, free, 'none');
    this.apply();
  }

  private onPointerEnd(event: PointerEvent): void {
    const start = this.start;
    this.start = undefined;
    if (!start || !start.moved || event.type === 'pointercancel') return;
    this.justDragged = true;
    setTimeout(() => (this.justDragged = false), 0);
    this.settle('drag');
  }

  private settle(reason: 'drag' | 'keyboard'): void {
    if (!this.drag) return;
    const snap = FAB_SNAPS.includes(this.host.snap) ? this.host.snap : 'edge';
    this.drag = snapPoint(this.drag, this.bounds().free, snap);
    this.apply();
    this.persist();
    this.host.emitPlacement('move', { x: this.drag.x, y: this.drag.y, reason });
  }

  private readonly onClick = (event: Event): void => {
    if (!this.justDragged) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (!this.canMove || !event.altKey || event.ctrlKey || event.metaKey)
      return;
    if (!MOVE_KEYS.includes(event.key)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
    const point = this.currentPoint();
    const dx =
      event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0;
    const dy =
      event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0;
    this.drag = snapPoint(
      { x: point.x + dx, y: point.y + dy },
      this.bounds().free,
      'none',
    );
    this.apply();
    this.persist();
    this.host.emitPlacement('move', {
      x: this.drag.x,
      y: this.drag.y,
      reason: 'keyboard',
    });
    this.host.announce('moved');
  };
}
