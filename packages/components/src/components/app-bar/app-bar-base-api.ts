import { AppBarBaseLifecycle } from './app-bar-base-lifecycle.js';
import type { WarAppBarPageMeta } from './app-bar-context.js';
import type { WarAppBarState } from './app-bar-types.js';
import { getAppBarHost } from './app-bar-host.js';
import { isHydrate, applyDestroy } from './app-bar-lifecycle.js';
import { getSnapshot, applyValue, updateRememberFocus, updateImperativeFocus, openSearch, closeSearch, openMobileDrawer, closeAllMenus, setPageMeta, getState, resolveValue, getDiagnostics, computeClean, updateSay, computeSelectionText, applyKey, updateNavigate, applySearch, computeOptions, updateSubmit } from './app-bar-state.js';
import type { WarAppBar } from './war-app-bar.js';
import type * as Aids from './features/aids.js';

/** API pública de hidratación, estado, foco, búsqueda, navegación de teclado y diagnóstico de `WarAppBar`. */
export class AppBarBaseApi extends AppBarBaseLifecycle {
  /** Release deferred SSR hydration after assigning the server's object properties. */
  hydrate(properties: Partial<WarAppBar> = {}): Promise<boolean> { return isHydrate(getAppBarHost(this), properties); }

  /** Removes the bar and undoes what it changed in the document. */
  destroy(): void { applyDestroy(getAppBarHost(this)); }

  /** Stable external-store snapshot; unchanged scroll pixels keep the same identity. */
  getSnapshot(): Readonly<WarAppBarState> { return getSnapshot(getAppBarHost(this)); }

  /** Subscribe to semantic state changes. Call the returned disposer on unmount. */
  subscribe(listener: () => void): () => void { return applyValue(getAppBarHost(this), listener); }

  private applyRememberFocus(): void { updateRememberFocus(getAppBarHost(this)); }

  private applyImperativeFocus(): void { updateImperativeFocus(getAppBarHost(this)); }

  expandSearch(): void { openSearch(getAppBarHost(this)); }

  collapseSearch(): void { closeSearch(getAppBarHost(this)); }

  openMobileDrawer(): void { openMobileDrawer(getAppBarHost(this)); }

  /** Closes every menu, popover, search list and the drawer. */
  closeAllMenus(): void { closeAllMenus(getAppBarHost(this)); }

  /** Replace all route metadata together; omitted values clear stale context. */
  setPageMeta(meta: WarAppBarPageMeta): void { setPageMeta(getAppBarHost(this), meta); }

  getState(): WarAppBarState { return getState(getAppBarHost(this)); }

  /** Problems that would hurt accessibility or layout. */
  validate(): string[] { return resolveValue(getAppBarHost(this)); }

  diagnostics(): { renders: number; scrollUpdates: number } { return getDiagnostics(getAppBarHost(this)); }

  private getClean<T extends { label?: string }>(list: readonly T[] | undefined,): T[] { return computeClean<T>(getAppBarHost(this), list); }

  private applySay(message: string): void { updateSay(getAppBarHost(this), message); }

  private getSelectionText(): string { return computeSelectionText(getAppBarHost(this)); }

  private getToolbarItems(): HTMLElement[] { return this.feature<typeof Aids>('aids')?.computeToolbarItems(getAppBarHost(this)) ?? []; }

  private applyRove(from?: HTMLElement): void { this.feature<typeof Aids>('aids')?.updateRove(getAppBarHost(this), from); }

  private readonly handleKey = (event: KeyboardEvent): void => applyKey(getAppBarHost(this), event);

  private applyNavigate(entry: { id: string; href?: string }, event?: Event): void { updateNavigate(getAppBarHost(this), entry, event); }

  private handleSearch(value: string): void { applySearch(getAppBarHost(this), value); }

  private getOptions(): string[] { return computeOptions(getAppBarHost(this)); }

  private applySubmit(value: string, event?: Event): void { updateSubmit(getAppBarHost(this), value, event); }
}
