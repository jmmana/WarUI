import { registerDataViewFeatures } from './features.js';
import type { WarDataViewA11y } from './a11ynames.js';

type Politeness = 'polite' | 'assertive';

interface AnnounceHost extends HTMLElement {
  a11y?: WarDataViewA11y;
  announcement: string;
  itemCount: number;
  readonly shadowRoot: ShadowRoot | null;
}

const installed = new WeakSet<object>();
const timers = new WeakMap<object, ReturnType<typeof setTimeout>>();
const last = new WeakMap<object, string>();

const message = (host: AnnounceHost, key: string, fallback: string): string =>
  host.a11y?.messages?.[key] ?? fallback;

function region(
  host: AnnounceHost,
  politeness: Politeness,
): HTMLElement | null {
  const root = host.shadowRoot;
  if (!root) return null;
  const part = `announcer-${politeness}`;
  let el = root.querySelector<HTMLElement>(`[part="${part}"]`);
  if (!el) {
    el = document.createElement('div');
    el.setAttribute('part', part);
    el.setAttribute('aria-atomic', 'true');
    if (politeness === 'assertive') {
      el.setAttribute('role', 'alert');
      el.setAttribute('aria-live', 'assertive');
    } else {
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
    }
    el.style.setProperty('position', 'absolute');
    el.style.setProperty('width', '1px');
    el.style.setProperty('height', '1px');
    el.style.setProperty('overflow', 'hidden');
    el.style.setProperty('clip-path', 'inset(50%)');
    root.append(el);
  }
  return el;
}

/** Announces through the callback, the built-in region, or nowhere. */
export function announce(
  host: AnnounceHost,
  text: string,
  politeness: Politeness = 'polite',
): void {
  const mode = host.a11y?.announcer ?? 'built-in';
  if (mode === 'off') return;
  if (typeof mode === 'function') {
    mode(text, politeness);
    return;
  }
  const el = region(host, politeness);
  if (!el) return;
  // Repeated identical messages are reset so they are read again.
  const repeat = last.get(el) === text;
  last.set(el, text);
  el.textContent = '';
  el.textContent = repeat ? `${text} ` : text;
}

function install(host: AnnounceHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  region(host, 'polite');
  region(host, 'assertive');
  host.addEventListener('war-load-state-change', (event) => {
    const { previous, current } = (
      event as CustomEvent<{ previous: string; current: string }>
    ).detail;
    clearTimeout(timers.get(host));
    // The built-in loaded message would duplicate this announcer.
    host.announcement = '';
    if (current === 'loading' || current === 'refreshing') {
      timers.set(
        host,
        setTimeout(() => {
          if (host.isConnected)
            announce(host, message(host, 'loading', 'Loading results…'));
        }, host.a11y?.announceLoadingDelay ?? 500),
      );
    } else if (current === 'error') {
      announce(
        host,
        message(host, 'loadError', 'Results could not be loaded'),
        'assertive',
      );
    } else if (
      (previous === 'loading' || previous === 'refreshing') &&
      (current === 'loaded' || current === 'empty')
    ) {
      const n = host.itemCount;
      announce(
        host,
        n
          ? (
              host.a11y?.messages?.resultsLoaded ?? '{n} results loaded'
            ).replace('{n}', String(n))
          : message(host, 'noResults', 'No results'),
      );
    }
  });
}

const pendingResults = new WeakMap<object, ReturnType<typeof setTimeout>>();
const queries = new WeakMap<object, string>();

const template = (
  host: AnnounceHost,
  key: string,
  category: string,
  fallback: Record<string, string>,
): string =>
  host.a11y?.messages?.[`${key}.${category}`] ??
  fallback[category] ??
  fallback.other!;

/** Builds the concise summary for the current counts. */
export function resultMessage(host: AnnounceHost): string {
  const locale =
    host.a11y?.locale || host.lang || document.documentElement.lang || 'en';
  const rules = new Intl.PluralRules(locale);
  const n = host.itemCount;
  const total = (host as unknown as { total: number | null }).total;
  if (!n) {
    const query = queries.get(host);
    const base = host.a11y?.messages?.noResults ?? 'No results';
    return query
      ? (
          host.a11y?.messages?.noResultsFor ?? 'No results for "{query}"'
        ).replace('{query}', query)
      : base;
  }
  const category = rules.select(n);
  const known = typeof total === 'number' && total >= n;
  const text = known
    ? template(host, 'resultCountOf', category, {
        one: '{n} of {total} result',
        other: '{n} of {total} results',
      })
    : template(host, 'resultCount', category, {
        one: '{n} result',
        other: '{n} results',
      });
  return text.replace('{n}', String(n)).replace('{total}', String(total));
}

function scheduleResults(host: AnnounceHost): void {
  if (host.a11y?.announceResults === false) return;
  clearTimeout(pendingResults.get(host));
  pendingResults.set(
    host,
    setTimeout(() => {
      if (!host.isConnected) return;
      const text = resultMessage(host);
      announce(host, text);
      host.dispatchEvent(
        new CustomEvent('war-results-announced', {
          detail: { message: text },
          bubbles: true,
          composed: true,
        }),
      );
    }, host.a11y?.announceDebounce ?? 300),
  );
}

const resultsInstalled = new WeakSet<object>();
function installResults(host: AnnounceHost): void {
  if (resultsInstalled.has(host)) return;
  resultsInstalled.add(host);
  host.addEventListener('war-search-change', (event) => {
    const d = (event as CustomEvent).detail as
      { value?: string; query?: string; text?: string } | undefined;
    queries.set(host, d?.value ?? d?.query ?? d?.text ?? '');
    scheduleResults(host);
  });
  host.addEventListener('war-filter-change', () => scheduleResults(host));
  host.addEventListener('war-page-change', () => scheduleResults(host));
}

const selTimers = new WeakMap<object, ReturnType<typeof setTimeout>>();
const selInstalled = new WeakSet<object>();

function installSelection(host: AnnounceHost): void {
  if (selInstalled.has(host)) return;
  selInstalled.add(host);
  host.addEventListener('war-selection-change', (event) => {
    const mode = host.a11y?.selectionAnnounceVerbosity ?? 'bulk-only';
    if (mode === 'off') return;
    const d = (event as CustomEvent).detail as {
      keys: unknown[];
      added?: unknown[];
      removed?: unknown[];
      scope?: string;
    };
    const changed = (d.added?.length ?? 0) + (d.removed?.length ?? 0);
    const cleared = d.scope !== 'dataset' && d.keys.length === 0;
    if (!changed && d.scope !== 'dataset') return;
    if (
      mode === 'bulk-only' &&
      changed < 2 &&
      !cleared &&
      d.scope !== 'dataset'
    )
      return;
    clearTimeout(selTimers.get(host));
    selTimers.set(
      host,
      setTimeout(() => {
        if (!host.isConnected) return;
        const selected = (host as unknown as { selectedKeys: unknown[] })
          .selectedKeys.length;
        const total = (host as unknown as { total: number | null }).total;
        const n = d.scope === 'dataset' ? (total ?? host.itemCount) : selected;
        if (!n) {
          announce(
            host,
            message(host, 'selectionCleared', 'Selection cleared'),
          );
          return;
        }
        const locale =
          host.a11y?.locale ||
          host.lang ||
          document.documentElement.lang ||
          'en';
        const category = new Intl.PluralRules(locale).select(n);
        announce(
          host,
          template(host, 'selectionCount', category, {
            one: '{n} item selected',
            other: '{n} items selected',
          }).replace('{n}', String(n)),
        );
      }, 150),
    );
  });
}

export function syncAnnouncer(host: AnnounceHost): void {
  install(host);
  installResults(host);
  installSelection(host);
}

registerDataViewFeatures({ announce: announce, syncAnnouncer: syncAnnouncer });
