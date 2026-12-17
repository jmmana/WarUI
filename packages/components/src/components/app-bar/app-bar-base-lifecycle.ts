import { connectAppBar } from './app-bar-lifecycle.js';
import type { PropertyValues } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { matchesShortcut } from '../dropdown/dropdown-model.js';
import type { WarMenuBarItem } from '../menu-bar/war-menu-bar.js';
import type { WarPopoverFormatters } from '../popover/popover-format.js';
import { subscribeAppBarConfig } from './app-bar-config.js';
import type { WarAppBarEntry, WarAppBarState } from './app-bar-types.js';
import { PROVIDED } from './app-bar-constants.js';
import { getAppBarHost } from './app-bar-host.js';
import { applyProvider, mac, format, text, count, fire, scroller, watchScroll, onScroll, spy, syncPadding, restorePadding, willUpdate, updated } from './app-bar-lifecycle.js';
import { options } from './app-bar-state.js';
import { renderNav, drawerList, dropdown, heading, renderStart } from './app-bar-render-start.js';
import { renderSearch } from './app-bar-render-search.js';
import { renderEnd } from './app-bar-render-end.js';
import { renderCrumbs, render } from './app-bar-render.js';

/** Campos privados, ciclo de vida de Lit, scroll, localización y renderizado de `WarAppBar`. */
export class AppBarBaseLifecycle extends WarElement {
  /** Recent events, newest last (at most 50). */
  readonly eventLog: { type: string; detail: unknown }[] = [];

  private readonly localize = new LocalizeController(this);

  private scrollCleanup?: () => void;

  private lastY = 0;

  private frame = 0;

  private searchTimer?: ReturnType<typeof setTimeout>;

  private previousPadding: string | undefined;

  private stateSnapshot?: Readonly<WarAppBarState>;

  private readonly stateListeners = new Set<() => void>();

  private imperativeFocus?: HTMLElement;

  private renders = 0;

  private scrollUpdates = 0;

  /** Properties the page set itself; the provider never overrides them. */
  private readonly explicit = new Set<string>();

  private constructed = false;

  private applyingProvider = false;

  constructor() {
    super();
    this.constructed = true;
  }

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: Parameters<WarElement['requestUpdate']>[2],
  ): void {
    if (
      getAppBarHost(this).constructed &&
      !getAppBarHost(this).applyingProvider &&
      typeof name === 'string' &&
      PROVIDED.includes(name as (typeof PROVIDED)[number])
    )
      getAppBarHost(this).explicit.add(name);
    super.requestUpdate(name, oldValue, options);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    connectAppBar(getAppBarHost(this));
  }

  private applyProvider = (): void => applyProvider(getAppBarHost(this));

  private get mac(): boolean { return mac(getAppBarHost(this)); }

  /** Locale-aware helpers for the current language. */
  get format(): WarPopoverFormatters { return format(getAppBarHost(this)); }

  private text(key: string): string { return text(getAppBarHost(this), key); }

  private count(value: number): string { return count(getAppBarHost(this), value); }

  private fire(name: string, detail: unknown, cancelable = false): boolean { return fire(getAppBarHost(this), name, detail, cancelable); }

  private scroller(): HTMLElement | null { return scroller(getAppBarHost(this)); }

  private watchScroll(): void { watchScroll(getAppBarHost(this)); }

  /** Recomputes the scroll dependent state. */
  onScroll(): void { onScroll(getAppBarHost(this)); }

  private spy(): void { spy(getAppBarHost(this)); }

  private syncPadding(): void { syncPadding(getAppBarHost(this)); }

  private restorePadding(): void { restorePadding(getAppBarHost(this)); }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getAppBarHost(this), changed); }

  protected override updated(changed: PropertyValues): void { updated(getAppBarHost(this), changed); }

  private renderSearch(): unknown { return renderSearch(getAppBarHost(this)); }

  private renderNav(): unknown { return renderNav(getAppBarHost(this)); }

  private drawerList(items: readonly WarMenuBarItem[]): unknown { return drawerList(getAppBarHost(this), items); }

  private dropdown(label: string, trigger: unknown, entries: readonly WarAppBarEntry[], choose: (id: string) => void, options: { searchable?: boolean; value?: string; header?: string } = {},): unknown { return dropdown(getAppBarHost(this), label, trigger, entries, choose, options); }

  private renderEnd(): unknown { return renderEnd(getAppBarHost(this)); }

  private heading(): unknown { return heading(getAppBarHost(this)); }

  private renderStart(): unknown { return renderStart(getAppBarHost(this)); }

  private renderCrumbs(): unknown { return renderCrumbs(getAppBarHost(this)); }

  override render(): unknown { return render(getAppBarHost(this)); }
}
