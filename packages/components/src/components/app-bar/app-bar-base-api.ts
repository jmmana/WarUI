import { AppBarBaseLifecycle } from './app-bar-base-lifecycle.js';
import type { WarAppBarPageMeta } from './app-bar-context.js';
import type { WarAppBarState } from './app-bar-types.js';
import { getAppBarHost } from './app-bar-host.js';
import { hydrate, destroy } from './app-bar-lifecycle.js';
import { getSnapshot, subscribe, rememberFocus, restoreImperativeFocus, expandSearch, collapseSearch, openMobileDrawer, closeAllMenus, setPageMeta, getState, validate, diagnostics, clean, say, selectionText, toolbarItems, rove, onKey, navigate, onSearch, options, submit } from './app-bar-state.js';
import type { WarAppBar } from './war-app-bar.js';

/** API pública de hidratación, estado, foco, búsqueda, navegación de teclado y diagnóstico de `WarAppBar`. */
export class AppBarBaseApi extends AppBarBaseLifecycle {
  /** Release deferred SSR hydration after assigning the server's object properties. */
  hydrate(properties: Partial<WarAppBar> = {}): Promise<boolean> { return hydrate(getAppBarHost(this), properties); }

  /** Removes the bar and undoes what it changed in the document. */
  destroy(): void { destroy(getAppBarHost(this)); }

  /** Stable external-store snapshot; unchanged scroll pixels keep the same identity. */
  getSnapshot(): Readonly<WarAppBarState> { return getSnapshot(getAppBarHost(this)); }

  /** Subscribe to semantic state changes. Call the returned disposer on unmount. */
  subscribe(listener: () => void): () => void { return subscribe(getAppBarHost(this), listener); }

  private rememberFocus(): void { rememberFocus(getAppBarHost(this)); }

  private restoreImperativeFocus(): void { restoreImperativeFocus(getAppBarHost(this)); }

  expandSearch(): void { expandSearch(getAppBarHost(this)); }

  collapseSearch(): void { collapseSearch(getAppBarHost(this)); }

  openMobileDrawer(): void { openMobileDrawer(getAppBarHost(this)); }

  /** Closes every menu, popover, search list and the drawer. */
  closeAllMenus(): void { closeAllMenus(getAppBarHost(this)); }

  /** Replace all route metadata together; omitted values clear stale context. */
  setPageMeta(meta: WarAppBarPageMeta): void { setPageMeta(getAppBarHost(this), meta); }

  getState(): WarAppBarState { return getState(getAppBarHost(this)); }

  /** Problems that would hurt accessibility or layout. */
  validate(): string[] { return validate(getAppBarHost(this)); }

  diagnostics(): { renders: number; scrollUpdates: number } { return diagnostics(getAppBarHost(this)); }

  private clean<T extends { label?: string }>(list: readonly T[] | undefined,): T[] { return clean<T>(getAppBarHost(this), list); }

  private say(message: string): void { say(getAppBarHost(this), message); }

  private selectionText(): string { return selectionText(getAppBarHost(this)); }

  private toolbarItems(): HTMLElement[] { return toolbarItems(getAppBarHost(this)); }

  private rove(from?: HTMLElement): void { rove(getAppBarHost(this), from); }

  private readonly onKey = (event: KeyboardEvent): void => onKey(getAppBarHost(this), event);

  private navigate(entry: { id: string; href?: string }, event?: Event): void { navigate(getAppBarHost(this), entry, event); }

  private onSearch(value: string): void { onSearch(getAppBarHost(this), value); }

  private options(): string[] { return options(getAppBarHost(this)); }

  private submit(value: string, event?: Event): void { submit(getAppBarHost(this), value, event); }
}
