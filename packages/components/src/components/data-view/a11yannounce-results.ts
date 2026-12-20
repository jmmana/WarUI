import { registerDataViewFeatures } from './features.js';
import { type AnnounceHost, pendingResults, resultMessage, announce, queries, message, template, install } from './a11yannounce-messages.js';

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
    applyClearTimeout(host, d);
  });
}


const sortInstalled = new WeakSet<object>();


/** Applies clear timeout for installSelection. */
function applyClearTimeout(host: AnnounceHost, d: { keys: unknown[]; added?: unknown[]; removed?: unknown[]; scope?: string; }) {
  clearTimeout(selTimers.get(host));
  selTimers.set(
    host,
    setTimeout(() => {
      if (!host.isConnected) return;
      const selected = (host as unknown as { selectedKeys: unknown[]; })
        .selectedKeys.length;
      const total = (host as unknown as { total: number | null; }).total;
      const n = d.scope === 'dataset' ? (total ?? host.itemCount) : selected;
      if (!n) {
        announce(
          host,
          message(host, 'selectionCleared', 'Selection cleared')
        );
        return;
      }
      const locale = host.a11y?.locale ||
        host.lang ||
        document.documentElement.lang ||
        'en';
      const category = new Intl.PluralRules(locale).select(n);
      announce(
        host,
        template(host, 'selectionCount', category, {
          one: '{n} item selected',
          other: '{n} items selected',
        }).replace('{n}', String(n))
      );
    }, 150)
  );
}

/** aria-sort on the primary sorted header only. */
function syncSortHeaders(host: AnnounceHost): void {
  const sort = (
    host as unknown as { getSort(): { field: string; direction: string }[] }
  ).getSort();
  const primary = sort[0];
  for (const header of host.shadowRoot?.querySelectorAll<HTMLElement>(
    '[role="columnheader"][data-field]',
  ) ?? []) {
    if (primary && header.getAttribute('data-field') === primary.field)
      header.setAttribute(
        'aria-sort',
        primary.direction === 'desc' ? 'descending' : 'ascending',
      );
    else header.removeAttribute('aria-sort');
  }
}


function installSort(host: AnnounceHost): void {
  if (sortInstalled.has(host)) return;
  sortInstalled.add(host);
  host.addEventListener('war-sort-change', (event) => {
    const d = (event as CustomEvent).detail as {
      sort: { field: string; direction: string }[];
      source?: string;
    };
    syncSortHeaders(host);
    if (d.source !== 'user' || host.a11y?.announceSort === false) return;
    if (!d.sort.length) {
      announce(host, message(host, 'sortCleared', 'Sorting cleared'));
      return;
    }
    const options =
      (host as unknown as { sortOptions: { field: string; label?: string }[] })
        .sortOptions ?? [];
    const label = (field: string): string =>
      options.find((o) => o.field === field)?.label ?? field;
    const word = (direction: string): string =>
      direction === 'desc'
        ? message(host, 'descending', 'descending')
        : message(host, 'ascending', 'ascending');
    const shown = d.sort
      .slice(0, 3)
      .map((s) => `${label(s.field)}, ${word(s.direction)}`);
    const rest = d.sort.length - 3;
    const text = `Sorted by ${shown.join(', then ')}${rest > 0 ? ` and ${rest} more` : ''}, ${host.itemCount} items`;
    announce(
      host,
      message(host, 'sortChanged', text).replace('{summary}', text),
    );
  });
}


export function syncAnnouncer(host: AnnounceHost): void {
  installSort(host);
  syncSortHeaders(host);
  install(host);
  installResults(host);
  installSelection(host);
}


registerDataViewFeatures({ announce: announce, syncAnnouncer: syncAnnouncer });
