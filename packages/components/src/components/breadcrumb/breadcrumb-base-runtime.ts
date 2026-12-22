import { LocalizeController } from '../../controllers/localize-controller.js';
import { getEffectiveLocale, getMessage, setMessages, formatPlural, applyLocale } from './breadcrumb-i18n.js';
import { getBreadcrumbElement, getBreadcrumbGroups, getBreadcrumbHost } from './breadcrumb-host.js';
import { BREADCRUMB_TOKENS } from './breadcrumb-extras.js';
import { getToken, getThemeVersion, setTheme, getThemeJson, applyThemeImport } from './breadcrumb-theme.js';
import { resolveIdle, getNow, createId, applyBatch } from './breadcrumb-testing.js';
import { renderStats, getLayoutShift, getMemoryStats, getMetrics } from './breadcrumb-metrics.js';
import { measure, getWidth } from './breadcrumb-layout.js';
import { applyPendingCancel } from './breadcrumb-pending-labels.js';
import { closeDisposables, loadModule, willUpdate, updated } from './breadcrumb-lifecycle.js';
import { type PropertyValues } from 'lit';
import { render } from './breadcrumb-render.js';
import { BreadcrumbTrailBase } from './breadcrumb-base-trail.js';
import type { WarBreadcrumb } from './war-breadcrumb.js';

/** Holds the locale, theme tokens, measuring, metrics, testing hooks, disposal and element lifecycle of the breadcrumb. */
export class BreadcrumbRuntimeBase extends BreadcrumbTrailBase {
  private readonly localize = new LocalizeController(this);

  private remeasures = 0;

  private resizeTimer: ReturnType<typeof globalThis.setTimeout> | undefined;

  private renderStarted = 0;

  private readonly samples: number[] = [];

  private renderCount = 0;

  private itemsUpdated = 0;

  private lastSignature: string[] = [];

  private shift = 0;

  private lastHeight = -1;

  private idCounter = 0;

  private cacheStamps = new Map<string, number>();

  private readonly loaded = new Map<string, Promise<unknown>>();

  private readonly seen = new Set<string>();

  private themeSwitchTimer:
    ReturnType<typeof globalThis.setTimeout> | undefined;

  /** Cached label widths in characters. */
  readonly measureCache = new Map<string, number>();

  private get effectiveLocale(): string { return getEffectiveLocale(getBreadcrumbHost(this)); }

  private getMessage(key: string, values?: Record<string, string | number>): string { return getMessage(getBreadcrumbHost(this), key, values); }

  /** Replaces built-in strings. Unknown keys fall back to the built-in text. */
  setMessages(messages: Readonly<Record<string, string>>): void { setMessages(getBreadcrumbHost(this), messages); }

  /** Formats a message with plural rules for the current locale. */
  plural(template: string, n: number): string { return formatPlural(getBreadcrumbHost(this), template, n); }

  /** Token names and their defaults. */
  static readonly tokenNames: readonly string[] =
    Object.keys(BREADCRUMB_TOKENS);

  /** Current value of a token, set on this trail or the default. */
  getToken(name: string): string | undefined { return getToken(getBreadcrumbHost(this), name); }

  /** Version of the exported theme format. */
  get themeVersion(): number { return getThemeVersion(); }

  private appliedTokens = new Set<string>();

  /** Changes the theme of this trail only, optionally with a short fade. */
  setTheme(theme: 'auto' | 'light' | 'dark' | 'high-contrast'): void { setTheme(getBreadcrumbHost(this), theme); }

  /** Serialises the theme and tokens. */
  exportTheme(): string { return getThemeJson(getBreadcrumbHost(this)); }

  /** Applies a theme file; invalid or newer files are rejected. */
  importTheme(json: string): boolean { return applyThemeImport(getBreadcrumbHost(this), json); }

  /** Switches the language and rewrites linked paths. */
  switchLocale(locale: string): void { applyLocale(getBreadcrumbHost(this), locale); }

  /** Resolves when rendering, label loading and menus are done. */
  async whenIdle(): Promise<void> { return resolveIdle(getBreadcrumbHost(this)); }

  /** Time source that tests can freeze. */
  now(): number { return getNow(getBreadcrumbHost(this)); }

  /** Deterministic ids in test mode. */
  nextId(): string { return createId(getBreadcrumbHost(this)); }

  /** Work done by the last renders. */
  get renderStats(): { renders: number; itemsUpdated: number; remeasures: number; } { return renderStats(getBreadcrumbHost(this)); }

  /** Runs several changes and resolves after the single resulting render. */
  async batch(change: () => void,): Promise<{ renders: number; itemsUpdated: number }> { return applyBatch(getBreadcrumbHost(this), change); }

  /** Width of a label in characters, cached. */
  measure(label: string): number { return measure(getBreadcrumbHost(this), label); }

  /** Layout movement in pixels between the last two renders. */
  get layoutShift(): number { return getLayoutShift(getBreadcrumbHost(this)); }

  /** Drops label requests that are still waiting. */
  cancelPending(): void { applyPendingCancel(getBreadcrumbHost(this)); }

  /** Releases listeners, timers and caches. */
  dispose(): void { closeDisposables(getBreadcrumbHost(this)); }

  private isDisposed = false;

  /** What is held in memory right now. */
  get memoryStats(): { listeners: number; cacheEntries: number; pending: number; disposed: boolean; } { return getMemoryStats(getBreadcrumbHost(this)); }

  /** Loads an optional module once. */
  loadModule(name: string): Promise<unknown> { return loadModule(getBreadcrumbHost(this), name); }

  /** Timings of the renders so far. */
  getMetrics(): { renders: number; lastRender: number; averageRender: number; maxRender: number; } { return getMetrics(getBreadcrumbHost(this)); }

  private measured = 0;

  private lastHidden = -1;

  private observer: ResizeObserver | undefined;

  override connectedCallback(): void {
    const host = getBreadcrumbHost(this);
    super.connectedCallback();
    if (host.persistKey && !host.items.length) this.restore();
    if (host.ssr || host.staticFallback) this.hydrate();
    if (host.defaultExpanded && !this.hasUpdated) host.expanded = true;
    for (const name of host.preload) void this.loadModule(name);
    void this.ownerDocument.fonts?.ready?.then(() => {
      this.measureCache.clear();
      this.remeasures++;
    });
    window.addEventListener('popstate', host.handlePopState);
    this.disposables.add(() => {
      window.removeEventListener('popstate', host.handlePopState);
      getBreadcrumbGroups(this).get(host.groupName)?.delete(getBreadcrumbElement(this));
      host.groupName = '';
      document.title = host.originalTitle ?? document.title;
      host.originalTitle = undefined;
    });
    if (typeof ResizeObserver === 'undefined') return;
    this.observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      if (Math.abs(width - this.measured) < 1) return;
      this.measured = width;
      if (host.resizeDebounce > 0) {
        globalThis.clearTimeout(this.resizeTimer);
        this.resizeTimer = globalThis.setTimeout(() => {
          this.remeasures++;
          this.requestUpdate();
        }, host.resizeDebounce);
        return;
      }
      this.remeasures++;
      this.requestUpdate();
    });
    this.observer.observe(this);
    this.disposables.add(() => this.observer?.disconnect());
  }

  private get width(): number { return getWidth(getBreadcrumbHost(this)); }

  protected override willUpdate(changes: PropertyValues<WarBreadcrumb>): void { willUpdate(getBreadcrumbHost(this), changes); }

  protected override updated(): void { updated(getBreadcrumbHost(this)); }

  protected override render() { return render(getBreadcrumbHost(this)); }
}
