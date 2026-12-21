import type { PropertyValues } from 'lit';
import { THEMES, DENSITIES } from './divider-constants.js';
import type { DividerHost } from './divider-host.js';
import type { WarDivider } from './war-divider.js';

/** Executes neighbourEmpty for WarDivider. */
export function neighbourEmpty(host: DividerHost, node: Element | null): boolean {
  return (
    !node ||
    ((node.textContent ?? '').trim() === '' && node.children.length === 0)
  );
}

/** Handles evaluateEmpty callback for WarDivider. */
export function evaluateEmpty(host: DividerHost): void {
  const hide =
    host.hideWhenEmpty &&
    (host.neighbourEmpty(host.previousElementSibling) ||
      host.neighbourEmpty(host.nextElementSibling));
  host.toggleAttribute('data-empty-neighbour', hide);
}

/** Executes syncEmptyRule for WarDivider. */
export function syncEmptyRule(host: DividerHost): void {
  host.siblingObserver?.disconnect();
  host.siblingObserver = undefined;
  const parent = host.parentElement;
  if (
    host.hideWhenEmpty &&
    parent &&
    typeof MutationObserver !== 'undefined'
  ) {
    host.siblingObserver = new MutationObserver(host.evaluateEmpty);
    host.siblingObserver.observe(parent, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }
  host.evaluateEmpty();
}

/** Executes willUpdate for WarDivider. */
export function willUpdate(host: DividerHost, changed: PropertyValues<WarDivider>): void {
  if (host.fixedLocale) {
    try {
      const pinned = Intl.getCanonicalLocales(host.fixedLocale)[0];
      if (pinned && host.locale !== pinned) host.locale = pinned;
    } catch {
      /* An invalid fixed locale is ignored. */
    }
  }
  if (changed.has('locale')) {
    const candidate = host.locale?.trim();
    if (candidate) {
      try {
        host.setAttribute(
          'lang',
          Intl.getCanonicalLocales(candidate)[0] ?? candidate,
        );
        host.langOwned = true;
      } catch {
        if (host.langOwned) host.removeAttribute('lang');
        host.langOwned = false;
      }
    } else if (host.langOwned) {
      host.removeAttribute('lang');
      host.langOwned = false;
    }
    host.i18n.refresh();
  }
  host.hadFocus = (host.shadowRoot?.activeElement ?? null) !== null;
  host.syncQueries();
  host.applyOrientation(changed);
  host.applyRole();
  host.toggleAttribute('data-hidden', host.hiddenByBreakpoint);
}

/** Emits localechange and announces the language when the locale or direction changed. */
function handleLocaleChange(host: DividerHost): void {
  const localeKey = `${host.effectiveLocale}|${host.resolvedDirection}`;
  if (host.lastLocale && host.lastLocale !== localeKey) {
    host.emit('localechange', {
      locale: host.effectiveLocale,
      direction: host.resolvedDirection,
    });
    let language = host.effectiveLocale;
    try {
      language =
        new Intl.DisplayNames(host.effectiveLocale, { type: 'language' }).of(
          host.effectiveLocale,
        ) ?? language;
    } catch {
      /* Keep the language tag. */
    }
    host.announce(host.formatMessage('dividerLocaleChanged', { language }));
  }
  host.lastLocale = localeKey;
}

/** Announces count, loading and (in verbose mode) state changes since the last update. */
function handleAnnouncements(host: DividerHost, changed: PropertyValues<WarDivider>): void {
  const now = host.snapshot();
  if (!host.initialised) {
    host.initialised = true;
    host.announceBase = now;
    host.describeBase = now;
    host.lastLoading = host.loading;
    return;
  }
  if (changed.has('count') && host.count !== undefined)
    host.announce(host.labelText);
  if (host.loading !== host.lastLoading) {
    host.lastLoading = host.loading;
    host.announce(
      host.formatMessage(host.loading ? 'loading' : 'dividerLoadingFinished'),
    );
  }
  if (host.resolvedAnnounceLevel === 'verbose') {
    const changes = host.diff(host.announceBase, now, ['state', 'count']);
    if (changes.length > 0) host.announce(host.summarise(changes));
  }
  host.announceBase = now;
}

/** Restarts the draw-in observer: marks the divider drawn when it scrolls into view. */
function syncDrawInObserver(host: DividerHost): void {
  host.stopObserving();
  host.toggleAttribute('data-drawn', false);
  if (!host.drawIn) return;
  const Observer = host.ownerDocument.defaultView?.IntersectionObserver;
  if (!Observer) {
    host.toggleAttribute('data-drawn', true);
    return;
  }
  host.observer = new Observer((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      host.toggleAttribute('data-drawn', true);
      host.stopObserving();
    }
  });
  host.observer.observe(host);
}

/** Executes updated for WarDivider. */
export function updated(host: DividerHost, changed: PropertyValues<WarDivider>): void {
  host.toggleAttribute('data-labelled', host.labelled);
  host.toggleAttribute('data-static', host.animateUpdates === false);
  host.toggleAttribute('data-error', host.failure !== undefined);
  if (host.pendingFailure) {
    const { error } = host.pendingFailure;
    host.pendingFailure = undefined;
    if (host.failure === undefined) host.fail(error);
  }
  if (
    host.itemsProvider &&
    !host.providedLoaded &&
    host.failure === undefined &&
    !host.providing
  )
    void host.loadProvided();
  handleLocaleChange(host);
  host.syncScope('data-war-theme', host.theme, THEMES);
  host.syncScope('data-war-density', host.density, DENSITIES);
  host.syncState();
  host.syncRedundant();
  host.syncSemantics();
  host.syncEmptyRule();
  if (host.hadFocus && (host.shadowRoot?.activeElement ?? null) === null)
    host.restoreFocus();
  host.hadFocus = false;
  handleAnnouncements(host, changed);
  if (changed.has('drawIn')) syncDrawInObserver(host);
}
