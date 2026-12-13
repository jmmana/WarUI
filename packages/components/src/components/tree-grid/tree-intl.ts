/**
 * Internationalization, RTL and theming layer of war-tree-grid (A12):
 * message bundles, runtime locale switching, locale-aware formatting and
 * collation, theme tokens, icons, parts, templates and headless mode.
 */
import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import type { WarTreeGrid } from './war-tree-grid.js';
import { devWarn } from '../../base/dev-warn.js';
import { treeDensity } from './tree-columns.js';
import {
  TREE_TOKENS,
  treeIconUsesCurrentColor,
  treeStructuralCss,
  treeThemeContrastReport,
  treeThemeExportCss,
  treeThemeImportCss,
  treeTokenName,
} from './tree-theme.js';
import {
  TREE_A11Y_MESSAGES,
  treeContrastRatio,
  treeFormat,
} from './tree-a11y.js';

/** Every built-in visible string of the grid, with its English default. */
export const TREE_MESSAGES: Readonly<Record<string, string>> = {
  ...TREE_A11Y_MESSAGES,
  noRows: 'No data',
  noItems: 'No items',
  loadingText: 'Loading',
  yes: 'Yes',
  no: 'No',
  pinned: 'Pinned',
  pinnedRows: 'Pinned rows',
  summary: 'Summary',
  totals: 'Totals',
  columns: 'Columns',
  searchColumns: 'Search columns',
  expandGroup: 'Expand group',
  collapseGroup: 'Collapse group',
  resizeColumn: 'Resize {column}',
  loadMore: 'Load more',
  loadMoreRemaining: 'Load more ({count} remaining)',
  expand: 'Expand',
  collapse: 'Collapse',
  invalidThemeCss: 'The theme file could not be read',
  expandedMinimal: '{label} expanded',
  expandedVerbose:
    '{label} expanded, {count, plural, one {# child} other {# children}}, level {level}, position {position} of {size}',
  invalidNumber: 'Enter a number',
  selectedCount:
    '{count, plural, zero {Nothing selected} one {# row selected} other {# rows selected}}',
  childCount: '{count, plural, one {# child} other {# children}}',
  invalidDate: 'Enter a valid date',
};

/** The built-in icon names, with the place each one is drawn. */
export const TREE_ICONS: Readonly<
  Record<string, { usage: string; mirrorInRtl: boolean }>
> = {
  expand: { usage: 'Toggle of a collapsed row', mirrorInRtl: true },
  collapse: { usage: 'Toggle of an expanded row', mirrorInRtl: false },
  loading: { usage: 'Toggle while children load', mirrorInRtl: false },
  sortAsc: { usage: 'Column header, ascending sort', mirrorInRtl: false },
  sortDesc: { usage: 'Column header, descending sort', mirrorInRtl: false },
  check: { usage: 'Boolean cell, true', mirrorInRtl: false },
  cross: { usage: 'Boolean cell, false', mirrorInRtl: false },
};

/** The public ::part() names: a semver-stable API. Class names are private. */
export const TREE_PARTS: Readonly<Record<string, string>> = {
  scroller: 'The scrolling frame',
  grid: 'The treegrid element',
  header: 'The header row group',
  'header-cell': 'A column header cell',
  body: 'The body row group',
  row: 'A data row',
  cell: 'A data cell',
  'tree-cell': 'The cell that holds the tree column',
  toggle: 'The expand and collapse toggle',
  icon: 'A replaceable icon',
  expanded: 'State part of an expanded row',
  collapsed: 'State part of a collapsed expandable row',
  leaf: 'State part of a row without children',
  selected: 'State part of a selected row',
  'level-badge': 'Level badge of rows deeper than the indent cap',
  'row-number': 'Hierarchical row number',
  'count-badge': 'Child count of a collapsed row',
  empty: 'The empty state',
  footer: 'The footer region',
  'summary-row': 'Aggregate summary row',
  'filter-row': 'The filter row',
  search: 'The search box',
};

/** What every template receives besides its own facts. */
export interface TreeTemplateContext {
  readonly locale: string;
  readonly direction: 'ltr' | 'rtl';
  readonly messages: (
    key: string,
    vars?: Record<string, string | number>,
  ) => string;
}

export interface TreeIconContext {
  readonly row?: unknown;
  readonly level?: number;
  readonly expanded?: boolean;
  readonly loading?: boolean;
}
export type TreeIconSource =
  | string
  | ((context: TreeIconContext) => TemplateResult | string | Node)
  | {
      svg:
        string | ((context: TreeIconContext) => TemplateResult | string | Node);
      mirrorInRtl?: boolean;
    };

export type TreeMessageBundle = Record<string, string>;
export type TreeMessages = Record<string, string | TreeMessageBundle>;

export interface TreeIntlProps {
  messages?: TreeMessages;
  localeText?: Record<string, string>;
  messageFallback?: Record<string, string>;
  onMissingMessage?: (detail: { key: string; locale: string }) => void;
  timeZone?: string;
  calendar?: string;
  onDirectionChange?: (detail: {
    previous: 'ltr' | 'rtl';
    next: 'ltr' | 'rtl';
  }) => void;
  unstyled?: boolean;
  structuralStyles?: boolean;
  classNames?: Record<string, string>;
  levelTokens?: Record<number, Record<string, string>>;
  getRowTokens?: (context: {
    row: unknown;
    id: string;
    level: number;
  }) => Record<string, string> | undefined;
  levelTint?: number;
  rowClass?:
    | string
    | ((context: {
        row: unknown;
        id: string;
        level: number;
      }) => string | undefined);
  emptyTemplate?: (context: TreeTemplateContext) => TemplateResult | string;
  loadingTemplate?: (node: unknown) => TemplateResult | string;
  templateMemo?: boolean;
  icons?: Record<string, TreeIconSource>;
  iconRenderer?: (
    name: string,
    context: TreeIconContext,
  ) => TemplateResult | string | Node | undefined;
  forcedColorsPreview?: boolean;
  autoDensity?: boolean;
  onDensityChange?: (detail: {
    previous: string | undefined;
    next: string | undefined;
  }) => void;
  colorScheme?: 'light' | 'dark' | 'system';
  onThemeChange?: (detail: {
    previous: string;
    next: string;
    effective: 'light' | 'dark';
  }) => void;
  themeTokens?: Record<string, string>;
  bidiIsolation?: boolean;
  maxIndentLevel?: number;
  mirrorToggleIcons?: boolean;
  pluralRules?: (n: number, locale: string) => string;
  messageArgs?: Record<string, string | number>;
  onLocaleChange?: (detail: { previous: string; next: string }) => void;
}

export class TreeIntl {
  static properties: PropertyDeclarations = {
    messages: { attribute: false },
    localeText: { attribute: false },
    messageFallback: { attribute: false },
    onMissingMessage: { attribute: false },
    onLocaleChange: { attribute: false },
    timeZone: { attribute: 'time-zone' },
    calendar: {},
    onDirectionChange: { attribute: false },
    unstyled: { attribute: 'unstyled', type: Boolean, reflect: true },
    structuralStyles: { attribute: false },
    classNames: { attribute: false },
    levelTokens: { attribute: false },
    getRowTokens: { attribute: false },
    levelTint: { attribute: 'level-tint', type: Number },
    rowClass: { attribute: false },
    emptyTemplate: { attribute: false },
    loadingTemplate: { attribute: false },
    templateMemo: { attribute: false },
    icons: { attribute: false },
    iconRenderer: { attribute: false },
    forcedColorsPreview: { attribute: 'forced-colors-preview', type: Boolean },
    autoDensity: { attribute: 'auto-density', type: Boolean },
    onDensityChange: { attribute: false },
    colorScheme: { attribute: 'color-scheme' },
    onThemeChange: { attribute: false },
    themeTokens: { attribute: false },
    bidiIsolation: { attribute: 'bidi-isolation', type: Boolean },
    maxIndentLevel: { attribute: 'max-indent-level', type: Number },
    mirrorToggleIcons: { attribute: false },
    pluralRules: { attribute: false },
    messageArgs: { attribute: false },
  };

  private readonly missing = new Set<string>();
  private pointerQuery: MediaQueryList | undefined;
  private lastDensity: string | undefined;
  private topRow: { index: number; height: number } | undefined;
  private memo = new Map<string, { row: unknown; sig: string; out: unknown }>();
  private sheets:
    { full: CSSStyleSheet[]; structural: CSSStyleSheet[] } | undefined;
  private appliedClasses = new WeakMap<Element, string[]>();
  private appliedClassNames = false;
  private registry = new Map<string, TreeIconSource>();
  private warnedIcons = new Set<string>();
  private schemeQuery: MediaQueryList | undefined;
  private lastScheme: string | undefined;
  private appliedTokens = new Set<string>();
  private lastLocale: string | undefined;
  private lastDirection: 'ltr' | 'rtl' | undefined;
  private keepScroll: number | undefined;

  constructor(private readonly grid: WarTreeGrid) {}

  private get g(): WarTreeGrid & TreeIntlProps {
    return this.grid;
  }

  /** Reports a locale change once, with the previous and next locale. */
  sync(changed: PropertyValues): void {
    if (changed.has('themeTokens')) this.applyTokens();
    if (changed.has('unstyled') || changed.has('structuralStyles'))
      this.applySheets();
    if (changed.has('forcedColorsPreview'))
      this.grid.toggleAttribute(
        'data-forced-preview',
        !!this.g.forcedColorsPreview,
      );
    if (changed.has('density') || changed.has('autoDensity'))
      this.beginDensity(changed.get('density') as string | undefined);
    if (changed.has('theme') || changed.has('colorScheme')) this.applyScheme();
    const next = this.locale;
    if (this.lastLocale === undefined) this.lastLocale = next;
    if (!changed.has('locale') || next === this.lastLocale) return;
    const detail = { previous: this.lastLocale, next };
    this.lastLocale = next;
    this.g.onLocaleChange?.(detail);
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit('locale-change', detail, { cancelable: false });
  }

  /** The effective direction, checked after each render. */
  afterUpdate(): void {
    const next: 'ltr' | 'rtl' = this.grid.colsUi.rtl ? 'rtl' : 'ltr';
    const el = this.scroller();
    if (this.lastDirection === undefined) this.lastDirection = next;
    else if (next !== this.lastDirection) {
      const detail = { previous: this.lastDirection, next };
      this.lastDirection = next;
      if (el && this.keepScroll !== undefined)
        el.scrollLeft = next === 'rtl' ? -this.keepScroll : this.keepScroll;
      this.g.onDirectionChange?.(detail);
      (
        this.grid as unknown as {
          emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
        }
      ).emit('direction-change', detail, { cancelable: false });
    }
    this.keepScroll = this.logicalScroll();
    this.finishDensity();
    if (this.g.classNames || this.appliedClassNames) this.applyClassNames();
    this.appliedClassNames = !!this.g.classNames;
    if (this.g.unstyled && !this.sheets) this.applySheets();
  }

  private scroller(): HTMLElement | null {
    return (
      this.grid.shadowRoot?.querySelector<HTMLElement>('.scroller') ?? null
    );
  }

  /** Horizontal scroll distance from the inline start, in either direction. */
  logicalScroll(): number {
    return Math.abs(this.scroller()?.scrollLeft ?? 0);
  }
  /** Scrolls to a distance from the inline start, in either direction. */
  setLogicalScroll(distance: number): void {
    const el = this.scroller();
    if (el) el.scrollLeft = this.grid.colsUi.rtl ? -distance : distance;
  }

  /** Indent levels drawn for a row; deeper rows share the capped indent. */
  indentLevel(level: number): number {
    const cap = this.g.maxIndentLevel ?? 20;
    return Math.min(level, cap);
  }
  /** The level badge of rows deeper than the indent cap. */
  levelBadge(level: number): TemplateResult | typeof nothing {
    const cap = this.g.maxIndentLevel ?? 20;
    return level > cap
      ? html`<span class="lvl-badge" part="level-badge" aria-hidden="true"
          >${level + 1}</span
        >`
      : nothing;
  }

  /** The `dir` of a cell's content: a forced column direction, or auto-isolation. */
  contentDir(def: {
    textDirection?: 'auto' | 'ltr' | 'rtl';
  }): string | undefined {
    if (def.textDirection) return def.textDirection;
    return this.g.bidiIsolation === false ? undefined : 'auto';
  }

  /** The keys that expand, collapse and move to the parent or first child. */
  keyMap(): Record<'expand' | 'collapse' | 'parent' | 'child', string> {
    const rtl = this.grid.a11y.isRtl();
    return {
      expand: rtl ? 'ArrowLeft' : 'ArrowRight',
      collapse: rtl ? 'ArrowRight' : 'ArrowLeft',
      parent: rtl ? 'ArrowRight' : 'ArrowLeft',
      child: rtl ? 'ArrowLeft' : 'ArrowRight',
    };
  }

  /** Tokens of a depth; levels past the defined ones reuse the last level. */
  levelTokenSet(level: number): Record<string, string> {
    const map = this.g.levelTokens;
    if (!map) return {};
    const keys = Object.keys(map)
      .map(Number)
      .sort((a, b) => a - b);
    const hit = [...keys].reverse().find((k) => k <= level);
    return hit === undefined ? {} : (map[hit] ?? {});
  }

  /**
   * Token overrides of one rendered row, by precedence from low to high:
   * level, then the row callback. Column tokens sit between them on cells.
   */
  rowTokens(
    row: unknown,
    id: string,
    level: number,
  ): { row: Record<string, string>; level: Record<string, string> } {
    const norm = (src: Record<string, string> | undefined) => {
      const out: Record<string, string> = {};
      for (const [k, v] of Object.entries(src ?? {})) {
        const name = treeTokenName(k);
        if (name) out[name] = v;
      }
      return out;
    };
    return {
      level: norm(this.levelTokenSet(level)),
      row: norm(this.g.getRowTokens?.({ row, id, level })),
    };
  }

  /** The CSS class of a row from `rowClass`. */
  rowClassOf(row: unknown, id: string, level: number): string {
    const c = this.g.rowClass;
    return (typeof c === 'function' ? c({ row, id, level }) : c) ?? '';
  }

  /** The `part` list of a row: the structural part plus its state parts. */
  rowParts(
    expandable: boolean,
    open: boolean,
    selected: boolean,
    level: number,
  ): string {
    return [
      'row',
      expandable ? (open ? 'expanded' : 'collapsed') : 'leaf',
      selected ? 'selected' : '',
      `level-${Math.min(level, 20)}`,
    ]
      .filter(Boolean)
      .join(' ');
  }

  /** The locale, direction and message helper added to every template context. */
  templateContext(): TreeTemplateContext {
    return {
      locale: this.locale,
      direction: this.grid.colsUi.rtl ? 'rtl' : 'ltr',
      messages: (key, vars) => this.getMessage(key, vars),
    };
  }

  /**
   * Runs a template once per distinct context. A template that throws draws the
   * fallback and logs the error.
   */
  runTemplate(
    key: string,
    row: unknown,
    parts: readonly unknown[],
    make: () => unknown,
    fallback: unknown = '',
  ): unknown {
    const ctx = this.templateContext();
    const sig = JSON.stringify([...parts, ctx.locale, ctx.direction]);
    if (this.g.templateMemo !== false) {
      const hit = this.memo.get(key);
      if (hit && hit.row === row && hit.sig === sig) return hit.out;
    }
    let out: unknown;
    try {
      out = make();
    } catch (error) {
      devWarn(
        'war-tree-grid',
        `template "${key}" threw: ${String(error)}`,
        true,
      );
      return fallback;
    }
    if (this.memo.size > 3000) this.memo.clear();
    this.memo.set(key, { row, sig, out });
    return out;
  }

  /** Forgets cached template output for some cells, or for all of them. */
  invalidateTemplates(
    keys?: readonly string[],
    columns?: readonly string[],
  ): void {
    if (!keys && !columns) {
      this.memo.clear();
      return;
    }
    for (const k of [...this.memo.keys()]) {
      const [row, col] = k.split('|');
      if (
        (!keys || keys.includes(row!)) &&
        (!columns || columns.includes(col!))
      )
        this.memo.delete(k);
    }
  }

  /** Registers or replaces an icon by name. */
  registerIcon(name: string, source: TreeIconSource): void {
    this.registry.set(name, source);
    this.grid.requestUpdate();
  }

  /**
   * The drawn icon of a name, or undefined to use the built-in glyph. An empty
   * svg draws nothing. Unknown names warn once.
   */
  icon(name: string, context: TreeIconContext = {}): unknown {
    if (!Object.hasOwn(TREE_ICONS, name) && !this.warnedIcons.has(name)) {
      this.warnedIcons.add(name);
      devWarn('war-tree-grid', `unknown icon "${name}"`, true);
    }
    const custom = this.g.iconRenderer?.(name, context);
    const own = this.g.icons;
    const source =
      custom !== undefined
        ? custom
        : own && Object.hasOwn(own, name)
          ? own[name]
          : this.registry.get(name);
    if (source === undefined) return undefined;
    let body: unknown = source;
    let mirror = TREE_ICONS[name]?.mirrorInRtl ?? false;
    if (typeof source === 'object' && source !== null && 'svg' in source) {
      body = (source as { svg: unknown }).svg;
      const m = (source as { mirrorInRtl?: boolean }).mirrorInRtl;
      if (m !== undefined) mirror = m;
    }
    if (typeof body === 'function')
      body = (body as (c: TreeIconContext) => unknown)(context);
    if (typeof body === 'string') {
      if (body === '') return html`${nothing}`;
      if (body.trimStart().startsWith('<')) {
        if (!treeIconUsesCurrentColor(body))
          devWarn(
            'war-tree-grid',
            `icon "${name}" does not use currentColor and will not follow the theme`,
            true,
          );
        body = this.grid.expansion.safeSvg(body) ?? '';
      }
    }
    return html`<span
      class="icon"
      part="icon"
      data-icon=${name}
      data-mirror=${mirror ? '' : nothing}
      aria-hidden="true"
      >${body}</span
    >`;
  }

  /** The density in effect; coarse pointers get comfortable when autoDensity is on. */
  density(): string | undefined {
    const own = (this.grid as unknown as { density?: string }).density;
    if (!this.g.autoDensity) return own;
    if (!this.pointerQuery && typeof matchMedia === 'function') {
      this.pointerQuery = matchMedia('(pointer: coarse)');
      this.pointerQuery.addEventListener('change', () =>
        this.grid.requestUpdate(),
      );
    }
    return this.pointerQuery?.matches ? 'comfortable' : own;
  }

  /** Remembers the top visible row so the new density keeps it in view. */
  private beginDensity(previous: string | undefined): void {
    const el = this.scroller();
    const height = treeDensity(previous ?? this.lastDensity)?.rowHeight;
    if (el && height && !this.topRow)
      this.topRow = { index: el.scrollTop / height, height };
  }

  private finishDensity(): void {
    const next = this.density();
    if (this.lastDensity === undefined) this.lastDensity = next;
    if (next !== this.lastDensity) {
      const detail = { previous: this.lastDensity, next };
      this.lastDensity = next;
      const el = this.scroller();
      const height = treeDensity(next)?.rowHeight;
      if (el && height && this.topRow) {
        el.scrollTop = Math.round(this.topRow.index * height);
        el.dispatchEvent(new Event('scroll'));
      }
      this.g.onDensityChange?.(detail);
      (
        this.grid as unknown as {
          emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
        }
      ).emit('density-change', detail, { cancelable: false });
    }
    this.topRow = undefined;
  }

  /** The requested scheme: an explicit theme, the colorScheme, or system. */
  schemeSetting(): 'light' | 'dark' | 'system' | undefined {
    const t = (this.grid as unknown as { theme?: string }).theme;
    if (t === 'light' || t === 'dark' || t === 'system') return t;
    if (t === 'default' || t === 'high-contrast') return undefined;
    return this.g.colorScheme;
  }

  /** The scheme in effect: light or dark, or undefined for the host theme. */
  effectiveScheme(): 'light' | 'dark' | undefined {
    const s = this.schemeSetting();
    if (!s) return undefined;
    if (s !== 'system') return s;
    const forced = this.grid
      .closest('[data-theme="dark"],[data-theme="light"]')
      ?.getAttribute('data-theme');
    if (forced === 'dark' || forced === 'light') return forced;
    return this.schemeQuery?.matches ? 'dark' : 'light';
  }

  private applyScheme(): void {
    if (
      !this.schemeQuery &&
      this.schemeSetting() === 'system' &&
      typeof matchMedia === 'function'
    ) {
      this.schemeQuery = matchMedia('(prefers-color-scheme: dark)');
      this.schemeQuery.addEventListener('change', () => this.applyScheme());
    }
    const effective = this.effectiveScheme();
    if (effective) this.grid.setAttribute('data-scheme', effective);
    else this.grid.removeAttribute('data-scheme');
    const setting = this.schemeSetting() ?? 'host';
    if (this.lastScheme === undefined)
      this.lastScheme = `${setting}|${effective}`;
    const sig = `${setting}|${effective}`;
    if (sig === this.lastScheme) return;
    const previous = this.lastScheme.split('|')[0]!;
    this.lastScheme = sig;
    const detail = { previous, next: setting, effective: effective ?? 'light' };
    this.g.onThemeChange?.(detail);
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit('theme-change', detail, { cancelable: false });
  }

  /** Swaps the visual stylesheet for the structural one in unstyled mode. */
  private applySheets(): void {
    const root = this.grid.shadowRoot;
    if (!root || typeof CSSStyleSheet === 'undefined') return;
    if (!this.sheets) {
      const base = [...root.adoptedStyleSheets];
      const structural = base.map((sheet) => {
        const next = new CSSStyleSheet();
        let text = '';
        try {
          text = [...sheet.cssRules].map((r) => r.cssText).join('\n');
        } catch {
          /* cross-origin sheet */
        }
        next.replaceSync(treeStructuralCss(text));
        return next;
      });
      this.sheets = { full: base, structural };
    }
    root.adoptedStyleSheets = this.g.unstyled
      ? this.g.structuralStyles === false
        ? []
        : this.sheets.structural
      : this.sheets.full;
  }

  /** Adds the classes of `classNames` to every element that carries the part. */
  private applyClassNames(): void {
    const root = this.grid.shadowRoot;
    if (!root) return;
    const map = this.g.classNames ?? {};
    for (const el of root.querySelectorAll('[part]')) {
      const want = el
        .getAttribute('part')!
        .split(' ')
        .flatMap((p) => (map[p] ?? '').split(/\s+/))
        .filter(Boolean);
      const had = this.appliedClasses.get(el) ?? [];
      if (had.join(' ') === want.join(' ')) continue;
      el.classList.remove(...had);
      el.classList.add(...want);
      this.appliedClasses.set(el, want);
    }
  }

  /** The current token overrides as a CSS file. */
  exportThemeCss(selector = ':root'): string {
    return treeThemeExportCss(this.g.themeTokens ?? {}, selector);
  }

  /** Applies a theme file; a malformed one changes nothing and says why. */
  importThemeCss(css: string): {
    ok: boolean;
    unknown: string[];
    error?: string;
  } {
    const r = treeThemeImportCss(css);
    if (r.error)
      return { ok: false, unknown: [], error: this.getMessage(r.error) };
    this.g.themeTokens = { ...r.tokens };
    this.grid.requestUpdate();
    return { ok: true, unknown: Object.keys(r.unknown) };
  }

  /** AA contrast of the current tokens (or the given set). */
  contrastReport(tokens: Record<string, string> = this.g.themeTokens ?? {}) {
    return treeThemeContrastReport(tokens, treeContrastRatio);
  }

  /** Sets the token overrides straight on the host: no re-render is needed. */
  private applyTokens(): void {
    const style = this.grid.style;
    for (const name of this.appliedTokens) style.removeProperty(name);
    this.appliedTokens.clear();
    for (const [key, value] of Object.entries(this.g.themeTokens ?? {})) {
      const name = treeTokenName(key);
      if (!name) {
        devWarn('war-tree-grid', `ignored invalid token "${key}"`, true);
        continue;
      }
      style.setProperty(name, value);
      this.appliedTokens.add(name);
    }
  }

  /** The computed value of every documented token. */
  getComputedTokens(): Record<string, string> {
    const cs = getComputedStyle(this.grid);
    return Object.fromEntries(
      TREE_TOKENS.map((t) => [t.name, cs.getPropertyValue(t.name).trim()]),
    );
  }

  /** Changes the locale in place; the same locale is a no-op. */
  setLocale(locale: string): void {
    if (locale === this.locale) return;
    (this.grid as unknown as { locale: string }).locale = locale;
  }

  /** The active locale. */
  get locale(): string {
    return (
      (this.grid as unknown as { locale?: string }).locale ||
      this.grid.closest('[lang]')?.getAttribute('lang') ||
      'en'
    );
  }

  /** The locale chain: full tag, base language, then English. */
  chain(locale = this.locale): string[] {
    const base = locale.split('-')[0]!;
    return [...new Set([locale, base, 'en'])];
  }

  /** The overriding message of a key, or undefined when the defaults apply. */
  resolve(key: string): string | undefined {
    const own = this.g.localeText;
    if (own && Object.hasOwn(own, key)) return own[key];
    const bundles = this.g.messages;
    if (bundles) {
      for (const loc of this.chain())
        if (loc !== 'en' || this.hasLocale(loc)) {
          const b = bundles[loc];
          if (b && typeof b === 'object' && Object.hasOwn(b, key))
            return b[key];
        }
      const aria = bundles['aria'];
      if (aria && typeof aria === 'object' && Object.hasOwn(aria, key))
        return aria[key];
      const flat = bundles[key];
      if (typeof flat === 'string') return flat;
    }
    return undefined;
  }

  private hasLocale(loc: string): boolean {
    const b = this.g.messages?.[loc];
    return !!b && typeof b === 'object';
  }

  /** The template of a key: override, fallback bundle, English default. */
  template(key: string): string {
    const own = this.resolve(key);
    if (own !== undefined) return own;
    if (this.expectsBundle()) this.noteMissing(key);
    const fb = this.g.messageFallback;
    if (fb && Object.hasOwn(fb, key)) return fb[key]!;
    return TREE_MESSAGES[key] ?? key;
  }

  private expectsBundle(): boolean {
    const m = this.g.messages;
    const hasBundle =
      !!m && Object.values(m).some((v) => typeof v === 'object');
    return hasBundle || this.locale.split('-')[0] !== 'en';
  }

  private noteMissing(key: string): void {
    const sig = `${this.locale}|${key}`;
    if (this.missing.has(sig)) return;
    this.missing.add(sig);
    const detail = { key, locale: this.locale };
    this.g.onMissingMessage?.(detail);
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit('missing-message', detail, { cancelable: false });
  }

  /** A formatted message in the active locale. */
  getMessage(key: string, vars: Record<string, string | number> = {}): string {
    return this.formatMessage(this.template(key), vars);
  }

  /** Formats a template or message key: placeholders and plurals, escaped on request. */
  formatMessage(
    template: string,
    vars: Record<string, string | number> = {},
    options: { escape?: boolean } = {},
  ): string {
    const known =
      Object.hasOwn(TREE_MESSAGES, template) ||
      this.resolve(template) !== undefined;
    return treeFormat(
      known ? this.template(template) : template,
      { ...this.g.messageArgs, ...vars },
      this.locale,
      {
        plural: this.g.pluralRules,
        escape: options.escape,
        warn: (m) => devWarn('war-tree-grid', m),
      },
    );
  }
}

// ----------------------------------------------------------------- numbers

/** Number display options of a column; `locale` overrides the grid locale. */
export interface TreeNumberFormat extends Intl.NumberFormatOptions {
  locale?: string;
}

const nfCache = new Map<string, Intl.NumberFormat>();
function numberFormatter(
  locale: string,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let f = nfCache.get(key);
  if (!f) {
    try {
      f = new Intl.NumberFormat(locale, options);
    } catch {
      f = new Intl.NumberFormat('en', options);
    }
    nfCache.set(key, f);
    if (nfCache.size > 200) nfCache.delete(nfCache.keys().next().value!);
  }
  return f;
}

/** Formats a number through Intl.NumberFormat; NaN, null and undefined are empty. */
export function treeFormatNumber(
  value: unknown,
  locale: string,
  options: TreeNumberFormat = {},
): string {
  if (value === null || value === undefined || value === '') return '';
  const n = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(n)) return '';
  const { locale: own, ...rest } = options;
  return numberFormatter(own ?? locale, rest).format(n);
}

/** Maps any Unicode decimal digit to its ASCII counterpart. */
function asciiDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (d) => {
    const cp = d.codePointAt(0)!;
    let zero = cp;
    while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1))) zero--;
    return String((cp - zero) % 10);
  });
}

/**
 * Parses a localized number. Returns undefined when the text is empty or
 * ambiguous, for example a group separator not followed by a full group.
 */
export function treeParseNumber(
  text: string,
  locale: string,
): number | null | undefined {
  const raw = asciiDigits(text).trim();
  if (raw === '') return null;
  const parts = numberFormatter(locale, {}).formatToParts(12345.6);
  const group = parts.find((p) => p.type === 'group')?.value ?? ',';
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
  const norm = (c: string) => c.replace(/[\s   ']/g, ' ');
  const g = norm(group);
  let t = raw
    .replace(/[−֊‒-―]/g, '-')
    .replace(/[‎‏؜]/g, '')
    .replace(/[^\d,.\s   '٫٬-]/g, '');
  t = norm(t.replace(/٫/g, decimal).replace(/٬/g, group));
  let negative = false;
  if (t.startsWith('-')) {
    negative = true;
    t = t.slice(1);
  } else if (/^\(.*\)$/.test(raw)) negative = true;
  if (t.includes('-')) return undefined;
  const at = t.split(decimal);
  if (at.length > 2) return undefined;
  const [whole = '', fraction = ''] = at;
  if (fraction !== '' && !/^\d+$/.test(fraction)) return undefined;
  let digits = whole;
  const hasGroup = g === ' ' ? whole.includes(' ') : whole.includes(g);
  if (hasGroup) {
    const groups = whole.split(g === ' ' ? ' ' : g);
    const first = groups[0]!;
    if (!/^\d{1,3}$/.test(first)) return undefined;
    if (!groups.slice(1).every((x) => /^\d{2,3}$/.test(x))) return undefined;
    digits = groups.join('');
  } else if (!/^\d*$/.test(whole)) return undefined;
  if (digits === '' && fraction === '') return undefined;
  const n = Number(`${digits || '0'}${fraction ? `.${fraction}` : ''}`);
  if (!Number.isFinite(n)) return undefined;
  return negative ? -n : n;
}

// ------------------------------------------------------------------- dates

/** Date display options of a column. */
export interface TreeDateFormat extends Intl.DateTimeFormatOptions {
  locale?: string;
  /** Treats values as calendar dates: never shifted by a time zone. */
  dateOnly?: boolean;
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const dfCache = new Map<string, Intl.DateTimeFormat>();

/** Converts a value to a Date, or undefined when it is not a valid date. */
export function treeToDate(value: unknown): Date | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const d =
    value instanceof Date
      ? value
      : typeof value === 'string' && DATE_ONLY.test(value)
        ? new Date(`${value}T00:00:00Z`)
        : new Date(value as string | number);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

const warnedCalendars = new Set<string>();

/** Formats a date through Intl.DateTimeFormat; invalid values are empty. */
export function treeFormatDate(
  value: unknown,
  locale: string,
  options: TreeDateFormat = {},
  context: {
    timeZone?: string;
    calendar?: string;
    warn?: (m: string) => void;
  } = {},
): string {
  const d = treeToDate(value);
  if (!d) return '';
  const { locale: own, dateOnly, ...rest } = options;
  const dateLike =
    dateOnly ?? (typeof value === 'string' && DATE_ONLY.test(value));
  const opts: Intl.DateTimeFormatOptions = { ...rest };
  if (!opts.dateStyle && !opts.timeStyle && !Object.keys(rest).length)
    Object.assign(opts, { year: 'numeric', month: 'numeric', day: 'numeric' });
  opts.timeZone = dateLike
    ? 'UTC'
    : (rest.timeZone ?? context.timeZone ?? 'UTC');
  const calendar = rest.calendar ?? context.calendar;
  const make = (cal: string | undefined) => {
    const o = cal ? { ...opts, calendar: cal } : opts;
    const key = `${own ?? locale}|${JSON.stringify(o)}`;
    let f = dfCache.get(key);
    if (!f) {
      f = new Intl.DateTimeFormat(own ?? locale, o);
      dfCache.set(key, f);
      if (dfCache.size > 200) dfCache.delete(dfCache.keys().next().value!);
    }
    return f;
  };
  try {
    return make(calendar).format(d);
  } catch {
    if (calendar && !warnedCalendars.has(calendar)) {
      warnedCalendars.add(calendar);
      context.warn?.(`unsupported calendar "${calendar}"; using gregory`);
    }
    try {
      return make('gregory').format(d);
    } catch {
      return '';
    }
  }
}

/** The order of day, month and year in a locale's numeric dates. */
export function treeDateOrder(locale: string): ('day' | 'month' | 'year')[] {
  try {
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC',
    })
      .formatToParts(new Date(Date.UTC(2001, 10, 23)))
      .map((p) => p.type)
      .filter(
        (t): t is 'day' | 'month' | 'year' =>
          t === 'day' || t === 'month' || t === 'year',
      );
  } catch {
    return ['year', 'month', 'day'];
  }
}

/** Parses typed numeric dates by the locale's field order, as ISO text. */
export function treeParseLocaleDate(
  text: string,
  locale: string,
): string | undefined {
  const parts = asciiDigits(text.trim())
    .split(/[^\d]+/)
    .filter(Boolean);
  if (parts.length !== 3) return undefined;
  const order = treeDateOrder(locale);
  const f: Record<string, number> = {};
  order.forEach((k, i) => (f[k] = Number(parts[i])));
  let year = f['year']!;
  if (year < 100) year += 2000;
  const d = new Date(Date.UTC(year, f['month']! - 1, f['day']));
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== f['month']! - 1 ||
    d.getUTCDate() !== f['day']
  )
    return undefined;
  return d.toISOString().slice(0, 10);
}

const RTL_LANGS = new Set([
  'ar',
  'he',
  'fa',
  'ur',
  'ps',
  'sd',
  'yi',
  'dv',
  'ku',
  'ug',
]);

/** The writing direction of a locale. */
export function treeLocaleDirection(locale: string): 'ltr' | 'rtl' {
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & {
      getTextInfo?: () => { direction: string };
      textInfo?: { direction: string };
    };
    const info = loc.getTextInfo?.() ?? loc.textInfo;
    if (info) return info.direction === 'rtl' ? 'rtl' : 'ltr';
  } catch {
    /* fall through */
  }
  return RTL_LANGS.has(locale.split('-')[0]!.toLowerCase()) ? 'rtl' : 'ltr';
}
