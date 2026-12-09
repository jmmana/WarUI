import { html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  flattenAnchorItems,
  nestAnchorHeadings,
  queryDeep,
  type WarAnchorEntry,
  type WarAnchorItem,
} from './anchor-model.js';
import { anchorStyles } from './anchor-styles.js';
import { WarAnchorLink } from './war-anchor-link.js';

export type WarAnchorBehavior = 'smooth' | 'instant';
export type WarAnchorEasing = 'linear' | 'ease-out' | 'ease-in-out';
export type WarAnchorHistoryMode = 'replace' | 'push';
export type WarAnchorRouterMode = 'hash' | 'none';
export type WarAnchorDuplicatePolicy = 'first' | 'last';
export type WarAnchorOrientation = 'vertical' | 'horizontal';
export type WarAnchorVariant = 'default' | 'pills' | 'underline' | 'plain';
export type WarAnchorSize = 'sm' | 'md' | 'lg';
export type WarAnchorDensity = 'compact' | 'comfortable' | 'spacious';
export type WarAnchorIndicator = 'bar' | 'dot' | 'none';
export type WarAnchorTheme = 'auto' | 'light' | 'dark' | 'high-contrast';
export type WarAnchorMotion = 'auto' | 'reduce' | 'full';
export type WarAnchorPlural = Partial<Record<Intl.LDMLPluralRule, string>>;
export type WarAnchorAdapter = (raw: unknown, index: number) => WarAnchorItem;
export interface WarAnchorMessages {
  navigation: string;
  copy: string;
  copied: string;
  top: string;
  empty: string;
  loading: string;
  error: string;
  retry: string;
  expand: string;
  contents: string;
  current: string;
}
export interface WarAnchorChangeDetail {
  value: string;
  values: string[];
}
export interface WarAnchorNavigateDetail {
  id: string;
  href: string;
}
export interface WarAnchorState {
  active: string;
  values: string[];
  count: number;
  progress: number;
  read: string[];
  collapsed: boolean;
}

const EN: WarAnchorMessages = {
  navigation: 'On this page',
  copy: 'Copy link to {label}',
  copied: 'Link copied',
  top: 'Back to top',
  empty: 'No sections',
  loading: 'Loading sections',
  error: 'Sections could not be loaded',
  retry: 'Retry',
  expand: 'Show subsections of {label}',
  contents: 'Contents',
  current: 'Current section: {label}',
};
const ES: WarAnchorMessages = {
  navigation: 'En esta página',
  copy: 'Copiar enlace a {label}',
  copied: 'Enlace copiado',
  top: 'Volver arriba',
  empty: 'Sin secciones',
  loading: 'Cargando secciones',
  error: 'No se pudieron cargar las secciones',
  retry: 'Reintentar',
  expand: 'Mostrar subsecciones de {label}',
  contents: 'Contenido',
  current: 'Sección actual: {label}',
};

const defaultTrue = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};
const EASINGS: Record<WarAnchorEasing, (t: number) => number> = {
  linear: (t) => t,
  'ease-out': (t) => 1 - (1 - t) ** 3,
  'ease-in-out': (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
};
const VIRTUAL_ROW = 32;
const watchers = new WeakMap<EventTarget, Set<() => void>>();

/** One listener per scroll target, shared by every instance that watches it. */
function watch(target: EventTarget, callback: () => void): () => void {
  let set = watchers.get(target);
  if (!set) {
    const callbacks = (set = new Set());
    watchers.set(target, set);
    target.addEventListener(
      'scroll',
      () => callbacks.forEach((each) => each()),
      { passive: true },
    );
  }
  set.add(callback);
  return () => set.delete(callback);
}

/**
 * Table of contents that scrolls to sections and highlights the one being read.
 * Entries come from `items`, `war-anchor-link` children or the headings of
 * the content (`auto-discover`). `value` is the id of the active section.
 * @tag war-anchor
 * @slot header - Content above the list.
 * @slot footer - Content below the list.
 * @slot empty - Shown when there is no entry.
 * @fires {CustomEvent<WarAnchorChangeDetail>} war-change - The active section changed.
 * @fires {CustomEvent<string>} war-value-change - The new `value`, for two-way binding.
 * @fires {CustomEvent<WarAnchorChangeDetail>} war-active-change - Same as `war-change`.
 * @fires {CustomEvent<WarAnchorNavigateDetail>} war-navigate - A link was chosen; cancel it to route yourself.
 * @fires {CustomEvent<{count: number}>} war-ready - The first list was built.
 * @fires {CustomEvent<{id: string, error: string}>} war-error - A target is missing or loading failed.
 * @fires {CustomEvent<{type: string, id: string}>} war-interaction - Local usage record; nothing is sent.
 * @csspart nav - The landmark.
 * @csspart list - The list.
 * @csspart link - One link.
 * @csspart progress - Reading progress bar.
 */
export class WarAnchor extends WarElement {
  static override properties = {
    items: { attribute: false },
    value: { reflect: true },
    label: {},
    heading: {},
    autoDiscover: { type: Boolean, attribute: 'auto-discover' },
    selector: {},
    container: {},
    spy: { converter: defaultTrue },
    offset: { type: Number },
    threshold: { type: Number },
    activateLast: { converter: defaultTrue, attribute: 'activate-last' },
    throttle: { type: Number },
    lockOnClick: { converter: defaultTrue, attribute: 'lock-on-click' },
    multiple: { type: Boolean },
    indicator: { reflect: true },
    sectionProgress: { type: Boolean, attribute: 'section-progress' },
    progress: { type: Boolean },
    trackRead: { type: Boolean, attribute: 'track-read' },
    persistKey: { attribute: 'persist-key' },
    collapsible: { type: Boolean },
    updateHash: { type: Boolean, attribute: 'update-hash' },
    historyMode: { attribute: 'history-mode' },
    routerMode: { attribute: 'router-mode' },
    duplicatePolicy: { attribute: 'duplicate-policy' },
    copyLink: { type: Boolean, attribute: 'copy-link' },
    behavior: {},
    duration: { type: Number },
    easing: {},
    scrollOffset: { type: Number, attribute: 'scroll-offset' },
    offsetFrom: { attribute: 'offset-from' },
    affix: { type: Boolean, reflect: true },
    offsetTop: { type: Number, attribute: 'offset-top' },
    block: {},
    orientation: { reflect: true },
    collapseBelow: { type: Number, attribute: 'collapse-below' },
    followActive: { type: Boolean, attribute: 'follow-active' },
    waitForTarget: { type: Number, attribute: 'wait-for-target' },
    restoreScroll: { type: Boolean, attribute: 'restore-scroll' },
    scrollAncestors: {
      converter: defaultTrue,
      attribute: 'scroll-ancestors',
    },
    interruptible: { converter: defaultTrue },
    motion: { reflect: true },
    variant: { reflect: true },
    size: { reflect: true },
    density: { reflect: true },
    touchTargets: {
      type: Boolean,
      reflect: true,
      attribute: 'touch-targets',
    },
    theme: { reflect: true },
    backToTop: { type: Boolean, attribute: 'back-to-top' },
    observeMutations: { type: Boolean, attribute: 'observe-mutations' },
    printMode: { reflect: true, attribute: 'print-mode' },
    virtual: { type: Boolean },
    strict: { type: Boolean },
    announce: {},
    textAlternative: { type: Boolean, attribute: 'text-alternative' },
    keymap: { attribute: false },
    palette: { attribute: false },
    messages: { attribute: false },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    pluralMessages: { attribute: false },
    sortLabels: { type: Boolean, attribute: 'sort-labels' },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { reflect: true, attribute: 'writing-mode' },
    adapter: { attribute: false },
    rawItems: { attribute: false },
    loadItems: { attribute: false },
    loading: { type: Boolean },
    error: {},
    emptyContent: { attribute: 'empty-content' },
    testId: { attribute: 'test-id' },
    clock: { attribute: false },
    values: { state: true },
    ratio: { state: true },
    sectionRatio: { state: true },
    folded: { state: true },
    note: { state: true },
    narrow: { state: true },
    listScroll: { state: true },
  };

  static override styles: CSSResultGroup = [WarElement.styles, anchorStyles];

  declare items: readonly WarAnchorItem[] | undefined;
  /** Id of the active section. */
  declare value: string;
  declare label: string;
  declare heading: string;
  declare autoDiscover: boolean;
  declare selector: string;
  /** Scrolling element or its selector; the page when unset. */
  declare container: string | HTMLElement | undefined;
  declare spy: boolean;
  /** Distance from the top of the container where a section becomes active. */
  declare offset: number;
  /** Extra tolerance in pixels around `offset`. */
  declare threshold: number;
  declare activateLast: boolean;
  /** Milliseconds between two measurements. */
  declare throttle: number;
  declare lockOnClick: boolean;
  declare multiple: boolean;
  declare indicator: WarAnchorIndicator;
  declare sectionProgress: boolean;
  declare progress: boolean;
  declare trackRead: boolean;
  declare persistKey: string;
  declare collapsible: boolean;
  declare updateHash: boolean;
  declare historyMode: WarAnchorHistoryMode;
  /** `none` leaves the URL and scrolling of links to your router. */
  declare routerMode: WarAnchorRouterMode;
  declare duplicatePolicy: WarAnchorDuplicatePolicy;
  declare copyLink: boolean;
  declare behavior: WarAnchorBehavior;
  declare duration: number;
  declare easing: WarAnchorEasing;
  declare scrollOffset: number;
  /** Selector of a fixed header whose height is added to the offsets. */
  declare offsetFrom: string;
  declare affix: boolean;
  declare offsetTop: number;
  declare block: 'start' | 'center' | 'end';
  declare orientation: WarAnchorOrientation;
  /** Width under which the list folds into a disclosure. */
  declare collapseBelow: number;
  declare followActive: boolean;
  /** Milliseconds to wait for the section named by the URL to appear. */
  declare waitForTarget: number;
  declare restoreScroll: boolean;
  declare scrollAncestors: boolean;
  declare interruptible: boolean;
  declare motion: WarAnchorMotion;
  declare variant: WarAnchorVariant;
  declare size: WarAnchorSize;
  declare density: WarAnchorDensity;
  declare touchTargets: boolean;
  declare theme: WarAnchorTheme;
  declare backToTop: boolean;
  declare observeMutations: boolean;
  declare printMode: 'show' | 'hide';
  declare virtual: boolean;
  /** Reports duplicate and missing targets as soon as the list is built. */
  declare strict: boolean;
  declare announce: 'off' | 'polite';
  declare textAlternative: boolean;
  declare keymap: Record<string, () => unknown> | undefined;
  declare palette: readonly string[] | undefined;
  declare messages: Partial<WarAnchorMessages> | undefined;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare numberingSystem: string;
  declare calendar: string;
  declare timeZone: string;
  /** Header text by plural category; `{count}` is the number of sections. */
  declare pluralMessages: WarAnchorPlural | undefined;
  declare sortLabels: boolean;
  declare pseudoLocale: boolean;
  declare writingMode: string;
  declare adapter: WarAnchorAdapter | undefined;
  declare rawItems: readonly unknown[] | undefined;
  declare loadItems: (() => Promise<readonly WarAnchorItem[]>) | undefined;
  declare loading: boolean;
  declare error: string;
  declare emptyContent: string;
  declare testId: string;
  declare clock: (() => number) | undefined;
  declare private values: string[];
  declare private ratio: number;
  declare private sectionRatio: number;
  declare private folded: string[];
  declare private note: string;
  declare private narrow: boolean;
  declare private listScroll: number;

  /** Recent `war-*` events, newest last. */
  readonly eventLog: { type: string; detail: unknown; at: number }[] = [];

  private discovered: WarAnchorItem[] | undefined;
  private loaded: readonly WarAnchorItem[] | undefined;
  private read = new Set<string>();
  private readonly stats = new Map<string, number>();
  private timer?: ReturnType<typeof setTimeout>;
  private frame = 0;
  private lockedUntil = '';
  private lockTimer?: ReturnType<typeof setTimeout>;
  private unwatch: (() => void) | undefined;
  private mutations: MutationObserver | undefined;
  private waiting: MutationObserver | undefined;
  private resizer: ResizeObserver | undefined;
  private renders = 0;
  private measures = 0;
  private lastSummary = '';
  private ready = false;

  constructor() {
    super();
    Object.assign(this, {
      value: '',
      label: '',
      heading: '',
      autoDiscover: false,
      selector: 'h1, h2, h3',
      spy: true,
      offset: 0,
      threshold: 4,
      activateLast: true,
      throttle: 50,
      lockOnClick: true,
      multiple: false,
      indicator: 'bar',
      sectionProgress: false,
      progress: false,
      trackRead: false,
      persistKey: '',
      collapsible: false,
      updateHash: false,
      historyMode: 'replace',
      routerMode: 'hash',
      duplicatePolicy: 'first',
      copyLink: false,
      behavior: 'smooth',
      duration: 300,
      easing: 'ease-in-out',
      scrollOffset: 0,
      offsetFrom: '',
      affix: false,
      offsetTop: 0,
      block: 'start',
      orientation: 'vertical',
      collapseBelow: 0,
      followActive: false,
      waitForTarget: 0,
      restoreScroll: false,
      scrollAncestors: true,
      interruptible: true,
      motion: 'auto',
      variant: 'default',
      size: 'md',
      density: 'comfortable',
      touchTargets: false,
      theme: 'auto',
      backToTop: false,
      observeMutations: false,
      printMode: 'show',
      virtual: false,
      strict: false,
      announce: 'off',
      textAlternative: false,
      numberingSystem: '',
      calendar: '',
      timeZone: '',
      sortLabels: false,
      pseudoLocale: false,
      writingMode: '',
      loading: false,
      error: '',
      emptyContent: '',
      testId: '',
      values: [],
      ratio: 0,
      sectionRatio: 0,
      folded: [],
      note: '',
      narrow: false,
      listScroll: 0,
    });
  }

  /** Registers the element under another prefix, for micro frontends. */
  static registerAs(prefix: string, registry?: CustomElementRegistry): string {
    return defineWarElement('anchor', class extends WarAnchor {}, {
      prefix,
      ...(registry ? { registry } : {}),
    });
  }

  private get view(): Window | null {
    return this.ownerDocument.defaultView;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const refresh = () => this.refresh();
    this.addEventListener('war-anchor-link-change', refresh);
    const pop = () => {
      if (this.restoreScroll) void this.openHash();
    };
    const resize = () => this.schedule();
    this.view?.addEventListener('popstate', pop);
    this.view?.addEventListener('resize', resize);
    // A new language reformats numbers, dates and built-in texts.
    const language =
      typeof MutationObserver === 'undefined'
        ? undefined
        : new MutationObserver(() => this.requestUpdate());
    language?.observe(this, { attributeFilter: ['lang', 'dir'] });
    language?.observe(this.ownerDocument.documentElement, {
      attributeFilter: ['lang', 'dir'],
    });
    this.disposables.add(() => {
      this.removeEventListener('war-anchor-link-change', refresh);
      this.view?.removeEventListener('popstate', pop);
      this.view?.removeEventListener('resize', resize);
      language?.disconnect();
      this.detach();
    });
    this.restoreRead();
    if (this.hasUpdated) this.attach();
  }

  private detach(): void {
    this.unwatch?.();
    this.mutations?.disconnect();
    this.waiting?.disconnect();
    this.resizer?.disconnect();
    clearTimeout(this.timer);
    clearTimeout(this.lockTimer);
    this.view?.cancelAnimationFrame?.(this.frame);
  }

  /** Removes the element and everything it listens to. */
  destroy(): void {
    this.remove();
  }

  /** The scrolling element, or `null` for the page. */
  private get scroller(): HTMLElement | null {
    const wanted = this.container;
    if (!wanted) return null;
    if (typeof wanted !== 'string') return wanted;
    const root = this.getRootNode() as Document | ShadowRoot;
    return (
      root.querySelector<HTMLElement>(wanted) ??
      this.ownerDocument.querySelector<HTMLElement>(wanted)
    );
  }

  private attach(): void {
    this.detach();
    const scroller = this.scroller;
    this.unwatch = watch(scroller ?? this.ownerDocument, () => this.schedule());
    if (
      (this.observeMutations || this.autoDiscover) &&
      typeof MutationObserver !== 'undefined'
    ) {
      this.mutations = new MutationObserver(() => this.refresh());
      this.mutations.observe(scroller ?? this.ownerDocument.body, {
        childList: true,
        subtree: true,
      });
    }
    if (this.collapseBelow && typeof ResizeObserver !== 'undefined') {
      this.resizer = new ResizeObserver(([entry]) => {
        this.narrow = !!entry && entry.contentRect.width < this.collapseBelow;
      });
      this.resizer.observe(this);
    }
  }

  /** Rebuilds the list from its source and measures again. */
  refresh(): void {
    if (this.autoDiscover) this.discover();
    this.requestUpdate();
    void this.updateComplete.then(() => this.measure());
  }

  private discover(): void {
    const root = this.scroller ?? this.ownerDocument.body;
    const headings = [...root.querySelectorAll<HTMLElement>(this.selector)]
      .filter((heading) => !this.contains(heading))
      .map((heading, index) => {
        const label =
          heading.dataset['anchorLabel'] ?? heading.textContent?.trim() ?? '';
        heading.id ||= `${
          label
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, '-')
            .replace(/^-|-$/g, '') || 'section'
        }-${index + 1}`;
        return {
          id: heading.id,
          label,
          level: Number(/^H(\d)$/.exec(heading.tagName)?.[1] ?? 1),
        };
      });
    const next = nestAnchorHeadings(headings);
    if (JSON.stringify(next) !== JSON.stringify(this.discovered))
      this.discovered = next;
  }

  private source(): readonly WarAnchorItem[] {
    if (this.loadItems) return this.loaded ?? [];
    if (this.adapter && this.rawItems) return this.rawItems.map(this.adapter);
    if (this.items) return this.items;
    if (this.autoDiscover) return this.discovered ?? [];
    return [...this.children]
      .filter((child): child is WarAnchorLink => child instanceof WarAnchorLink)
      .map((child) => ({
        id: child.href.replace(/^.*#/, '') || child.href,
        href: child.href,
        label: child.label || child.textContent?.trim() || child.href,
        icon: child.icon,
        badge: child.badge,
        disabled: child.disabled,
      }));
  }

  /** Visible entries in order. */
  entries(): WarAnchorEntry[] {
    let items = this.source();
    if (this.sortLabels) {
      const collator = new Intl.Collator(this.locale);
      items = [...items].sort((a, b) => collator.compare(a.label, b.label));
    }
    return flattenAnchorItems(items);
  }

  /** The section element of an entry. */
  targetOf(id: string): HTMLElement | null {
    const item = this.entries().find((entry) => entry.item.id === id)?.item;
    const href = item?.href ?? `#${id}`;
    const selector =
      item?.target ??
      (href.startsWith('#') ? `[id="${CSS.escape(href.slice(1))}"]` : '');
    if (!selector) return null;
    let found: Element[] = [];
    try {
      found = queryDeep(this.scroller ?? this.ownerDocument, selector);
      if (!found.length && this.scroller)
        found = queryDeep(this.ownerDocument, selector);
    } catch {
      return null;
    }
    return (
      ((this.duplicatePolicy === 'last' ? found.at(-1) : found[0]) as
        HTMLElement | undefined) ?? null
    );
  }

  private get fixedOffset(): number {
    const header = this.offsetFrom
      ? this.ownerDocument.querySelector<HTMLElement>(this.offsetFrom)
      : null;
    return header?.getBoundingClientRect().height ?? 0;
  }

  private schedule(): void {
    if (this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.measure();
    }, this.throttle);
  }

  /** Reads section positions and updates the active entry and progress. */
  measure(): void {
    if (!this.isConnected) return;
    this.measures++;
    const scroller = this.scroller;
    const box = scroller?.getBoundingClientRect();
    const top = box?.top ?? 0;
    const height = scroller?.clientHeight ?? this.view?.innerHeight ?? 0;
    const root = scroller ?? this.ownerDocument.documentElement;
    const range = root.scrollHeight - height;
    const position = scroller?.scrollTop ?? this.view?.scrollY ?? 0;
    this.ratio = range > 0 ? Math.min(1, Math.max(0, position / range)) : 0;
    if (!this.spy) return;
    const line = this.offset + this.fixedOffset + this.threshold;
    const sections = this.entries()
      .filter((entry) => !entry.item.disabled && !entry.item.external)
      .flatMap((entry) => {
        const target = this.targetOf(entry.item.id);
        if (!target) return [];
        const rect = target.getBoundingClientRect();
        return [{ id: entry.item.id, top: rect.top - top, rect }];
      })
      .sort((a, b) => a.top - b.top);
    if (!sections.length) return;
    let index = 0;
    sections.forEach((section, at) => {
      if (section.top <= line) index = at;
    });
    if (this.activateLast && range > 0 && position >= range - 1)
      index = sections.length - 1;
    const current = sections[index]!;
    const end = sections[index + 1]?.top ?? current.top + current.rect.height;
    const span = end - current.top;
    this.sectionRatio =
      span > 0 ? Math.min(1, Math.max(0, (line - current.top) / span)) : 0;
    if (this.trackRead)
      for (const passed of sections.slice(0, index)) this.markRead(passed.id);
    if (this.lockedUntil) return;
    const visible = this.multiple
      ? sections
          .filter(
            (section, at) =>
              section.top < height && (sections[at + 1]?.top ?? Infinity) > 0,
          )
          .map((section) => section.id)
      : [current.id];
    this.activate(current.id, visible);
  }

  private activate(id: string, values = [id]): void {
    if (id === this.value && values.join() === this.values.join()) return;
    this.value = id;
    this.values = values;
    const detail = { value: id, values };
    this.fire('value-change', id);
    this.fire('change', detail);
    this.fire('active-change', detail);
    if (this.announce === 'polite') {
      const label = this.entries().find((e) => e.item.id === id)?.item.label;
      this.note = this.text('current', { label: label ?? id });
    }
    if (this.followActive)
      void this.updateComplete.then(() => {
        const list =
          this.renderRoot.querySelector<HTMLElement>('[part="list"]');
        const link = this.link(id);
        if (!list || !link) return;
        const delta =
          link.getBoundingClientRect().top - list.getBoundingClientRect().top;
        list.scrollTop += delta - list.clientHeight / 2;
      });
  }

  private get reduced(): boolean {
    if (this.motion === 'reduce' || this.behavior === 'instant') return true;
    return (
      this.motion !== 'full' &&
      !!this.view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
  }

  private scrollingAncestors(target: HTMLElement): HTMLElement[] {
    const out: HTMLElement[] = [];
    let node = target.parentElement;
    while (node && node !== this.ownerDocument.documentElement) {
      if (
        node.scrollHeight > node.clientHeight &&
        /auto|scroll/.test(getComputedStyle(node).overflowY)
      )
        out.push(node);
      node = node.parentElement;
    }
    return out;
  }

  private position(target: HTMLElement, box: HTMLElement | null): number {
    const height = box?.clientHeight ?? this.view?.innerHeight ?? 0;
    const rect = target.getBoundingClientRect();
    const current = box?.scrollTop ?? this.view?.scrollY ?? 0;
    const relative = rect.top - (box?.getBoundingClientRect().top ?? 0);
    const offset = this.scrollOffset + this.fixedOffset;
    if (this.block === 'center')
      return current + relative - (height - rect.height) / 2;
    if (this.block === 'end')
      return current + relative - (height - rect.height);
    return current + relative - offset;
  }

  private glide(box: HTMLElement | null, to: number): Promise<void> {
    const view = this.view;
    const write = (top: number) => {
      if (box) box.scrollTop = top;
      else view?.scrollTo?.(view.scrollX, top);
    };
    const from = box?.scrollTop ?? view?.scrollY ?? 0;
    view?.cancelAnimationFrame?.(this.frame);
    if (this.reduced || !this.duration || !view?.requestAnimationFrame) {
      write(to);
      return Promise.resolve();
    }
    return new Promise((done) => {
      const start = performance.now();
      const target = box ?? view;
      let stopped = false;
      const stop = () => {
        if (this.interruptible) stopped = true;
      };
      target.addEventListener('wheel', stop, { passive: true });
      target.addEventListener('touchstart', stop, { passive: true });
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / this.duration));
        if (!stopped) write(from + (to - from) * EASINGS[this.easing](t));
        if (t < 1 && !stopped) this.frame = view.requestAnimationFrame(step);
        else {
          target.removeEventListener('wheel', stop);
          target.removeEventListener('touchstart', stop);
          done();
        }
      };
      this.frame = view.requestAnimationFrame(step);
    });
  }

  /** Scrolls to a section by id. With options or numbers it scrolls itself. */
  override scrollTo(options?: ScrollToOptions): void;
  override scrollTo(x: number, y: number): void;
  override scrollTo(id: string): void;
  override scrollTo(first?: unknown, y?: number): void {
    if (typeof first === 'string') void this.goTo(first);
    else if (typeof first === 'number') super.scrollTo(first, y ?? 0);
    else super.scrollTo(first as ScrollToOptions);
  }

  /** Scrolls to a section; resolves `false` when there is none. */
  async goTo(id: string): Promise<boolean> {
    const target = this.targetOf(id);
    if (!target) {
      this.fire('error', { id, error: 'missing target' });
      return false;
    }
    this.lockedUntil = this.lockOnClick ? id : '';
    this.activate(id);
    const box = this.scroller;
    if (this.scrollAncestors)
      for (const inner of this.scrollingAncestors(target).reverse())
        if (inner !== box)
          inner.scrollTop +=
            target.getBoundingClientRect().top -
            inner.getBoundingClientRect().top;
    await this.glide(box, this.position(target, box));
    clearTimeout(this.lockTimer);
    this.lockTimer = setTimeout(() => {
      this.lockedUntil = '';
    }, this.throttle + 100);
    return true;
  }

  private async openHash(): Promise<void> {
    const id = decodeURIComponent(this.view?.location.hash.slice(1) ?? '');
    if (!id || !this.entries().some((entry) => entry.item.id === id)) return;
    if (this.targetOf(id)) {
      await this.goTo(id);
      return;
    }
    if (!this.waitForTarget || typeof MutationObserver === 'undefined') return;
    this.waiting?.disconnect();
    this.waiting = new MutationObserver(() => {
      if (!this.targetOf(id)) return;
      this.waiting?.disconnect();
      void this.goTo(id);
    });
    this.waiting.observe(this.scroller ?? this.ownerDocument.body, {
      childList: true,
      subtree: true,
    });
    setTimeout(() => this.waiting?.disconnect(), this.waitForTarget);
  }

  /** Address of a section on this page. */
  hrefOf(id: string): string {
    const base = this.view?.location.href.replace(/#.*$/, '') ?? '';
    return `${base}#${encodeURIComponent(id)}`;
  }

  /** Copies the address of a section. */
  async copy(id: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(this.hrefOf(id));
      this.note = this.text('copied');
      this.interaction('copy', id);
      return true;
    } catch (error) {
      this.fire('error', { id, error: String(error) });
      return false;
    }
  }

  private markRead(id: string): void {
    if (this.read.has(id)) return;
    this.read.add(id);
    if (this.persistKey)
      try {
        localStorage.setItem(
          `war-anchor:${this.persistKey}`,
          JSON.stringify([...this.read]),
        );
      } catch {
        /* storage disabled */
      }
    this.requestUpdate();
  }

  private restoreRead(): void {
    if (!this.persistKey) return;
    try {
      this.read = new Set(
        JSON.parse(
          localStorage.getItem(`war-anchor:${this.persistKey}`) ?? '[]',
        ) as string[],
      );
    } catch {
      this.read = new Set();
    }
  }

  /** Forgets which sections were read. */
  resetRead(): void {
    this.read.clear();
    try {
      localStorage.removeItem(`war-anchor:${this.persistKey}`);
    } catch {
      /* storage disabled */
    }
    this.requestUpdate();
  }

  private fire(name: string, detail: unknown, cancelable = false): boolean {
    this.eventLog.push({
      type: `war-${name}`,
      detail,
      at: this.clock?.() ?? Date.now(),
    });
    if (this.eventLog.length > 50) this.eventLog.shift();
    return this.emit(name, detail, { cancelable });
  }

  private interaction(type: string, id: string): void {
    this.stats.set(id, (this.stats.get(id) ?? 0) + 1);
    this.fire('interaction', { type, id });
  }

  /** Local click and copy counts by section. */
  getStats(): Record<string, number> {
    return Object.fromEntries(this.stats);
  }

  getState(): WarAnchorState {
    return {
      active: this.value,
      values: [...this.values],
      count: this.entries().length,
      progress: this.ratio,
      read: [...this.read],
      collapsed: this.narrow,
    };
  }

  diagnostics(): {
    renders: number;
    measures: number;
    rendered: number;
    missing: string[];
  } {
    return {
      renders: this.renders,
      measures: this.measures,
      rendered: this.renderRoot.querySelectorAll('[part~="link"]').length,
      missing: this.entries()
        .filter(
          ({ item }) =>
            !item.external &&
            (item.href ?? '#').startsWith('#') &&
            !this.targetOf(item.id),
        )
        .map(({ item }) => item.id),
    };
  }

  /** The whole list as text. */
  describe(): string {
    return this.entries()
      .map(
        ({ item, level }) =>
          `${'- '.repeat(level - 1)}${item.label}${item.id === this.value ? ' (current)' : ''}`,
      )
      .join('. ');
  }

  /** What changed since the previous call. */
  describeChanges(): string {
    const next = this.describe();
    const before = this.lastSummary;
    this.lastSummary = next;
    if (before === next) return 'No change';
    return before ? `Was: ${before}. Now: ${next}` : `Now: ${next}`;
  }

  /** The current value of every public style token. */
  exportTokens(): Record<string, string> {
    const style = getComputedStyle(this);
    return Object.fromEntries(
      [
        'accent',
        'color',
        'rail-color',
        'item-height',
        'indent',
        'radius',
        'font-size',
        'font-scale',
        'font-family',
        'line-height',
        'max-height',
        'progress-height',
        'offset-top',
      ].map((name) => [
        `--war-anchor-${name}`,
        style.getPropertyValue(`--war-anchor-${name}`).trim(),
      ]),
    );
  }

  /** Replaces one entry. */
  updateItem(id: string, patch: Partial<WarAnchorItem>): void {
    const apply = (items: readonly WarAnchorItem[]): WarAnchorItem[] =>
      items.map((item) =>
        item.id === id
          ? { ...item, ...patch }
          : item.children
            ? { ...item, children: apply(item.children) }
            : item,
      );
    this.items = apply(this.items ?? []);
  }

  /** Loads the entries again. */
  async retry(): Promise<void> {
    if (!this.loadItems) return;
    this.loading = true;
    this.error = '';
    try {
      this.loaded = await this.loadItems();
    } catch (error) {
      this.error = this.text('error');
      this.fire('error', { id: '', error: String(error) });
    }
    this.loading = false;
    await this.updateComplete;
    this.measure();
  }

  override focus(options?: FocusOptions): void {
    (
      this.link(this.value) ??
      this.renderRoot.querySelector<HTMLElement>('[part~="link"]')
    )?.focus(options);
  }

  private link(id: string): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(
      `[data-id="${CSS.escape(id)}"]`,
    );
  }

  private get locale(): string {
    const tag =
      this.closest('[lang]')?.getAttribute('lang') ||
      this.ownerDocument.documentElement.lang ||
      'en';
    try {
      return Intl.getCanonicalLocales(tag)[0]!;
    } catch {
      return 'en';
    }
  }

  private text(
    key: keyof WarAnchorMessages,
    values: Record<string, string> = {},
  ): string {
    let text =
      this.messages?.[key] ?? (this.locale.startsWith('es') ? ES : EN)[key];
    for (const [name, value] of Object.entries(values))
      text = text.replace(`{${name}}`, value);
    return this.pseudoLocale ? `[${text.replace(/[aeiou]/g, '$&$&')}]` : text;
  }

  private meta(item: WarAnchorItem): string {
    const locale = this.locale;
    const digits = this.numberingSystem
      ? { numberingSystem: this.numberingSystem }
      : {};
    const number = (value: number, options: Intl.NumberFormatOptions = {}) =>
      new Intl.NumberFormat(locale, {
        ...this.numberFormat,
        ...options,
        ...digits,
      }).format(value);
    const parts: string[] = [];
    if (item.count !== undefined) parts.push(number(item.count));
    if (item.amount !== undefined)
      parts.push(
        number(
          item.amount,
          item.currency
            ? { style: 'currency', currency: item.currency }
            : item.unit
              ? { style: 'unit', unit: item.unit }
              : {},
        ),
      );
    if (item.date !== undefined)
      parts.push(
        new Intl.DateTimeFormat(locale, {
          ...this.dateFormat,
          ...digits,
          ...(this.calendar ? { calendar: this.calendar } : {}),
          ...(this.timeZone ? { timeZone: this.timeZone } : {}),
        }).format(new Date(item.date)),
      );
    return parts.join(' · ');
  }

  private headingText(count: number): string {
    if (!this.pluralMessages) return this.heading;
    const rule = new Intl.PluralRules(this.locale).select(count);
    return (
      this.pluralMessages[rule] ??
      this.pluralMessages.other ??
      ''
    ).replace('{count}', new Intl.NumberFormat(this.locale).format(count));
  }

  private follow(event: MouseEvent, item: WarAnchorItem, href: string): void {
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    this.interaction('click', item.id);
    if (!this.fire('navigate', { id: item.id, href }, true)) {
      event.preventDefault();
      return;
    }
    // New tabs, other pages and modified clicks stay with the browser.
    if (
      item.external ||
      !href.startsWith('#') ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      this.routerMode === 'none'
    )
      return;
    event.preventDefault();
    if (this.updateHash)
      this.view?.history[
        this.historyMode === 'push' ? 'pushState' : 'replaceState'
      ](this.view.history.state, '', href);
    void this.goTo(item.id);
  }

  private readonly keys = (event: KeyboardEvent): void => {
    const custom = this.keymap?.[event.key];
    if (custom) {
      event.preventDefault();
      custom();
      return;
    }
    const links = [
      ...this.renderRoot.querySelectorAll<HTMLElement>('[part~="link"]'),
    ];
    const at = links.indexOf(event.composedPath()[0] as HTMLElement);
    if (at < 0) return;
    const horizontal = this.orientation === 'horizontal';
    const rtl = this.direction === 'rtl';
    const next = horizontal ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';
    const back = horizontal ? (rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp';
    const to =
      event.key === next
        ? at + 1
        : event.key === back
          ? at - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? links.length - 1
              : -1;
    if (!links[to]) return;
    event.preventDefault();
    links[to].focus();
  };

  private row(entry: WarAnchorEntry, color: string): unknown {
    const { item } = entry;
    const href = item.href ?? `#${item.id}`;
    const safe = /^\s*(javascript|data|vbscript):/i.test(href) ? '#' : href;
    const active = this.values.includes(item.id) || this.value === item.id;
    const meta = this.meta(item);
    const fold = this.collapsible && !!item.children?.length;
    const closed = this.folded.includes(item.id);
    return html`<li style=${`--_level:${entry.level}`}>
      ${
        fold
          ? html`<button
              type="button"
              part="toggle"
              aria-expanded=${String(!closed)}
              aria-label=${this.text('expand', { label: item.label })}
              @click=${() => {
                this.folded = closed
                  ? this.folded.filter((id) => id !== item.id)
                  : [...this.folded, item.id];
              }}
            >
              ${closed ? '▸' : '▾'}
            </button>`
          : nothing
      }
      <a
        part="link"
        data-id=${item.id}
        href=${item.disabled ? nothing : safe}
        tabindex=${item.disabled ? '0' : nothing}
        role=${item.disabled ? 'link' : nothing}
        target=${item.external ? '_blank' : nothing}
        rel=${item.external ? 'noopener noreferrer' : nothing}
        aria-current=${active ? 'location' : nothing}
        aria-disabled=${item.disabled ? 'true' : nothing}
        aria-posinset=${entry.position}
        aria-setsize=${entry.size}
        ?data-read=${this.read.has(item.id)}
        @click=${(event: MouseEvent) => this.follow(event, item, href)}
      >
        ${
          item.icon
            ? html`<span aria-hidden="true" style=${color}>${item.icon}</span>`
            : nothing
        }
        <bdi>${item.label}</bdi>
        ${item.badge ? html`<span part="badge">${item.badge}</span>` : nothing}
        ${meta ? html`<span part="meta">${meta}</span>` : nothing}
        ${
          item.description
            ? html`<span part="description">${item.description}</span>`
            : nothing
        }
        ${item.external ? html`<span aria-hidden="true">↗</span>` : nothing}
      </a>
      ${
        this.copyLink && !item.external
          ? html`<button
              type="button"
              part="copy"
              aria-label=${this.text('copy', { label: item.label })}
              @click=${() => void this.copy(item.id)}
            >
              ⧉
            </button>`
          : nothing
      }
      ${
        item.tooltip
          ? html`<span part="tooltip" role="tooltip">${item.tooltip}</span>`
          : nothing
      }
      ${
        this.sectionProgress && this.value === item.id
          ? html`<span
              part="section-progress"
              style=${`inline-size:calc((100% - var(--war-space-md, 1rem)) * ${this.sectionRatio})`}
            ></span>`
          : nothing
      }
    </li>`;
  }

  override render(): unknown {
    this.renders++;
    let entries: WarAnchorEntry[] = [];
    try {
      entries = this.entries().filter((entry) => {
        let parent = entry.parent;
        while (parent) {
          if (this.folded.includes(parent)) return false;
          parent =
            this.entries().find((e) => e.item.id === parent)?.parent ?? '';
        }
        return true;
      });
    } catch (error) {
      queueMicrotask(() =>
        this.fire('error', { id: '', error: String(error) }),
      );
    }
    const groups = entries.filter((entry) => entry.level === 1);
    const colorOf = new Map<string, string>();
    let group = -1;
    for (const entry of entries) {
      if (entry.level === 1) group++;
      if (this.palette?.length)
        colorOf.set(
          entry.item.id,
          `color:${this.palette[group % this.palette.length]}`,
        );
    }
    const total = entries.length;
    // Only the rows in view of a very long list are in the DOM.
    const start = this.virtual
      ? Math.max(0, Math.floor(this.listScroll / VIRTUAL_ROW) - 5)
      : 0;
    const shown = this.virtual ? entries.slice(start, start + 30) : entries;
    const title = this.headingText(this.pluralMessages ? total : groups.length);
    const body = this.error
      ? html`<div part="error" role="alert">
          ${this.error}
          <button type="button" @click=${() => void this.retry()}>
            ${this.text('retry')}
          </button>
        </div>`
      : this.loading
        ? html`<div part="loading" role="status">${this.text('loading')}</div>`
        : !total
          ? html`<div part="empty">
              <slot name="empty"
                >${this.emptyContent || this.text('empty')}</slot
              >
            </div>`
          : html`<ul
              part="list"
              style=${this.virtual ? 'max-block-size:var(--war-anchor-max-height,15rem)' : nothing}
              @scroll=${(event: Event) => {
                if (this.virtual)
                  this.listScroll = (event.target as HTMLElement).scrollTop;
              }}
            >
              ${
                start
                  ? html`<li
                      role="presentation"
                      style=${`min-block-size:${start * VIRTUAL_ROW}px`}
                    ></li>`
                  : nothing
              }
              ${shown.map((entry) =>
                this.row(entry, colorOf.get(entry.item.id) ?? ''),
              )}
              ${
                this.virtual && start + shown.length < total
                  ? html`<li
                      role="presentation"
                      style=${`min-block-size:${(total - start - shown.length) * VIRTUAL_ROW}px`}
                    ></li>`
                  : nothing
              }
            </ul>`;
    const nav = html`<nav
      part="nav"
      aria-label=${this.getAttribute('aria-label') || this.label || this.text('navigation')}
      aria-description=${this.getAttribute('aria-description') || nothing}
      data-testid=${this.testId || nothing}
      @keydown=${this.keys}
    >
      <slot name="header"></slot>
      ${title ? html`<p part="heading">${title}</p>` : nothing}
      ${
        this.progress
          ? html`<div
              part="progress"
              role="progressbar"
              aria-label=${this.text('contents')}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow=${Math.round(this.ratio * 100)}
            >
              <span style=${`inline-size:${this.ratio * 100}%`}></span>
            </div>`
          : nothing
      }
      ${body}
      ${
        this.backToTop
          ? html`<button
              type="button"
              part="top"
              @click=${() => void this.glide(this.scroller, 0)}
            >
              ↑ ${this.text('top')}
            </button>`
          : nothing
      }
      <slot name="footer"></slot>
    </nav>`;
    return html`${
        this.narrow
          ? html`<details part="disclosure">
              <summary>${this.text('contents')}</summary>
              ${nav}
            </details>`
          : nav
      }
      ${
        this.textAlternative
          ? html`<p part="text-alternative">${this.describe()}</p>`
          : nothing
      } <span part="live" role="status">${this.note}</span>`;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('autoDiscover') || changed.has('selector'))
      if (this.autoDiscover) this.discover();
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('offsetTop'))
      this.style.setProperty('--war-anchor-offset-top', `${this.offsetTop}px`);
    if (changed.has('theme')) {
      if (this.theme !== 'auto') this.dataset['warTheme'] = this.theme;
      else if (changed.get('theme') !== undefined)
        delete this.dataset['warTheme'];
    }
    this.dataset['state'] = this.loading
      ? 'loading'
      : this.error
        ? 'error'
        : this.value
          ? 'active'
          : 'idle';
    if (
      this.ready &&
      ['container', 'observeMutations', 'autoDiscover', 'collapseBelow'].some(
        (key) => changed.has(key),
      )
    )
      this.attach();
    if (changed.has('loadItems') && this.loadItems) void this.retry();
    if (
      changed.has('items') ||
      changed.has('rawItems') ||
      changed.has('container')
    ) {
      if (this.ready) this.schedule();
      if (this.strict) this.check();
    }
  }

  private check(): void {
    const seen = new Set<string>();
    for (const { item } of this.entries()) {
      if (seen.has(item.id))
        this.fire('error', { id: item.id, error: 'duplicate id' });
      seen.add(item.id);
    }
    for (const id of this.diagnostics().missing)
      this.fire('error', { id, error: 'missing target' });
  }

  protected override firstUpdated(): void {
    // Sections that follow the list in the markup exist one task later.
    this.timer = setTimeout(() => {
      this.timer = undefined;
      if (!this.isConnected) return;
      this.attach();
      this.ready = true;
      if (this.autoDiscover) this.refresh();
      if (this.strict) this.check();
      this.measure();
      void this.openHash();
      this.fire('ready', { count: this.entries().length });
    });
  }
}

defineWarElement('anchor', WarAnchor);

/** Small driver for tests in any framework. */
export function warAnchorDriver(element: WarAnchor) {
  const links = () => [
    ...(element.shadowRoot?.querySelectorAll<HTMLElement>('[part~="link"]') ??
      []),
  ];
  return {
    labels: () =>
      links().map(
        (link) => link.querySelector('bdi')?.textContent?.trim() ?? '',
      ),
    active: () => element.value,
    async setData(items: readonly WarAnchorItem[]) {
      element.items = items;
      await element.updateComplete;
    },
    async choose(id: string) {
      links()
        .find((link) => link.dataset['id'] === id)
        ?.click();
      await element.updateComplete;
    },
  };
}
