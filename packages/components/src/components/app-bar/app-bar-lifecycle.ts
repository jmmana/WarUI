import { matchesShortcut } from '../dropdown/dropdown-model.js';
import { subscribeAppBarConfig } from './app-bar-config.js';
import type { PropertyValues } from 'lit';
import { popoverFormatters, type WarPopoverFormatters } from '../popover/popover-format.js';
import { appBarProviderValues } from './app-bar-config.js';
import { PROVIDED } from './app-bar-constants.js';
import type { AppBarHost } from './app-bar-host.js';
import type { WarAppBar } from './war-app-bar.js';

/** Handles applyProvider callback for WarAppBar. */
export function applyProvider(host: AppBarHost): void {
  const values = appBarProviderValues(host);
  host.applyingProvider = true;
  for (const key of PROVIDED) {
    if (host.explicit.has(key) || values[key] === undefined) continue;
    (host as unknown as Record<string, unknown>)[key] = values[key];
  }
  host.applyingProvider = false;
}

/** Computes mac for WarAppBar. */
export function isMac(): boolean {
  return /Mac|iPhone|iPad/.test(navigator.platform);
}

/** Computes format for WarAppBar. */
export function format(host: AppBarHost): WarPopoverFormatters {
  return popoverFormatters(host.localize.locale, {
    numberingSystem: host.numberingSystem,
  });
}

/** Executes text for WarAppBar. */
export function computeText(host: AppBarHost, key: string): string {
  return host.messages?.[key] ?? host.localize.message(key);
}

/** Executes count for WarAppBar. */
export function computeCount(host: AppBarHost, value: number): string {
  return value > host.maxBadge
    ? `${host.format.number(host.maxBadge)}+`
    : host.format.number(value);
}

/** Executes fire for WarAppBar. */
export function emitFire(host: AppBarHost, name: string, detail: unknown, cancelable = false): boolean {
  host.eventLog.push({ type: `war-${name}`, detail });
  if (host.eventLog.length > 50) host.eventLog.shift();
  return host.emit(name, detail, { cancelable });
}

/** Executes hydrate for WarAppBar. */
export function isHydrate(host: AppBarHost, properties: Partial<WarAppBar> = {}): Promise<boolean> {
  Object.assign(host, properties);
  host.removeAttribute('defer-hydration');
  return host.updateComplete;
}

/** Executes destroy for WarAppBar. */
export function applyDestroy(host: AppBarHost): void {
  host.remove();
}

/** Executes scroller for WarAppBar. */
export function computeScroller(host: AppBarHost): HTMLElement | null {
  return host.scrollTarget
    ? host.ownerDocument.querySelector<HTMLElement>(host.scrollTarget)
    : null;
}

/** Executes watchScroll for WarAppBar. */
export function updateWatchScroll(host: AppBarHost): void {
  host.scrollCleanup?.();
  const view = host.ownerDocument.defaultView;
  if (!view) return;
  const target: EventTarget = host.getScroller() ?? view;
  let isQueued = false;
  const listener = () => {
    // Scroll events are batched to one update per frame.
    if (isQueued) return;
    isQueued = true;
    host.frame = view.requestAnimationFrame(() => {
      isQueued = false;
      host.onScroll();
    });
  };
  target.addEventListener('scroll', listener, { passive: true });
  host.scrollCleanup = () => target.removeEventListener('scroll', listener);
  host.onScroll();
}

/** Executes onScroll for WarAppBar. */
export function handleScroll(host: AppBarHost): void {
  const box = host.getScroller() ?? host.ownerDocument.documentElement;
  const y = host.scrollTarget
    ? box.scrollTop
    : (host.ownerDocument.defaultView?.scrollY ?? 0);
  host.scrollUpdates++;
  host.isScrolled = y > host.scrollThreshold;
  if (host.hideOnScroll) {
    if (y < host.lastY || y < host.hideThreshold) host.isAway = false;
    else if (y > host.lastY && !host.isDrawer && !host.matches(':focus-within'))
      host.isAway = true;
  } else host.isAway = false;
  host.lastY = y;
  const range = box.scrollHeight - box.clientHeight;
  host.progress = range > 0 ? Math.min(1, y / range) : 0;
  if (host.scrollSpy) host.applySpy();
}

/** Executes spy for WarAppBar. */
export function updateSpy(host: AppBarHost): void {
  const top =
    (host.getScroller()?.getBoundingClientRect().top ?? 0) +
    host.scrollSpyOffset;
  let current = '';
  for (const item of host.items ?? []) {
    if (!item.href?.startsWith('#')) continue;
    const section = host.ownerDocument.querySelector(item.href);
    if (section && section.getBoundingClientRect().top <= top)
      current = item.href;
  }
  if (current && current !== host.active) {
    host.active = current;
    host.emitValue('spy-change', { id: current.slice(1) });
  }
}

/** Executes syncPadding for WarAppBar. */
export function syncPadding(host: AppBarHost): void {
  if (!host.syncScrollPadding) return;
  const root = host.ownerDocument.documentElement;
  host.previousPadding ??= root.style.scrollPaddingTop;
  root.style.scrollPaddingTop = `${host.getBoundingClientRect().height + 8}px`;
}

/** Executes restorePadding for WarAppBar. */
export function updatePadding(host: AppBarHost): void {
  if (host.previousPadding === undefined) return;
  host.ownerDocument.documentElement.style.scrollPaddingTop =
    host.previousPadding;
  host.previousPadding = undefined;
}

/** Executes willUpdate for WarAppBar. */
export function willUpdate(host: AppBarHost, changed: PropertyValues): void {
  host.renders++;
  if (changed.has('announcement')) host.isDismissed = false;
  if (changed.has('searchResults')) host.cursor = -1;
}

/** Executes updated for WarAppBar. */
export function updated(host: AppBarHost, changed: PropertyValues): void {
  host.toggleAttribute('data-war-hidden', host.isAway);
  host.toggleAttribute('data-war-scrolled', host.isScrolled);
  if (
    !host.scrollCleanup ||
    (changed.has('scrollTarget') && changed.get('scrollTarget') !== undefined)
  )
    host.applyWatchScroll();
  if (changed.has('syncScrollPadding')) {
    if (host.syncScrollPadding) host.syncPadding();
    else host.applyPadding();
  }
  if (changed.has('stackOrder'))
    host.style.setProperty(
      '--_stack',
      `calc(var(--war-appbar-height, 3.5rem) * ${host.stackOrder})`,
    );
  const dialog = host.renderRoot.querySelector('dialog');
  if (dialog && host.isDrawer && !dialog.open) dialog.showModal?.();
  else if (dialog && !host.isDrawer && dialog.open) dialog.close();
  if (
    host.announceStateChanges &&
    (changed.has('selectionMode') || changed.has('selectedCount')) &&
    host.selectionMode
  )
    host.applySay(host.getSelectionText());
  if (changed.has('isSearching') && host.isSearching) {
    host.applySay(host.getText('appBarSearch'));
    host.renderRoot.querySelector('input')?.focus();
  }
  if (host.toolbarNavigation) host.applyRove();
  if (
    (changed.has('isDrawer') && !host.isDrawer) ||
    (changed.has('isSearching') && !host.isSearching)
  )
    host.applyImperativeFocus();
  const previous = host.stateSnapshot;
  if (host.getSnapshot() !== previous)
    for (const listener of [...host.stateListeners]) listener();
}

/** Attaches config, viewport, resize, and shortcut listeners when connected. */
export function applyAppBar(host: AppBarHost): void {
  host.applyProvider();
  host.disposables.add(subscribeAppBarConfig(host.applyProvider));
  const doc = host.ownerDocument;
  const view = doc.defaultView;
  if (!view) return;
  const resize = () => {
    const width = host.getBoundingClientRect().width;
    host.isNarrow = width > 0 && width < host.collapseBelow;
    host.syncPadding();
  };
  const key = (event: KeyboardEvent) => {
    if (
    host.showCommandTrigger &&
    matchesShortcut(event, host.commandShortcut, host.mac)
    ) {
    event.preventDefault();
    host.emitValue('command-open', undefined);
    }
  };
  const viewport = view.visualViewport;
  const keyboard = () =>
    host.toggleAttribute(
    'data-keyboard',
    host.hideOnKeyboard &&
      host.position === 'bottom' &&
      !!viewport &&
      viewport.height < view.innerHeight * 0.75,
    );
  doc.addEventListener('keydown', key);
  view.addEventListener('resize', resize);
  viewport?.addEventListener('resize', keyboard);
  const observer =
    typeof ResizeObserver === 'undefined'
    ? undefined
    : new ResizeObserver(() => requestAnimationFrame(resize));
  observer?.observe(host);
  host.disposables.add(() => {
    doc.removeEventListener('keydown', key);
    view.removeEventListener('resize', resize);
    viewport?.removeEventListener('resize', keyboard);
    observer?.disconnect();
    host.scrollCleanup?.();
    host.scrollCleanup = undefined;
    clearTimeout(host.searchTimer);
    view.cancelAnimationFrame(host.frame);
    host.applyPadding();
  });
  if (host.hasUpdated) host.applyWatchScroll();
}
