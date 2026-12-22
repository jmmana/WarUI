import { applyAppBar } from './app-bar-lifecycle.js';
import type { PropertyValues } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import '../dropdown/dropdown-model.js';
import type { WarMenuBarItem } from '../menu-bar/war-menu-bar.js';
import type { WarPopoverFormatters } from '../popover/popover-format.js';
import './app-bar-config.js';
import type { WarAppBarEntry, WarAppBarState } from './app-bar-types.js';
import { PROVIDED } from './app-bar-constants.js';
import { getAppBarHost } from './app-bar-host.js';
import { applyProvider, isMac, format, computeText, computeCount, emitFire, computeScroller, updateWatchScroll, handleScroll, willUpdate, updated } from './app-bar-lifecycle.js';
import './app-bar-state.js';
import { renderNav, computeDrawerList, computeDropdown, computeHeading, renderStart } from './app-bar-render-start.js';
import { renderSearch } from './app-bar-render-search.js';
import { renderEnd } from './app-bar-render-end.js';
import { renderCrumbs, render } from './app-bar-render.js';
import type * as Aids from './features/aids.js';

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

  private isConstructed = false;

  private isApplyingProvider = false;

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: Parameters<WarElement['requestUpdate']>[2],
  ): void {
    if (
      getAppBarHost(this).isConstructed &&
      !getAppBarHost(this).applyingProvider &&
      typeof name === 'string' &&
      PROVIDED.includes(name as (typeof PROVIDED)[number])
    )
      getAppBarHost(this).explicit.add(name);
    super.requestUpdate(name, oldValue, options);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    applyAppBar(getAppBarHost(this));
  }

  private applyProvider = (): void => applyProvider(getAppBarHost(this));

  private get mac(): boolean { return isMac(); }

  /** Locale-aware helpers for the current language. */
  get format(): WarPopoverFormatters { return format(getAppBarHost(this)); }

  private getText(key: string): string { return computeText(getAppBarHost(this), key); }

  private getCount(value: number): string { return computeCount(getAppBarHost(this), value); }

  private emitValue(name: string, detail: unknown, cancelable = false): boolean { return emitFire(getAppBarHost(this), name, detail, cancelable); }

  private getScroller(): HTMLElement | null { return computeScroller(getAppBarHost(this)); }

  private applyWatchScroll(): void { updateWatchScroll(getAppBarHost(this)); }

  /** Recomputes the scroll dependent state. */
  onScroll(): void { handleScroll(getAppBarHost(this)); }

  private applySpy(): void { this.feature<typeof Aids>('aids')?.updateSpy(getAppBarHost(this)); }

  private syncPadding(): void { this.feature<typeof Aids>('aids')?.syncPadding(getAppBarHost(this)); }

  private applyPadding(): void { this.feature<typeof Aids>('aids')?.updatePadding(getAppBarHost(this)); }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getAppBarHost(this), changed); }

  protected override updated(changed: PropertyValues): void { updated(getAppBarHost(this), changed); }

  private renderSearch(): unknown { return renderSearch(getAppBarHost(this)); }

  private renderNav(): unknown { return renderNav(getAppBarHost(this)); }

  private getDrawerList(items: readonly WarMenuBarItem[]): unknown { return computeDrawerList(getAppBarHost(this), items); }

  private getDropdown(label: string, trigger: unknown, entries: readonly WarAppBarEntry[], choose: (id: string) => void, options: { searchable?: boolean; value?: string; header?: string } = {},): unknown { return computeDropdown(getAppBarHost(this), label, trigger, entries, choose, options); }

  private renderEnd(): unknown { return renderEnd(getAppBarHost(this)); }

  private getHeading(): unknown { return computeHeading(getAppBarHost(this)); }

  private renderStart(): unknown { return renderStart(getAppBarHost(this)); }

  private renderCrumbs(): unknown { return renderCrumbs(getAppBarHost(this)); }

  override render(): unknown { return render(getAppBarHost(this)); }
}
