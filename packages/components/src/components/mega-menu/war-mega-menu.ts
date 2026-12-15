import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import {
  megaInTriangle,
  megaInWindow,
  megaOrderByUse,
  megaSearchLinks,
  megaText,
  megaTypeAhead,
  megaVisibleItems,
  type WarMegaMenuFeatured,
  type WarMegaMenuItem,
  type WarMegaMenuLink,
  type WarMegaMenuPanel,
  type WarMegaMenuPoint,
  type WarMegaMenuSection,
} from './mega-menu-model.js';
import { megaBottomBarSplit } from './mega-menu-extras.js';
import { megaMenuStyles } from './mega-menu-styles.js';
import { en as megaMenuMessages } from '@warlockcode/warui-core/i18n/messages/mega-menu';
import { registerMessages } from '../../base/messages.js';

registerMessages('mega-menu', 'en', megaMenuMessages);

export interface WarMegaMenuState {
  open: string;
  tab: string;
  pinned: string[];
  collapsed: boolean;
  mobileOpen: boolean;
  drill: string;
  visible: string[];
  overflow: string[];
  version: number;
}

const registry = new Set<WarMegaMenu>();

/**
 * @tag war-mega-menu
 *
 * A navigation bar whose items open large panels of links. Items come from
 * `items` or from the children: a link, or an element with `data-label`
 * holding `data-heading` groups of links.
 *
 * @fires war-menu-open - A panel opened.
 * @fires war-menu-close - A panel closed.
 * @fires war-before-open - Cancelable; a panel is about to open.
 * @fires war-link-click - A link was used.
 * @fires war-navigate - Cancelable; a link is about to navigate.
 * @fires war-menu-update - The items were replaced.
 * @fires war-search - The search text changed.
 * @csspart bar
 * @csspart item
 * @csspart panel
 * @csspart link
 * @csspart backdrop
 * @csspart trail
 * @slot start - Brand area before the items.
 * @slot end - Utilities after the items.
 * @slot - Markup items.
 * @cssprop --war-mega-bg - Bar and panel background.
 * @cssprop --war-mega-accent - Accent colour.
 * @cssprop --war-mega-panel-max - Widest contained panel.
 */
export class WarMegaMenu extends WarKitElement {
  static readonly suffix = 'mega-menu';

  static override styles = [WarKitElement.styles as never, megaMenuStyles];

  static override properties = {
    ...WarKitElement.properties,
    items: { attribute: false },
    version: { type: Number },
    pattern: {},
    trigger: {},
    openDelay: { type: Number, attribute: 'open-delay' },
    closeDelay: { type: Number, attribute: 'close-delay' },
    safeTriangle: { type: Boolean, attribute: 'safe-triangle' },
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    closeOnScroll: { type: Boolean, attribute: 'close-on-scroll' },
    animation: {},
    backdrop: { type: Boolean },
    sticky: { reflect: true },
    orientation: { reflect: true },
    barStyle: { attribute: 'bar-style' },
    variant: { reflect: true },
    width: {},
    columns: { type: Number },
    collapseBelow: { type: Number, attribute: 'collapse-below' },
    mobileMode: { attribute: 'mobile-mode' },
    overflow: {},
    searchable: { type: Boolean },
    currentHref: { attribute: 'current-href' },
    matchMode: { attribute: 'match-mode' },
    userRoles: { attribute: false },
    orderBy: { attribute: 'order-by' },
    trackUsage: { type: Boolean, attribute: 'track-usage' },
    showRecent: { type: Boolean, attribute: 'show-recent' },
    showTrail: { type: Boolean, attribute: 'show-trail' },
    skipTarget: { attribute: 'skip-target' },
    roving: { type: Boolean },
    focusReturn: { type: Boolean, attribute: 'focus-return' },
    safeAreas: { type: Boolean, attribute: 'safe-areas', reflect: true },
    moreItems: { type: Number, attribute: 'more-items' },
    fallback: { type: Boolean, reflect: true },
    printLayout: { type: Boolean, attribute: 'print-layout', reflect: true },
    now: { attribute: false },
  };

  declare items: WarMegaMenuItem[];
  declare version: number;
  declare pattern: 'disclosure' | 'menu';
  declare trigger: 'hover' | 'click' | 'both';
  declare openDelay: number;
  declare closeDelay: number;
  declare safeTriangle: boolean;
  declare openOnFocus: boolean;
  declare closeOnScroll: boolean;
  declare animation: 'none' | 'fade' | 'slide';
  declare backdrop: boolean;
  declare sticky: 'none' | 'sticky' | 'hide-on-scroll';
  declare orientation: 'horizontal' | 'vertical';
  declare barStyle: 'plain' | 'underline' | 'pills';
  declare variant: 'solid' | 'overlay';
  declare width: 'contained' | 'full';
  declare columns: number;
  declare collapseBelow: number;
  declare mobileMode: 'accordion' | 'drilldown' | 'drawer' | 'bottom';
  declare overflow: 'none' | 'more';
  declare searchable: boolean;
  declare currentHref: string;
  declare matchMode: 'exact' | 'prefix';
  declare userRoles: string[];
  declare orderBy: 'source' | 'frequent';
  declare trackUsage: boolean;
  declare showRecent: boolean;
  declare showTrail: boolean;
  declare skipTarget: string;
  declare roving: boolean;
  declare focusReturn: boolean;
  declare safeAreas: boolean;
  declare moreItems: number;
  declare fallback: boolean;
  declare printLayout: boolean;
  private moreOpen = false;
  declare now: (() => number) | null;

  private opened = '';
  private tabs = new Map<string, string>();
  private pins = new Set<string>();
  private loaded = new Map<string, WarMegaMenuPanel>();
  private loadState = new Map<string, 'loading' | 'error'>();
  private collapsedNow = false;
  private mobileOpen = false;
  private drill = '';
  private sub = '';
  private query = '';
  private card: { text: string; x: number; y: number } | null = null;
  private visibleCount = -1;
  private fitKey = '';
  private hostW = 0;
  private timer = 0;
  private typed = '';
  private typedAt = 0;
  private lastPointer: WarMegaMenuPoint = { x: 0, y: 0 };
  private leavePoint: WarMegaMenuPoint | null = null;
  private lastScroll = 0;
  private markup: WarMegaMenuItem[] = [];
  private observer: ResizeObserver | undefined;
  private mutations: MutationObserver | undefined;
  private usage: {
    counts: Record<string, number>;
    recent: { id: string; label: string; href: string }[];
  } = { counts: {}, recent: [] };
  private active = 0;
  private lastTrigger: HTMLElement | null = null;

  constructor() {
    super();
    this.items = [];
    this.version = 1;
    this.pattern = 'disclosure';
    this.trigger = 'click';
    this.openDelay = 120;
    this.closeDelay = 200;
    this.safeTriangle = true;
    this.openOnFocus = false;
    this.closeOnScroll = false;
    this.animation = 'fade';
    this.backdrop = false;
    this.sticky = 'none';
    this.orientation = 'horizontal';
    this.barStyle = 'plain';
    this.variant = 'solid';
    this.width = 'contained';
    this.columns = 3;
    this.collapseBelow = 0;
    this.mobileMode = 'accordion';
    this.moreItems = 4;
    this.fallback = false;
    this.printLayout = false;
    this.overflow = 'none';
    this.searchable = false;
    this.currentHref = '';
    this.matchMode = 'exact';
    this.userRoles = [];
    this.orderBy = 'source';
    this.trackUsage = false;
    this.showRecent = false;
    this.showTrail = false;
    this.skipTarget = '';
    this.roving = true;
    this.focusReturn = true;
    this.safeAreas = false;
    this.now = null;
  }

  // ------------------------------------------------------- lifecycle

  override connectedCallback(): void {
    super.connectedCallback();
    registry.add(this);
    this.usage = this.load(this.usage, ':usage');
    this.addEventListener('keydown', this.onKey);
    this.addEventListener('focusout', this.onFocusOut);
    this.addEventListener('pointermove', this.onMove);
    this.ownerDocument.addEventListener('pointerdown', this.onOutside, true);
    globalThis.addEventListener?.('scroll', this.onScroll, { passive: true });
    for (const name of ['popstate', 'hashchange', 'war-route-change'])
      globalThis.addEventListener?.(name, this.onRoute);
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.measure());
      this.observer.observe(this);
    }
    if (typeof MutationObserver !== 'undefined') {
      this.mutations = new MutationObserver(() => this.readMarkup());
      this.mutations.observe(this, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
      });
    }
    this.readMarkup();
    this.measure();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    registry.delete(this);
    this.removeEventListener('keydown', this.onKey);
    this.removeEventListener('focusout', this.onFocusOut);
    this.removeEventListener('pointermove', this.onMove);
    this.ownerDocument.removeEventListener('pointerdown', this.onOutside, true);
    globalThis.removeEventListener?.('scroll', this.onScroll);
    for (const name of ['popstate', 'hashchange', 'war-route-change'])
      globalThis.removeEventListener?.(name, this.onRoute);
    this.observer?.disconnect();
    this.mutations?.disconnect();
    clearTimeout(this.timer);
  }

  protected override willUpdate(changed?: PropertyValues): void {
    super.willUpdate(changed);
    if (changed?.has('items') || changed?.has('overflow'))
      this.visibleCount = -1;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.toggleAttribute('data-sticky', this.sticky !== 'none');
    if (changed.has('collapseBelow') && this.hasUpdated) this.measure();
    this.fit();
    if (changed.has('sticky') && this.sticky !== 'hide-on-scroll')
      this.removeAttribute('data-hidden');
  }

  private measure(): void {
    this.hostW = this.getBoundingClientRect().width || this.clientWidth;
    const collapsed = this.collapseBelow > 0 && this.hostW < this.collapseBelow;
    if (collapsed !== this.collapsedNow) {
      this.collapsedNow = collapsed;
      if (!collapsed) {
        this.mobileOpen = false;
        this.drill = '';
      }
      this.closePanel('resize');
    }
    this.visibleCount = -1;
    this.requestUpdate();
  }

  /** Moves top-level items that do not fit into the More menu. */
  private fit(): void {
    if (
      this.overflow !== 'more' ||
      this.collapsedNow ||
      this.orientation === 'vertical'
    )
      return;
    const list = this.renderRoot.querySelector<HTMLElement>('.items');
    if (!list || this.visibleCount !== -1) return;
    const nodes = Array.from(
      list.querySelectorAll<HTMLElement>(':scope > li[data-item]'),
    );
    const more = list.querySelector<HTMLElement>(':scope > li[data-more]');
    const room = list.clientWidth;
    if (!room) return;
    let used = 0;
    let count = nodes.length;
    const reserve = (more?.offsetWidth ?? 80) + 8;
    const total = nodes.reduce((sum, n) => sum + n.offsetWidth + 4, 0);
    if (total > room) {
      count = 0;
      used = 0;
      for (const node of nodes) {
        used += node.offsetWidth + 4;
        if (used + reserve > room) break;
        count++;
      }
    }
    this.visibleCount = count;
    this.requestUpdate();
  }

  // ----------------------------------------------------------- data

  private readMarkup(): void {
    const out: WarMegaMenuItem[] = [];
    for (const child of Array.from(this.children)) {
      if (!(child instanceof HTMLElement) || child.slot) continue;
      const id = child.dataset.item || child.id || `item-${out.length}`;
      if (child instanceof HTMLAnchorElement && !child.dataset.label) {
        out.push({
          id,
          label: child.textContent?.trim() ?? id,
          href: child.getAttribute('href') ?? undefined,
        });
        continue;
      }
      const groups = Array.from(
        child.querySelectorAll<HTMLElement>('[data-heading]'),
      );
      const read = (scope: ParentNode): WarMegaMenuLink[] =>
        Array.from(scope.querySelectorAll<HTMLAnchorElement>('a')).map(
          (a, i) => ({
            id: a.dataset.id || `${id}-${a.textContent?.trim()}-${i}`,
            label: a.textContent?.trim() ?? '',
            href: a.getAttribute('href') ?? undefined,
            description: a.dataset.description,
            badge: a.dataset.badge,
          }),
        );
      const sections: WarMegaMenuSection[] = groups.length
        ? groups.map((g) => ({ heading: g.dataset.heading, links: read(g) }))
        : [{ links: read(child) }];
      out.push({
        id,
        label: child.dataset.label ?? id,
        sections,
        columns: child.dataset.columns
          ? Number(child.dataset.columns)
          : undefined,
        trigger:
          (child.dataset.trigger as WarMegaMenuItem['trigger']) || undefined,
      });
    }
    const same = JSON.stringify(out) === JSON.stringify(this.markup);
    this.markup = out;
    if (!same) {
      this.visibleCount = -1;
      this.requestUpdate();
    }
  }

  /** The items in use after roles, order and markup. */
  get model(): WarMegaMenuItem[] {
    const source = this.items.length ? this.items : this.markup;
    let list = megaVisibleItems(source, this.userRoles);
    if (this.orderBy === 'frequent')
      list = megaOrderByUse(list, this.usage.counts);
    return list;
  }

  private textFor(value: string | Record<string, string> | undefined): string {
    return megaText(value, this.language);
  }

  private panelOf(item: WarMegaMenuItem): WarMegaMenuPanel {
    return { ...item, ...this.loaded.get(item.id) };
  }

  private hasPanel(item: WarMegaMenuItem): boolean {
    return Boolean(
      item.sections?.length ||
      item.tabs?.length ||
      item.load ||
      item.featured ||
      item.footer?.length,
    );
  }

  private clockNow(): number {
    return this.now ? this.now() : this.clock ? this.clock() : Date.now();
  }

  private isCurrent(href: string | undefined): boolean {
    if (!href || !this.currentHref) return false;
    return this.matchMode === 'prefix' && href !== '/'
      ? this.currentHref.startsWith(href)
      : this.currentHref === href;
  }

  private linksOf(item: WarMegaMenuItem): WarMegaMenuLink[] {
    const panel = this.panelOf(item);
    const sections = [
      ...(panel.sections ?? []),
      ...(panel.tabs?.flatMap((t) => t.sections) ?? []),
    ];
    const flat = (links: readonly WarMegaMenuLink[]): WarMegaMenuLink[] =>
      links.flatMap((l) => [l, ...(l.children ? flat(l.children) : [])]);
    return flat([...sections.flatMap((s) => s.links), ...(panel.footer ?? [])]);
  }

  private inTrail(item: WarMegaMenuItem): boolean {
    return (
      this.isCurrent(item.href) ||
      this.linksOf(item).some((l) => this.isCurrent(l.href))
    );
  }

  /** Labels from the top item to the current page. */
  getTrail(): string[] {
    for (const item of this.model) {
      if (this.isCurrent(item.href)) return [this.textFor(item.label)];
      const link = this.linksOf(item).find((l) => this.isCurrent(l.href));
      if (link) return [this.textFor(item.label), this.textFor(link.label)];
    }
    return [];
  }

  // ---------------------------------------------------------- state

  getState(): WarMegaMenuState {
    const model = this.model;
    const count = this.visibleCount < 0 ? model.length : this.visibleCount;
    return {
      open: this.opened,
      tab: this.tabs.get(this.opened) ?? '',
      pinned: [...this.pins],
      collapsed: this.collapsedNow,
      mobileOpen: this.mobileOpen,
      drill: this.drill,
      visible: model.slice(0, count).map((i) => i.id),
      overflow: model.slice(count).map((i) => i.id),
      version: this.version,
    };
  }

  /** Open panel id, or an empty string. */
  get value(): string {
    return this.opened;
  }

  open(id: string, cause = 'api'): boolean {
    const item = this.model.find((i) => i.id === id);
    if (!item || !this.hasPanel(item)) return false;
    if (this.opened === id) return true;
    if (!this.send('before-open', { id, cause }, true)) return false;
    for (const other of registry) if (other !== this) other.closePanel('other');
    clearTimeout(this.timer);
    this.opened = id;
    this.sub = '';
    this.remember(id);
    const first = this.tabLabel(item);
    if (first && !this.tabs.has(id)) this.tabs.set(id, first);
    if (item.load && !this.loaded.has(id)) void this.fetchPanel(item);
    this.send('menu-open', { id, cause });
    this.speak(
      this.text('megaOpened', {
        name: this.textFor(item.label),
        count: this.linksOf(item).length,
      }),
      'verbose',
    );
    this.requestUpdate();
    return true;
  }

  private tabLabel(item: WarMegaMenuItem): string {
    return item.tabs?.[0]?.id ?? '';
  }

  private async fetchPanel(item: WarMegaMenuItem): Promise<void> {
    this.loadState.set(item.id, 'loading');
    this.requestUpdate();
    try {
      const panel = await item.load!();
      this.loaded.set(item.id, panel);
      this.loadState.delete(item.id);
      if (panel.tabs?.[0] && !this.tabs.has(item.id))
        this.tabs.set(item.id, panel.tabs[0].id);
    } catch {
      this.loadState.set(item.id, 'error');
    }
    this.requestUpdate();
  }

  closePanel(cause = 'api'): void {
    clearTimeout(this.timer);
    const id = this.opened;
    if (!id || (this.pins.has(id) && cause !== 'api' && cause !== 'escape'))
      return;
    this.opened = '';
    this.sub = '';
    this.card = null;
    this.send('menu-close', { id, cause });
    if (cause === 'escape' && this.focusReturn) this.lastTrigger?.focus();
    this.requestUpdate();
  }

  closeAll(): void {
    this.pins.clear();
    this.closePanel('api');
    this.mobileOpen = false;
    this.drill = '';
    this.requestUpdate();
  }

  toggle(id: string, cause = 'api'): void {
    if (this.opened === id) this.closePanel(cause === 'api' ? 'api' : cause);
    else this.open(id, cause);
  }

  pin(id: string): void {
    this.pins.add(id);
    this.open(id);
    this.requestUpdate();
  }

  unpin(id: string): void {
    this.pins.delete(id);
    this.requestUpdate();
  }

  setItems(items: WarMegaMenuItem[], version = this.version + 1): void {
    const before = this.model.length;
    this.items = items;
    this.version = version;
    this.send('menu-update', { version, before, after: items.length });
    this.speak(this.text('megaUpdated'), 'minimal');
  }

  setSearch(query: string): WarMegaMenuLink[] {
    this.query = query;
    this.send('search', { query });
    this.requestUpdate();
    return megaSearchLinks(this.model, query, this.language).map((r) => r.link);
  }

  updateBadge(id: string, badge: string | number | undefined): void {
    const item = this.items.find((i) => i.id === id);
    if (!item) return;
    this.items = this.items.map((i) => (i.id === id ? { ...i, badge } : i));
    this.speak(
      this.text('megaBadge', {
        name: this.textFor(item.label),
        badge: String(badge ?? 0),
      }),
    );
  }

  recentLinks(limit = 5): { id: string; label: string; href: string }[] {
    return this.usage.recent.slice(0, limit);
  }

  // ---------------------------------------------------------- events

  private readonly onOutside = (event: PointerEvent): void => {
    if (!this.opened && !this.mobileOpen) return;
    if (event.composedPath().includes(this)) return;
    this.closePanel('outside');
    if (this.mobileOpen && this.mobileMode === 'drawer') {
      this.mobileOpen = false;
      this.requestUpdate();
    }
  };

  private readonly onScroll = (): void => {
    const y = globalThis.scrollY ?? 0;
    if (this.closeOnScroll && this.opened) this.closePanel('scroll');
    if (this.sticky === 'hide-on-scroll') {
      if (y > this.lastScroll + 8 && y > 40 && !this.opened)
        this.setAttribute('data-hidden', '');
      else if (y < this.lastScroll - 8 || y <= 40)
        this.removeAttribute('data-hidden');
    }
    this.lastScroll = y;
  };

  private readonly onRoute = (): void => {
    this.closePanel('route');
    this.mobileOpen = false;
    this.requestUpdate();
  };

  private readonly onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (next && this.contains(next)) return;
    if (next && this.shadowRoot?.contains(next)) return;
    if (this.opened && !this.pins.has(this.opened) && next)
      this.closePanel('blur');
  };

  private readonly onMove = (event: PointerEvent): void => {
    this.lastPointer = { x: event.clientX, y: event.clientY };
  };

  private effectiveTrigger(item: WarMegaMenuItem): 'hover' | 'click' | 'both' {
    return item.trigger ?? this.trigger;
  }

  private enter(item: WarMegaMenuItem, event: PointerEvent): void {
    if (this.collapsedNow || event.pointerType === 'touch') return;
    if (!this.hasPanel(item) || this.effectiveTrigger(item) === 'click') return;
    clearTimeout(this.timer);
    this.leavePoint = null;
    this.timer = setTimeout(() => this.open(item.id, 'hover'), this.openDelay);
  }

  private leave(event: PointerEvent, from: 'item' | 'panel'): void {
    if (this.collapsedNow || event.pointerType === 'touch' || !this.opened)
      return;
    const item = this.model.find((i) => i.id === this.opened);
    if (!item || this.effectiveTrigger(item) === 'click') {
      clearTimeout(this.timer);
      return;
    }
    clearTimeout(this.timer);
    this.leavePoint = { x: event.clientX, y: event.clientY };
    const attempt = (n: number) => {
      const panel = this.renderRoot.querySelector<HTMLElement>('.panel');
      if (
        this.safeTriangle &&
        panel &&
        this.leavePoint &&
        n < 6 &&
        from === 'item'
      ) {
        const r = panel.getBoundingClientRect();
        const inside = megaInTriangle(
          this.lastPointer,
          this.leavePoint,
          { x: r.left, y: r.top },
          { x: r.right, y: r.top },
        );
        const overPanel =
          this.lastPointer.x >= r.left &&
          this.lastPointer.x <= r.right &&
          this.lastPointer.y >= r.top &&
          this.lastPointer.y <= r.bottom;
        if (inside || overPanel) {
          this.timer = setTimeout(() => attempt(n + 1), this.closeDelay);
          return;
        }
      }
      this.closePanel('hover');
    };
    this.timer = setTimeout(() => attempt(0), this.closeDelay);
  }

  private activate(item: WarMegaMenuItem, event: Event): void {
    this.lastTrigger = event.currentTarget as HTMLElement;
    const index = this.model.indexOf(item);
    if (index >= 0) this.active = index;
    if (this.collapsedNow) return;
    if (this.effectiveTrigger(item) === 'hover' && this.opened === item.id)
      return;
    this.toggle(item.id, 'click');
  }

  private onLink(
    link: WarMegaMenuLink,
    item: WarMegaMenuItem,
    event: Event,
  ): void {
    const href = link.href ?? '';
    const id = link.id ?? this.textFor(link.label);
    if (!this.send('navigate', { id, href, item: item.id }, true))
      event.preventDefault();
    this.send('link-click', {
      id,
      href,
      label: this.textFor(link.label),
      item: item.id,
    });
    if (this.trackUsage) {
      const counts = {
        ...this.usage.counts,
        [item.id]: (this.usage.counts[item.id] ?? 0) + 1,
      };
      const recent = [
        { id, label: this.textFor(link.label), href },
        ...this.usage.recent.filter((r) => r.id !== id),
      ].slice(0, 8);
      this.usage = { counts, recent };
      this.store(this.usage, ':usage');
    }
    this.count('link');
    if (!this.pins.has(item.id)) {
      this.closePanel('route');
      if (this.mobileMode === 'drawer') this.mobileOpen = false;
    }
  }

  // --------------------------------------------------------- keyboard

  private bar(): HTMLElement[] {
    return Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>('.items > li > .item'),
    );
  }

  private panelLinks(): HTMLElement[] {
    return Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>(
        '.panel .link:not([aria-disabled="true"]), .panel .tab',
      ),
    );
  }

  private readonly onKey = (event: KeyboardEvent): void => {
    const path = event.composedPath();
    const target = path[0] as HTMLElement;
    const inPanel =
      target.closest?.('.panel') !== null &&
      target.closest?.('.panel') !== undefined;
    const inDrawer =
      target.closest?.('.drawer') !== null &&
      target.closest?.('.drawer') !== undefined;
    if (event.key === 'Escape') {
      if (this.sub) {
        const parent = this.sub;
        this.sub = '';
        this.requestUpdate();
        event.preventDefault();
        void this.updateComplete.then(() =>
          this.renderRoot
            .querySelector<HTMLElement>(`[data-sub="${parent}"]`)
            ?.focus(),
        );
        return;
      }
      if (this.opened) {
        event.preventDefault();
        this.closePanel('escape');
      } else if (this.mobileOpen) {
        this.mobileOpen = false;
        this.drill = '';
        this.requestUpdate();
        this.renderRoot.querySelector<HTMLElement>('.burger')?.focus();
      }
      return;
    }
    if (target instanceof HTMLInputElement) return;
    const vertical = this.orientation === 'vertical';
    const rtl = this.direction === 'rtl';
    const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const prev = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    if (inPanel) {
      const links = this.panelLinks();
      const at = links.indexOf(target);
      const key = event.key;
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        event.preventDefault();
        links[
          (at + (key === 'ArrowDown' ? 1 : -1) + links.length) % links.length
        ]?.focus();
      } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
        const forward = (key === 'ArrowRight') !== rtl;
        const subId = target.dataset.sub;
        if (forward && subId) {
          event.preventDefault();
          this.sub = subId;
          this.requestUpdate();
          void this.updateComplete.then(() =>
            this.renderRoot.querySelector<HTMLElement>('.sub .link')?.focus(),
          );
        } else if (!forward && this.sub) {
          event.preventDefault();
          const parent = this.sub;
          this.sub = '';
          this.requestUpdate();
          void this.updateComplete.then(() =>
            this.renderRoot
              .querySelector<HTMLElement>(`[data-sub="${parent}"]`)
              ?.focus(),
          );
        } else if (this.panelNeighbour(target, links, forward)) {
          event.preventDefault();
        }
      } else if (key === 'Home' || key === 'End') {
        event.preventDefault();
        (key === 'Home' ? links[0] : links[links.length - 1])?.focus();
      } else if (key.length === 1 && !event.ctrlKey && !event.metaKey) {
        this.typeahead(key, links);
      }
      return;
    }
    if (inDrawer) return;
    const items = this.bar();
    const at = items.indexOf(target);
    if (at < 0) return;
    const model = this.model;
    const shown =
      this.visibleCount < 0 ? model : model.slice(0, this.visibleCount);
    if (event.key === next || event.key === prev) {
      event.preventDefault();
      const step = event.key === next ? 1 : -1;
      const to = items[(at + step + items.length) % items.length]!;
      this.focusItem(to, items);
      if (this.pattern === 'menu' && this.opened) {
        const id = to.dataset.id;
        if (id && model.find((i) => i.id === id && this.hasPanel(i)))
          this.open(id, 'keyboard');
      }
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      this.focusItem(
        event.key === 'Home' ? items[0]! : items[items.length - 1]!,
        items,
      );
    } else if (event.key === 'ArrowDown' && !vertical && target.dataset.id) {
      const item =
        shown.find((i) => i.id === target.dataset.id) ??
        model.find((i) => i.id === target.dataset.id);
      if (item && this.hasPanel(item)) {
        event.preventDefault();
        this.lastTrigger = target;
        this.open(item.id, 'keyboard');
        void this.updateComplete.then(() => this.panelLinks()[0]?.focus());
      }
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
      this.typeahead(event.key, items);
    }
  };

  private panelNeighbour(
    from: HTMLElement,
    links: HTMLElement[],
    forward: boolean,
  ): boolean {
    const r = from.getBoundingClientRect();
    let best: HTMLElement | undefined;
    let score = Infinity;
    for (const link of links) {
      if (link === from) continue;
      const b = link.getBoundingClientRect();
      const dx = b.left + b.width / 2 - (r.left + r.width / 2);
      const along = forward ? dx : -dx;
      if (along <= 4) continue;
      const value = along + Math.abs(b.top - r.top) * 3;
      if (value < score) {
        score = value;
        best = link;
      }
    }
    best?.focus();
    return Boolean(best);
  }

  private focusItem(to: HTMLElement, items: HTMLElement[]): void {
    if (this.roving) for (const i of items) i.tabIndex = i === to ? 0 : -1;
    this.active = items.indexOf(to);
    to.focus();
  }

  private typeahead(key: string, nodes: HTMLElement[]): void {
    const now = Date.now();
    this.typed = now - this.typedAt > 600 ? key : this.typed + key;
    this.typedAt = now;
    const labels = nodes.map((n) => n.textContent?.trim() ?? '');
    const at = megaTypeAhead(
      labels,
      this.typed,
      Math.max(
        0,
        nodes.indexOf(this.shadowRoot?.activeElement as HTMLElement),
      ) - (this.typed.length > 1 ? 1 : 0),
    );
    if (at >= 0) nodes[at]?.focus();
  }

  // ----------------------------------------------------------- render

  override asText(): string[] {
    return this.model.map(
      (item) =>
        `${this.textFor(item.label)}: ${this.linksOf(item)
          .map((l) => this.textFor(l.label))
          .join(', ')}`,
    );
  }

  protected override get defaultKeys(): Record<string, string> {
    return {
      'Arrow Left / Right': this.text('megaKeyBar'),
      'Arrow Down': this.text('megaKeyOpen'),
      'Arrow keys in a panel': this.text('megaKeyPanel'),
      Letters: this.text('megaKeyType'),
      Escape: this.text('megaKeyClose'),
    };
  }

  private badge(
    value: string | number | undefined,
  ): TemplateResult | typeof nothing {
    return value === undefined || value === ''
      ? nothing
      : html`<span class="badge" part="badge">${value}</span>`;
  }

  private linkEl(
    link: WarMegaMenuLink,
    item: WarMegaMenuItem,
    menuRole: boolean,
  ): TemplateResult {
    const label = this.textFor(link.label);
    const id = link.id ?? label;
    const external =
      /^https?:\/\//.test(link.href ?? '') &&
      !(link.href ?? '').startsWith(globalThis.location?.origin ?? '\0');
    const hasChildren = Boolean(link.children?.length);
    const current = this.isCurrent(link.href);
    const body = html`${link.icon ? html`<span aria-hidden="true">${link.icon}</span>` : nothing}<span>${this.isolate(label)}${link.description ? html`<small>${link.description}</small>` : nothing}</span>${this.badge(link.badge)}${external ? html`<span aria-hidden="true">↗</span><span class="sr-only">${this.text('megaExternal')}</span>` : nothing}`;
    const preview = link.preview
      ? {
          show: (e: Event) => {
            const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
            const host = this.getBoundingClientRect();
            this.card = {
              text: link.preview!,
              x: r.left - host.left,
              y: r.bottom - host.top + 4,
            };
            this.requestUpdate();
          },
          hide: () => {
            this.card = null;
            this.requestUpdate();
          },
        }
      : null;
    const events = preview
      ? { onenter: preview.show, onleave: preview.hide }
      : null;
    if (hasChildren)
      return html`<li class="flyout" role=${menuRole ? 'none' : nothing}>
        <button
          type="button"
          class="link"
          part="link"
          role=${menuRole ? 'menuitem' : nothing}
          data-sub=${id}
          aria-expanded=${this.sub === id ? 'true' : 'false'}
          aria-haspopup="true"
          @click=${() => {
            this.sub = this.sub === id ? '' : id;
            this.requestUpdate();
          }}
        >
          ${body}<span aria-hidden="true">▸</span>
        </button>
        ${
          this.sub === id
            ? html`<ul
                class="sub"
                data-flyout
                role=${menuRole ? 'menu' : nothing}
              >
                ${link.children!.map((c) => this.linkEl(c, item, menuRole))}
              </ul>`
            : nothing
        }
      </li>`;
    return html`<li role=${menuRole ? 'none' : nothing}>
      <a
        class="link"
        part="link"
        role=${menuRole ? 'menuitem' : nothing}
        href=${link.href ?? '#'}
        target=${link.target ?? (external ? '_blank' : nothing)}
        rel=${external || link.target === '_blank' ? 'noopener noreferrer' : nothing}
        aria-current=${current ? 'page' : nothing}
        aria-disabled=${link.disabled ? 'true' : nothing}
        data-link=${id}
        @click=${(e: Event) => this.onLink(link, item, e)}
        @pointerenter=${events?.onenter ?? nothing}
        @focus=${events?.onenter ?? nothing}
        @pointerleave=${events?.onleave ?? nothing}
        @blur=${events?.onleave ?? nothing}
        >${body}</a
      >
    </li>`;
  }

  private sectionEl(
    section: WarMegaMenuSection,
    item: WarMegaMenuItem,
    menuRole: boolean,
  ): TemplateResult {
    const heading = this.textFor(section.heading);
    return html`<section
      role=${menuRole ? 'group' : nothing}
      aria-label=${heading || nothing}
    >
      ${heading ? html`<h3>${this.isolate(heading)}</h3>` : nothing}
      <ul role=${menuRole ? 'menu' : nothing}>
        ${section.links.map((l) => this.linkEl(l, item, menuRole))}
      </ul>
    </section>`;
  }

  private featuredEl(
    featured: WarMegaMenuFeatured | undefined,
    item: WarMegaMenuItem,
  ): TemplateResult | typeof nothing {
    if (
      !featured ||
      !megaInWindow(this.clockNow(), featured.from, featured.until)
    )
      return nothing;
    return html`<aside class="featured" part="featured">
      ${featured.image ? html`<img src=${featured.image} alt="" loading="lazy" />` : nothing}
      <strong>${this.isolate(featured.title)}</strong>
      ${featured.text ? html`<p>${featured.text}</p>` : nothing}
      ${featured.href ? html`<a class="link" part="link" href=${featured.href} @click=${(e: Event) => this.onLink({ id: featured.title, label: featured.title, href: featured.href }, item, e)}>${featured.cta ?? this.text('megaMore')}</a>` : nothing}
    </aside>`;
  }

  private panelBody(item: WarMegaMenuItem): TemplateResult {
    const menuRole = this.pattern === 'menu';
    const panel = this.panelOf(item);
    const state = this.loadState.get(item.id);
    if (state === 'loading')
      return html`<p role="status">${this.text('kitLoading')}</p>`;
    if (state === 'error')
      return html`<p role="alert">
        ${this.text('kitFailed')}
        <button
          type="button"
          class="link"
          @click=${() => void this.fetchPanel(item)}
        >
          ${this.text('kitRetry')}
        </button>
      </p>`;
    const cols = item.columns ?? this.columns;
    const query = this.query.trim().toLowerCase();
    const filter = (
      sections: readonly WarMegaMenuSection[] | undefined,
    ): WarMegaMenuSection[] =>
      (sections ?? [])
        .map((s) => ({
          ...s,
          links: query
            ? s.links.filter((l) =>
                `${this.textFor(l.label)} ${l.description ?? ''}`
                  .toLowerCase()
                  .includes(query),
              )
            : s.links,
        }))
        .filter((s) => s.links.length);
    let content: TemplateResult;
    let featured = panel.featured;
    if (panel.tabs?.length) {
      const current = this.tabs.get(item.id) ?? panel.tabs[0]!.id;
      const tab = panel.tabs.find((t) => t.id === current) ?? panel.tabs[0]!;
      featured = tab.featured ?? featured;
      content = html`<div class="tabs">
        <div class="tablist" role="tablist" aria-orientation="vertical">
          ${panel.tabs.map(
            (t) =>
              html`<button
                type="button"
                class="tab"
                role="tab"
                aria-selected=${t.id === tab.id ? 'true' : 'false'}
                aria-controls="tp-${item.id}"
                @click=${() => {
                  this.tabs.set(item.id, t.id);
                  this.requestUpdate();
                }}
              >
                ${this.textFor(t.label)}
              </button>`,
          )}
        </div>
        <div
          id="tp-${item.id}"
          role="tabpanel"
          class="body"
          style="--_cols:${cols}"
        >
          ${filter(tab.sections).map((s) => this.sectionEl(s, item, menuRole))}
        </div>
      </div>`;
    } else {
      const sections = filter(panel.sections);
      content = sections.length
        ? html`<div class="body" style="--_cols:${cols}">
            ${sections.map((s) => this.sectionEl(s, item, menuRole))}
          </div>`
        : html`<p part="empty">
            ${query ? this.text('megaNoResults') : this.text('kitEmpty')}
          </p>`;
    }
    const feat = this.featuredEl(featured, item);
    return html`<div class="layout" ?data-featured=${feat !== nothing}>
        ${content}${feat}
      </div>
      ${
        panel.footer?.length
          ? html`<ul
              class="footer"
              part="footer"
              role=${menuRole ? 'menu' : nothing}
            >
              ${panel.footer.map((l) => this.linkEl(l, item, menuRole))}
            </ul>`
          : nothing
      }
      <slot name="panel-${item.id}"></slot>`;
  }

  private itemEl(item: WarMegaMenuItem, index: number): TemplateResult {
    const label = this.textFor(item.label);
    const panel = this.hasPanel(item);
    const menu = this.pattern === 'menu';
    const open = this.opened === item.id;
    const tab = this.roving ? (index === this.active ? 0 : -1) : 0;
    const trail = this.inTrail(item);
    const common = html`${this.isolate(label)}${this.badge(item.badge)}${panel ? html`<span aria-hidden="true">▾</span>` : nothing}`;
    return html`<li role=${menu ? 'none' : nothing} data-item=${item.id}>
      ${
        panel
          ? html`<button
              type="button"
              class="item"
              part="item"
              data-id=${item.id}
              role=${menu ? 'menuitem' : nothing}
              aria-haspopup=${menu ? 'true' : nothing}
              aria-expanded=${open ? 'true' : 'false'}
              aria-controls=${open ? `panel-${item.id}` : nothing}
              ?data-trail=${trail}
              tabindex=${tab}
              @click=${(e: Event) => this.activate(item, e)}
              @pointerenter=${(e: PointerEvent) => this.enter(item, e)}
              @pointerleave=${(e: PointerEvent) => this.leave(e, 'item')}
              @focus=${() => {
                if (this.openOnFocus && !this.collapsedNow)
                  this.open(item.id, 'focus');
              }}
            >
              ${common}
            </button>`
          : html`<a
              class="item"
              part="item"
              data-id=${item.id}
              role=${menu ? 'menuitem' : nothing}
              href=${item.href ?? '#'}
              aria-current=${this.isCurrent(item.href) ? 'page' : nothing}
              ?data-trail=${trail}
              tabindex=${tab}
              @click=${(e: Event) => this.onLink({ id: item.id, label: item.label, href: item.href }, item, e)}
              >${common}</a
            >`
      }
    </li>`;
  }

  private mobile(model: WarMegaMenuItem[]): TemplateResult {
    const drawer = this.mobileMode === 'drawer';
    const drilled =
      this.mobileMode === 'drilldown'
        ? model.find((i) => i.id === this.drill)
        : undefined;
    const menu = this.pattern === 'menu';
    return html`<div
      class="drawer"
      id="mobile-menu"
      part="drawer"
      data-mode=${this.mobileMode}
      @pointerdown=${(e: PointerEvent) => this.swipe(e)}
    >
      ${
        drawer
          ? html`<button
              type="button"
              class="back"
              @click=${() => {
                this.mobileOpen = false;
                this.requestUpdate();
              }}
            >
              ${this.text('megaClose')}
            </button>`
          : nothing
      }
      ${this.searchable ? this.searchBox() : nothing}
      ${
        drilled
          ? html`<button
                type="button"
                class="back"
                @click=${() => {
                  this.drill = '';
                  this.requestUpdate();
                }}
              >
                ‹ ${this.text('megaBack')}
              </button>
              <h3>${this.textFor(drilled.label)}</h3>
              ${this.panelBody({ ...drilled, columns: 1 })}`
          : html`<ul role=${menu ? 'menu' : nothing}>
              ${model.map((item) => {
                const panel = this.hasPanel(item);
                const open = this.opened === item.id;
                return html`<li role=${menu ? 'none' : nothing}>
                  ${
                    panel
                      ? html`<button
                            type="button"
                            class="item"
                            part="item"
                            aria-expanded=${this.mobileMode === 'drilldown' ? nothing : open ? 'true' : 'false'}
                            @click=${() => {
                              if (this.mobileMode === 'drilldown') {
                                this.drill = item.id;
                                if (item.load && !this.loaded.has(item.id))
                                  void this.fetchPanel(item);
                                this.requestUpdate();
                              } else if (open) this.closePanel('click');
                              else this.open(item.id, 'click');
                            }}
                          >
                            ${this.textFor(item.label)}${this.badge(item.badge)}<span
                              aria-hidden="true"
                              >${this.mobileMode === 'drilldown' ? '›' : open ? '▴' : '▾'}</span
                            >
                          </button>
                          ${open && this.mobileMode !== 'drilldown' ? html`<div class="panel-inline">${this.panelBody({ ...item, columns: 1 })}</div>` : nothing}`
                      : html`<a
                          class="item"
                          part="item"
                          href=${item.href ?? '#'}
                          @click=${(e: Event) => this.onLink({ id: item.id, label: item.label, href: item.href }, item, e)}
                          >${this.textFor(item.label)}</a
                        >`
                  }
                </li>`;
              })}
            </ul>`
      }
    </div>`;
  }

  private plainList(model: WarMegaMenuItem[], cls: string): TemplateResult {
    const links = (list: readonly WarMegaMenuLink[]): TemplateResult => html`<ul>
      ${list.map(
        (l) =>
          html`<li>
            <a href=${l.href ?? '#'}>${this.textFor(l.label)}</a>${l.children?.length ? links(l.children) : nothing}
          </li>`,
      )}
    </ul>`;
    return html`<nav
      class=${cls}
      part="plain"
      aria-label=${this.label || this.text('megaLabel')}
    >
      <ul>
        ${model.map(
          (item) => html`<li>
            ${item.href ? html`<a href=${item.href}>${this.textFor(item.label)}</a>` : html`<span>${this.textFor(item.label)}</span>`}
            ${this.linksOf(item).length ? links(this.linksOf(item)) : nothing}
          </li>`,
        )}
      </ul>
    </nav>`;
  }

  private bottomBar(model: WarMegaMenuItem[]): TemplateResult {
    const { main, more: rest } = megaBottomBarSplit(model, this.moreItems);
    const entry = (item: WarMegaMenuItem): TemplateResult => html`<li>
      <a
        class="item"
        part="item"
        href=${item.href ?? this.linksOf(item)[0]?.href ?? '#'}
        aria-current=${this.isCurrent(item.href) ? 'page' : nothing}
        @click=${(e: Event) => this.onLink({ id: item.id, label: item.label, href: item.href }, item, e)}
        >${this.textFor(item.label)}${this.badge(item.badge)}</a
      >
    </li>`;
    return html`<div class="drawer" id="mobile-menu" part="drawer" data-mode="bottom">
      ${rest.length && this.moreOpen ? html`<ul class="more">${rest.map(entry)}</ul>` : nothing}
      <ul class="tabbar">
        ${main.map(entry)}
        ${
          rest.length
            ? html`<li>
                <button
                  type="button"
                  class="item more-button"
                  part="item"
                  aria-expanded=${this.moreOpen ? 'true' : 'false'}
                  @click=${() => {
                    this.moreOpen = !this.moreOpen;
                    this.requestUpdate();
                  }}
                >
                  ${this.text('megaMore')}
                </button>
              </li>`
            : nothing
        }
      </ul>
    </div>`;
  }

  private swipe(event: PointerEvent): void {
    if (this.mobileMode !== 'drawer' || event.pointerType === 'mouse') return;
    const start = event.clientX;
    const up = (e: PointerEvent) => {
      this.ownerDocument.removeEventListener('pointerup', up);
      const delta = e.clientX - start;
      if ((this.direction === 'rtl' ? delta : -delta) > 60) {
        this.mobileOpen = false;
        this.requestUpdate();
      }
    };
    this.ownerDocument.addEventListener('pointerup', up);
  }

  private searchBox(): TemplateResult {
    return html`<input
      class="search"
      part="search"
      type="search"
      role="searchbox"
      aria-label=${this.text('megaSearch')}
      placeholder=${this.text('megaSearch')}
      .value=${this.query}
      @input=${(e: Event) => {
        this.setSearch((e.target as HTMLInputElement).value);
      }}
    />`;
  }

  protected override render(): TemplateResult {
    const model = this.model;
    const shown =
      this.visibleCount < 0 || this.overflow !== 'more'
        ? model
        : model.slice(0, this.visibleCount);
    const hidden =
      this.visibleCount < 0 || this.overflow !== 'more'
        ? []
        : model.slice(this.visibleCount);
    const menu = this.pattern === 'menu';
    const openItem = this.opened
      ? model.find((i) => i.id === this.opened)
      : undefined;
    const status =
      this.error || this.loading || !model.length
        ? this.renderStatus(!model.length)
        : null;
    const hits =
      this.query && !this.collapsedNow
        ? megaSearchLinks(model, this.query, this.language)
        : [];
    const more: WarMegaMenuItem | null = hidden.length
      ? {
          id: '__more',
          label: this.text('megaMore'),
          sections: [
            {
              links: hidden.map((h) => ({
                id: h.id,
                label: h.label,
                href: h.href ?? '#',
                children: h.sections?.length
                  ? h.sections.flatMap((s) => s.links)
                  : undefined,
              })),
            },
          ],
          columns: 1,
        }
      : null;
    const panelItem = this.opened === '__more' ? more : openItem;
    if (this.fallback)
      return this.kit(html`${this.plainList(model, 'plain')}${this.renderExtras()}`);
    return this.kit(
      html`<nav aria-label=${this.label || this.text('megaLabel')}>
          ${this.skipTarget ? html`<a class="skip" href=${this.skipTarget}>${this.text('megaSkip')}</a>` : nothing}
          <div
            class="bar"
            part="bar"
            data-orientation=${this.orientation}
            data-style=${this.barStyle}
          >
            <slot name="start"></slot>
            ${
              this.collapsedNow && this.mobileMode === 'bottom'
                ? nothing
                : this.collapsedNow
                ? html`<button
                    type="button"
                    class="burger"
                    aria-expanded=${this.mobileOpen ? 'true' : 'false'}
                    aria-controls="mobile-menu"
                    @click=${() => {
                      this.mobileOpen = !this.mobileOpen;
                      this.drill = '';
                      this.requestUpdate();
                    }}
                  >
                    ☰ <span>${this.text('megaMenuButton')}</span>
                  </button>`
                : html`<ul
                    class="items"
                    role=${menu ? 'menubar' : nothing}
                    aria-label=${menu ? this.label || this.text('megaLabel') : nothing}
                  >
                    ${shown.map((item, i) => this.itemEl(item, i))}
                    ${
                      more
                        ? html`<li data-more role=${menu ? 'none' : nothing}>
                            <button
                              type="button"
                              class="item"
                              part="item"
                              data-id="__more"
                              aria-expanded=${this.opened === '__more' ? 'true' : 'false'}
                              @click=${() => this.toggle('__more', 'click')}
                            >
                              ${this.text('megaMore')}
                              <span aria-hidden="true">▾</span>
                            </button>
                          </li>`
                        : nothing
                    }
                  </ul>`
            }
            ${this.searchable && !this.collapsedNow ? this.searchBox() : nothing}
            <slot name="end"></slot>
            <slot></slot>
          </div>
          ${this.showTrail ? html`<div class="trail" part="trail" aria-label=${this.text('megaTrail')}>${this.getTrail().join(' › ')}</div>` : nothing}
          ${this.showRecent && this.usage.recent.length ? html`<div class="recent" part="recent"><strong>${this.text('megaRecent')}</strong>${this.usage.recent.slice(0, 5).map((r) => html`<a href=${r.href}>${r.label}</a>`)}</div>` : nothing}
          ${status ?? nothing}
          ${
            hits.length && this.query
              ? html`<div
                  class="panel"
                  part="panel"
                  role="region"
                  aria-label=${this.text('megaSearch')}
                  data-animation="none"
                >
                  <ul>
                    ${hits.map((h) =>
                      this.linkEl(
                        h.link,
                        model.find((i) => i.id === h.item)!,
                        false,
                      ),
                    )}
                  </ul>
                </div>`
              : this.query && !this.collapsedNow && !openItem
                ? html`<div class="panel" part="panel" role="status">
                    ${this.text('megaNoResults')}
                  </div>`
                : nothing
          }
          ${
            panelItem && !this.collapsedNow
              ? html`${this.backdrop ? html`<div class="backdrop" part="backdrop" @click=${() => this.closePanel('outside')}></div>` : nothing}
                  <div
                    class="panel"
                    part="panel"
                    id="panel-${panelItem.id}"
                    role=${menu ? 'menu' : 'region'}
                    aria-label=${this.textFor(panelItem.label)}
                    data-width=${panelItem.width ?? this.width}
                    data-animation=${this.animation}
                    @pointerenter=${() => clearTimeout(this.timer)}
                    @pointerleave=${(e: PointerEvent) => this.leave(e, 'panel')}
                  >
                    ${this.panelBody(panelItem)}
                  </div>`
              : nothing
          }
          ${
            this.collapsedNow && this.mobileMode === 'bottom'
              ? this.bottomBar(model)
              : this.collapsedNow && this.mobileOpen
              ? html`${
                  this.mobileMode === 'drawer'
                    ? html`<div
                        class="backdrop"
                        part="backdrop"
                        @click=${() => {
                          this.mobileOpen = false;
                          this.requestUpdate();
                        }}
                      ></div>`
                    : nothing
                }${this.mobile(model)}`
              : nothing
          }
          ${this.card ? html`<div class="card" role="tooltip" part="card" style="inset-inline-start:${this.card.x}px;inset-block-start:${this.card.y}px">${this.card.text}</div>` : nothing}
        </nav>
        ${this.printLayout ? this.plainList(model, 'plain print-only') : nothing}
        ${this.renderExtras()}`,
    );
  }
}

defineWarElement('mega-menu', WarMegaMenu);

declare global {
  interface HTMLElementTagNameMap {
    'war-mega-menu': WarMegaMenu;
  }
}
