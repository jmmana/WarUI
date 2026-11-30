/**
 * WarCalendar core shell (CALE-A01-F01..F03, issue #241).
 *
 * Framework-free DOM class: it needs only a host element and has no Lit
 * dependency, so the same shell can later be wrapped by the Lit element.
 *
 * Resolved defaults (`WarCalendar.defaults`):
 *
 * | option         | default              | notes                                      |
 * | -------------- | -------------------- | ------------------------------------------ |
 * | label          | 'Calendar'           | aria-label of the root region              |
 * | toolbarLabel   | 'Calendar toolbar'   | aria-label of the toolbar                  |
 * | headingLevel   | 2                    | level of the default header title (1-6)    |
 * | showHeader     | true                 | header region is rendered                  |
 * | showToolbar    | true                 | toolbar region is rendered                 |
 * | showBody       | true                 | always true; false is ignored with a warn  |
 * | showFooter     | true                 | footer region is rendered                  |
 * | headerContent  | null                 | text or node appended to the header        |
 * | toolbarContent | null                 | text or node appended to the toolbar       |
 * | footerContent  | null                 | text or node appended to the footer        |
 * | renderRegion   | null                 | replaces default region content            |
 *
 * Mounting into a host that already has children keeps them: the calendar
 * root is appended and `unmount()` removes only the calendar root.
 */

export type RegionName = 'header' | 'toolbar' | 'body' | 'footer';

/** Text (inserted as a text node, never parsed as HTML) or a DOM node. */
export type RegionContent = string | Node;

export interface RegionRenderContext {
  readonly region: RegionName;
  readonly calendar: WarCalendar;
}

/**
 * Returns replacement content for a region, `undefined` for the default
 * content, or `null` to hide the region (ignored for the body).
 */
export type RegionRenderer = (
  context: RegionRenderContext,
) => RegionContent | null | undefined;

export interface WarCalendarOptions {
  label?: string;
  toolbarLabel?: string;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  showHeader?: boolean;
  showToolbar?: boolean;
  /** The body cannot be hidden; `false` is ignored and logs a warning. */
  showBody?: boolean;
  showFooter?: boolean;
  headerContent?: RegionContent | null;
  toolbarContent?: RegionContent | null;
  footerContent?: RegionContent | null;
  renderRegion?: RegionRenderer | null;
}

export interface ResolvedWarCalendarOptions {
  readonly label: string;
  readonly toolbarLabel: string;
  readonly headingLevel: 1 | 2 | 3 | 4 | 5 | 6;
  readonly showHeader: boolean;
  readonly showToolbar: boolean;
  readonly showBody: true;
  readonly showFooter: boolean;
  readonly headerContent: RegionContent | null;
  readonly toolbarContent: RegionContent | null;
  readonly footerContent: RegionContent | null;
  readonly renderRegion: RegionRenderer | null;
}

export interface WarCalendarEventMap {
  regionvisibilitychange: { region: RegionName; visible: boolean };
  error: { region: RegionName; error: unknown };
}

const REGIONS = ['header', 'toolbar', 'body', 'footer'] as const;

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

const VISUALLY_HIDDEN =
  'position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';

interface RegionEntry {
  readonly inputs: readonly unknown[];
  readonly element: HTMLElement | null;
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

function resolveTarget(target: unknown): HTMLElement {
  let candidate = target;
  if (typeof candidate === 'string') {
    const doc = globalThis.document as Document | undefined;
    if (!doc) {
      throw new Error(
        `WarCalendar: cannot resolve selector "${candidate}" without a document.`,
      );
    }
    let found: Element | null;
    try {
      found = doc.querySelector(candidate);
    } catch {
      throw new TypeError(`WarCalendar: "${candidate}" is not a valid selector.`);
    }
    if (!found) {
      throw new Error(`WarCalendar: selector "${candidate}" matched no element.`);
    }
    candidate = found;
  }
  if (candidate === null || candidate === undefined) {
    throw new TypeError(
      `WarCalendar: a target element is required but received ${String(candidate)}.`,
    );
  }
  if (
    typeof candidate !== 'object' ||
    (candidate as Node).nodeType !== 1 ||
    typeof (candidate as Element).append !== 'function'
  ) {
    throw new TypeError(
      'WarCalendar: the target must be an element or a CSS selector string.',
    );
  }
  return candidate as HTMLElement;
}

function resolveOptions(
  base: ResolvedWarCalendarOptions,
  input: WarCalendarOptions,
): ResolvedWarCalendarOptions {
  const next: Mutable<ResolvedWarCalendarOptions> = { ...base };
  if (input.label !== undefined) next.label = String(input.label);
  if (input.toolbarLabel !== undefined)
    next.toolbarLabel = String(input.toolbarLabel);
  if (input.headingLevel !== undefined) {
    const level = input.headingLevel;
    if (![1, 2, 3, 4, 5, 6].includes(level)) {
      throw new RangeError('WarCalendar: headingLevel must be an integer from 1 to 6.');
    }
    next.headingLevel = level;
  }
  if (input.showHeader !== undefined) next.showHeader = Boolean(input.showHeader);
  if (input.showToolbar !== undefined)
    next.showToolbar = Boolean(input.showToolbar);
  if (input.showFooter !== undefined) next.showFooter = Boolean(input.showFooter);
  if (input.showBody === false) {
    console.warn('WarCalendar: the body region cannot be hidden; showBody is ignored.');
  }
  if (input.headerContent !== undefined) next.headerContent = input.headerContent;
  if (input.toolbarContent !== undefined)
    next.toolbarContent = input.toolbarContent;
  if (input.footerContent !== undefined) next.footerContent = input.footerContent;
  if (input.renderRegion !== undefined) next.renderRegion = input.renderRegion;
  return next;
}

function sameInputs(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && a.every((value, i) => Object.is(value, b[i]));
}

function isoDate(date: Date): string {
  const pad = (value: number, size: number) => String(value).padStart(size, '0');
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

export class WarCalendar {
  /** Enables development-mode warnings. */
  static development = false;
  static readonly rootClassName = 'war-calendar';
  static readonly defaults: ResolvedWarCalendarOptions = Object.freeze({
    label: 'Calendar',
    toolbarLabel: 'Calendar toolbar',
    headingLevel: 2,
    showHeader: true,
    showToolbar: true,
    showBody: true,
    showFooter: true,
    headerContent: null,
    toolbarContent: null,
    footerContent: null,
    renderRegion: null,
  } as const);

  readonly el: HTMLElement;

  private resolved: ResolvedWarCalendarOptions;
  private root: HTMLElement | undefined;
  private live: HTMLElement | undefined;
  private viewDate = new Date();
  private frame: { cancel(): void } | undefined;
  private passes = 0;
  private readonly entries = new Map<RegionName, RegionEntry>();
  private readonly applied = new Map<RegionName, boolean>();
  private readonly listeners: {
    [K in keyof WarCalendarEventMap]: Set<
      (detail: WarCalendarEventMap[K]) => void
    >;
  } = { regionvisibilitychange: new Set(), error: new Set() };

  constructor(
    el: HTMLElement | string | null | undefined,
    options: WarCalendarOptions = {},
  ) {
    this.el = resolveTarget(el);
    this.resolved = resolveOptions(WarCalendar.defaults, options);
  }

  /** The currently resolved options. */
  get defaults(): ResolvedWarCalendarOptions {
    return Object.freeze({ ...this.resolved });
  }

  get mounted(): boolean {
    return this.root !== undefined;
  }

  /** Number of layout passes performed; useful to verify batching. */
  get layoutPasses(): number {
    return this.passes;
  }

  mount(): void {
    if (this.root) {
      if (WarCalendar.development) {
        console.warn(
          'WarCalendar: mount() was called on an instance that is already mounted; ignoring.',
        );
      }
      return;
    }
    const root = this.el.ownerDocument.createElement('div');
    root.className = WarCalendar.rootClassName;
    root.setAttribute('role', 'region');
    root.style.cssText =
      'display:flex;flex-direction:column;box-sizing:border-box;block-size:100%';
    this.viewDate = new Date();
    this.root = root;
    this.el.append(root);
    this.layout();
  }

  unmount(): void {
    this.frame?.cancel();
    this.frame = undefined;
    this.root?.remove();
    this.root = undefined;
    this.live = undefined;
    this.entries.clear();
    this.applied.clear();
  }

  /** Merges options. Layout changes are batched into one pass per frame. */
  setOptions(options: WarCalendarOptions): void {
    this.resolved = resolveOptions(this.resolved, options);
    this.schedule();
  }

  /** Applies pending option changes synchronously. */
  flush(): void {
    this.frame?.cancel();
    this.frame = undefined;
    if (this.root) this.layout();
  }

  getRegionElement(name: string): HTMLElement | null {
    if (!(REGIONS as readonly string[]).includes(name)) return null;
    return this.entries.get(name as RegionName)?.element ?? null;
  }

  on<K extends keyof WarCalendarEventMap>(
    type: K,
    listener: (detail: WarCalendarEventMap[K]) => void,
  ): () => void {
    this.listeners[type].add(listener);
    return () => {
      this.listeners[type].delete(listener);
    };
  }

  private emit<K extends keyof WarCalendarEventMap>(
    type: K,
    detail: WarCalendarEventMap[K],
  ): boolean {
    const set = this.listeners[type] as Set<
      (detail: WarCalendarEventMap[K]) => void
    >;
    for (const listener of [...set]) {
      try {
        listener(detail);
      } catch (error) {
        console.error(error);
      }
    }
    return set.size > 0;
  }

  private schedule(): void {
    if (!this.root || this.frame) return;
    const g = globalThis;
    if (typeof g.requestAnimationFrame === 'function') {
      const id = g.requestAnimationFrame(() => this.flush());
      this.frame = { cancel: () => g.cancelAnimationFrame(id) };
    } else {
      const id = setTimeout(() => this.flush(), 0);
      this.frame = { cancel: () => clearTimeout(id) };
    }
  }

  private isShown(region: RegionName): boolean {
    const o = this.resolved;
    switch (region) {
      case 'header':
        return o.showHeader;
      case 'toolbar':
        return o.showToolbar;
      case 'footer':
        return o.showFooter;
      default:
        return true;
    }
  }

  private contentFor(region: RegionName): RegionContent | null {
    const o = this.resolved;
    switch (region) {
      case 'header':
        return o.headerContent;
      case 'toolbar':
        return o.toolbarContent;
      case 'footer':
        return o.footerContent;
      default:
        return null;
    }
  }

  private inputsFor(region: RegionName): unknown[] {
    const inputs: unknown[] = [this.resolved.renderRegion, this.contentFor(region)];
    if (region === 'header') inputs.push(this.resolved.headingLevel);
    return inputs;
  }

  private layout(): void {
    const root = this.root;
    if (!root) return;
    this.passes += 1;
    root.setAttribute('aria-label', this.resolved.label);
    const active = root.ownerDocument.activeElement;
    const present: HTMLElement[] = [];
    const changes: WarCalendarEventMap['regionvisibilitychange'][] = [];
    let lost: { announcement: string | undefined } | undefined;

    for (const region of REGIONS) {
      const previous = this.entries.get(region);
      let element: HTMLElement | null;
      if (!this.isShown(region)) {
        this.entries.delete(region);
        element = null;
      } else {
        const inputs = this.inputsFor(region);
        if (previous && sameInputs(previous.inputs, inputs)) {
          element = previous.element;
        } else {
          element = this.build(region);
          this.entries.set(region, { inputs, element });
        }
      }
      const before = previous?.element ?? null;
      if (before && before !== element) {
        if (active && before.contains(active)) {
          const name = region.charAt(0).toUpperCase() + region.slice(1);
          lost = { announcement: element ? undefined : `${name} region hidden` };
        }
        before.remove();
      }
      if (element) {
        present.push(element);
        if (region === 'toolbar') {
          element.setAttribute('aria-label', this.resolved.toolbarLabel);
        }
      }
      const visible = element !== null;
      const was = this.applied.get(region);
      if (was !== undefined && was !== visible) changes.push({ region, visible });
      this.applied.set(region, visible);
    }

    present.forEach((element, index) => {
      const at = root.children[index] ?? null;
      if (at !== element) root.insertBefore(element, at);
    });

    if (lost) this.recoverFocus(lost.announcement);
    for (const change of changes) this.emit('regionvisibilitychange', change);
  }

  private recoverFocus(announcement: string | undefined): void {
    const body = this.entries.get('body')?.element;
    if (!body) return;
    let target = body.querySelector<HTMLElement>(FOCUSABLE);
    if (!target) {
      body.tabIndex = -1;
      target = body;
    }
    target.focus();
    if (announcement && this.live) this.live.textContent = announcement;
  }

  private report(region: RegionName, error: unknown): void {
    if (!this.emit('error', { region, error })) console.error(error);
  }

  private build(region: RegionName): HTMLElement | null {
    const doc = this.el.ownerDocument;
    const element = doc.createElement('div');
    element.className = `war-calendar__${region}`;
    element.dataset.region = region;
    element.style.cssText =
      region === 'body'
        ? 'flex:1 1 auto;min-block-size:0;overflow:auto;position:relative'
        : 'flex:none';

    let replacement: RegionContent | null | undefined;
    const renderer = this.resolved.renderRegion;
    if (renderer) {
      try {
        replacement = renderer({ region, calendar: this });
      } catch (error) {
        this.report(region, error);
        replacement = undefined;
      }
    }
    if (replacement === null) {
      if (region !== 'body') return null;
      console.warn('WarCalendar: the body region cannot be hidden by renderRegion.');
      replacement = undefined;
    }

    if (replacement !== undefined) element.append(replacement);
    else if (region === 'header') element.append(this.defaultTitle(doc));
    else if (region === 'body') element.append(this.monthGrid(doc));

    const injected = this.contentFor(region);
    if (injected !== null) element.append(injected);

    if (region === 'toolbar') {
      element.setAttribute('role', 'toolbar');
      element.addEventListener('keydown', this.onToolbarKeydown);
    }
    if (region === 'body') {
      const live = doc.createElement('div');
      live.setAttribute('aria-live', 'polite');
      live.style.cssText = VISUALLY_HIDDEN;
      element.append(live);
      this.live = live;
    }
    return element;
  }

  private defaultTitle(doc: Document): HTMLElement {
    const heading = doc.createElement(`h${this.resolved.headingLevel}`);
    heading.className = 'war-calendar__title';
    heading.textContent = this.title();
    return heading;
  }

  private title(): string {
    return new Intl.DateTimeFormat(undefined, {
      month: 'long',
      year: 'numeric',
    }).format(this.viewDate);
  }

  private monthGrid(doc: Document): HTMLElement {
    const today = this.viewDate;
    const year = today.getFullYear();
    const month = today.getMonth();
    const table = doc.createElement('table');
    table.className = 'war-calendar__grid';
    table.setAttribute('aria-label', this.title());
    table.style.cssText = 'inline-size:100%;border-collapse:collapse';

    const short = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
    const long = new Intl.DateTimeFormat(undefined, { weekday: 'long' });
    const headRow = table.createTHead().insertRow();
    for (let i = 0; i < 7; i += 1) {
      // 2023-01-01 is a Sunday: weeks start on Sunday.
      const day = new Date(2023, 0, 1 + i);
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = short.format(day);
      th.setAttribute('aria-label', long.format(day));
      headRow.append(th);
    }

    const lead = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const total = Math.ceil((lead + daysInMonth) / 7) * 7;
    const tbody = table.createTBody();
    let row: HTMLTableRowElement | undefined;
    for (let i = 0; i < total; i += 1) {
      if (i % 7 === 0) row = tbody.insertRow();
      const date = new Date(year, month, 1 - lead + i);
      const cell = doc.createElement('td');
      cell.className = 'war-calendar__day';
      cell.dataset.date = isoDate(date);
      cell.textContent = String(date.getDate());
      if (date.getMonth() !== month) {
        cell.classList.add('war-calendar__day--outside');
      }
      if (isoDate(date) === isoDate(today)) {
        cell.setAttribute('aria-current', 'date');
      }
      row?.append(cell);
    }
    return table;
  }

  private readonly onToolbarKeydown = (event: KeyboardEvent): void => {
    const toolbar = event.currentTarget as HTMLElement;
    const target = event.target as HTMLElement;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) return;
    const items = [...toolbar.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const index = items.indexOf(target);
    if (index < 0) return;
    const rtl =
      toolbar.ownerDocument.defaultView?.getComputedStyle(toolbar).direction ===
      'rtl';
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = index + (rtl ? -1 : 1);
        break;
      case 'ArrowLeft':
        next = index + (rtl ? 1 : -1);
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = items.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    // Focus moves without changing tabindex, so injected controls stay in the tab order.
    items[(next + items.length) % items.length]?.focus();
  };
}