import type { WarMenuBar } from '../menu-bar/war-menu-bar.js';
import { applyAppBarPageMeta, type WarAppBarPageMeta } from './app-bar-context.js';
import type { WarAppBarState } from './app-bar-types.js';
import { getFold } from './app-bar-constants.js';
import type { AppBarHost } from './app-bar-host.js';
import type * as Aids from './features/aids.js';
import type { WarAppBar } from './war-app-bar.js';

/** Executes getSnapshot for WarAppBar. */
export function getSnapshot(host: AppBarHost): Readonly<WarAppBarState> {
  const next = host.getState();
  if (
    !host.stateSnapshot ||
    (Object.keys(next) as (keyof WarAppBarState)[]).some(
      (key) => next[key] !== host.stateSnapshot![key],
    )
  )
    host.stateSnapshot = Object.freeze(next);
  return host.stateSnapshot;
}

/** Executes subscribe for WarAppBar. */
export function applyValue(host: AppBarHost, listener: () => void): () => void {
  host.stateListeners.add(listener);
  return () => {
    host.stateListeners.delete(listener);
  };
}

/** Executes rememberFocus for WarAppBar. */
export function updateRememberFocus(host: AppBarHost): void {
  const active = host.ownerDocument.activeElement;
  if (active instanceof HTMLElement && active !== host)
    host.imperativeFocus = active;
}

/** Executes restoreImperativeFocus for WarAppBar. */
export function updateImperativeFocus(host: AppBarHost): void {
  if (host.imperativeFocus?.isConnected) host.imperativeFocus.focus();
  host.imperativeFocus = undefined;
}

/** Executes expandSearch for WarAppBar. */
export function openSearch(host: AppBarHost): void {
  host.applyRememberFocus();
  host.showSearch = true;
  host.isSearching = true;
}

/** Executes collapseSearch for WarAppBar. */
export function closeSearch(host: AppBarHost): void {
  host.isSearching = false;
  host.applyImperativeFocus();
}

/** Executes openMobileDrawer for WarAppBar. */
export function openMobileDrawer(host: AppBarHost): void {
  host.applyRememberFocus();
  host.isDrawer = true;
}

/** Executes closeAllMenus for WarAppBar. */
export function closeAllMenus(host: AppBarHost): void {
  for (const node of host.renderRoot?.querySelectorAll<
    HTMLElement & { hide(): void }
  >('war-dropdown, war-popover') ?? [])
    node.hide();
  void host.renderRoot?.querySelector<WarMenuBar>('war-menu-bar')?.close();
  host.isDrawer = false;
  host.isSearching = false;
  host.applyImperativeFocus();
}

/** Executes setPageMeta for WarAppBar. */
export function setPageMeta(host: AppBarHost, meta: WarAppBarPageMeta): void {
  applyAppBarPageMeta(host as unknown as WarAppBar, meta);
}

/** Executes getState for WarAppBar. */
export function getState(host: AppBarHost): WarAppBarState {
  return {
    scrolled: host.isScrolled,
    hidden: host.isAway,
    narrow: host.isNarrow,
    drawerOpen: host.isDrawer,
    searchOpen: host.isSearching,
    active: host.active || host.currentHref,
    selection: host.selectionMode ? host.selectedCount : 0,
  };
}

/** Executes validate for WarAppBar. */
export function resolveValue(host: AppBarHost): string[] {
  const problems: string[] = [];
  for (const action of host.actions ?? [])
    if (!action?.label)
      problems.push(`action "${action?.id}" has no accessible label`);
  if (host.brandLogoSrc && !host.brandTitle)
    problems.push('logo without brand-title has no accessible name');
  if (host.position === 'bottom' && host.hideOnScroll && host.skipLinkHref)
    problems.push('a bottom bar should not own the skip link');
  return problems;
}

/** Executes diagnostics for WarAppBar. */
export function getDiagnostics(host: AppBarHost): { renders: number; scrollUpdates: number } {
  return { renders: host.renders, scrollUpdates: host.scrollUpdates };
}

/** Executes clean for WarAppBar. */
export function computeClean<T extends { label?: string }>(host: AppBarHost, list: readonly T[] | undefined,): T[] {
  return Array.isArray(list)
    ? (list as readonly T[]).filter(
        (entry) => !!entry && typeof entry.label === 'string',
      )
    : [];
}

/** Executes say for WarAppBar. */
export function updateSay(host: AppBarHost, message: string): void {
  const live = host.renderRoot.querySelector('[part="live"]');
  if (live && host.announceStateChanges) live.textContent = message;
}

/** Executes selectionText for WarAppBar. */
export function computeSelectionText(host: AppBarHost): string {
  const form = new Intl.PluralRules(host.localize.locale).select(
    host.selectedCount,
  );
  return host.getText(
    form === 'one' ? 'appBarSelectedOne' : 'appBarSelectedOther',
  ).replace('{count}', host.format.number(host.selectedCount));
}

/** Handles onKey callback for WarAppBar. */
export function applyKey(host: AppBarHost, event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    host.isDrawer = false;
    host.isSearching = false;
    return;
  }
  host.feature<typeof Aids>('aids')?.handleToolbarKey(host, event);
}

/** Executes navigate for WarAppBar. */
export function updateNavigate(host: AppBarHost, entry: { id: string; href?: string }, event?: Event): void {
  const href = entry.href ?? '';
  if (!host.emitValue('nav-select', { id: entry.id, href }, true))
    event?.preventDefault();
  host.isDrawer = false;
}

/** Executes onSearch for WarAppBar. */
export function applySearch(host: AppBarHost, value: string): void {
  host.searchValue = value;
  host.cursor = -1;
  clearTimeout(host.searchTimer);
  const send = () => host.emitValue('search-input', { value });
  if (host.searchDebounce)
    host.searchTimer = setTimeout(send, host.searchDebounce);
  else send();
}

/** Executes options for WarAppBar. */
export function computeOptions(host: AppBarHost): string[] {
  const query = getFold(host.searchValue);
  if (host.searchResults)
    return host.getClean(host.searchResults)
      .filter((result) => getFold(result.label).includes(query))
      .slice(0, host.maxResults)
      .map((result) => result.label);
  return query ? [] : [...(host.recentSearches ?? [])];
}

/** Executes submit for WarAppBar. */
export function updateSubmit(host: AppBarHost, value: string, event?: Event): void {
  if (!host.searchAction) event?.preventDefault();
  host.searchValue = value;
  host.isSearching = false;
  host.cursor = -1;
  host.emitValue('search-submit', { value });
}
