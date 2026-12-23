/** Draws the groups of `groupDataSource`: server headers, and each open group's pages. */
import { html, nothing, type TemplateResult } from 'lit';
import { registerDataViewFeatures } from './features.js';
import type { WarDataView } from './war-data-view.js';
import { idOf, storeOf, type LazyHost, type WarDataViewLazyGroupState } from './grouplazysource-headers.js';
import {
  collapseLazyGroup,
  expandLazyGroup,
  loadMoreGroup,
  loadMoreLabel,
  refreshGroups,
} from './grouplazysource-pages.js';

/** The part of the list the group loader reads. */
const lazy = (host: WarDataView): LazyHost => host as unknown as LazyHost;

const observers = new WeakMap<object, IntersectionObserver>();

/** In `infinite` mode a 'Load more' button that scrolls into view presses itself. */
function watchMore(host: WarDataView): void {
  if (host.groupLoadMode !== 'infinite' || !globalThis.IntersectionObserver) return;
  void host.updateComplete.then(() => {
    let observer = observers.get(host);
    if (!observer)
      observers.set(
        host,
        (observer = new IntersectionObserver((entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) (entry.target as HTMLElement).click();
        })),
      );
    observer.disconnect();
    for (const button of host.shadowRoot?.querySelectorAll('[part="group-more"]') ?? [])
      observer.observe(button);
  });
}

const line = (part: string, content: unknown): TemplateResult =>
  html`<div role="row" part=${part}><div role="gridcell">${content}</div></div>`;

const retry = (run: () => void): TemplateResult =>
  line('group-error', html`<span role="alert">Could not load.</span>
    <button type="button" @click=${run}>Retry</button>`);

function header(host: WarDataView, node: WarDataViewLazyGroupState, level: number, open: boolean): TemplateResult {
  const summary = Object.entries(node.aggregates)
    .map(([name, value]) => `${name}: ${value.toLocaleString(host.locale || undefined)}`)
    .join(', ');
  return html`<div role="row" part="group-header" data-key=${idOf(node.keyPath)} aria-level=${level + 1}>
    <div role="gridcell" style="padding-inline-start: ${level * host.groupIndent}px">
      <button
        type="button"
        aria-expanded=${String(open)}
        @click=${() => (open ? collapseLazyGroup : expandLazyGroup)(lazy(host), node.keyPath)}
      >
        ${node.label} (${node.count.toLocaleString(host.locale || undefined)})${summary ? ` — ${summary}` : ''}
      </button>
    </div>
  </div>`;
}

function body(host: WarDataView, node: WarDataViewLazyGroupState, level: number): unknown {
  // A group kept open across a refetch asks for its contents again.
  if (node.status === 'idle' && !node.items.length && !node.children.length)
    queueMicrotask(() => expandLazyGroup(lazy(host), node.keyPath));
  if (node.hasChildren)
    return [
      node.children.map((child) => group(host, child, level + 1)),
      node.status === 'error' ? retry(() => expandLazyGroup(lazy(host), node.keyPath)) : nothing,
    ];
  const field = host.keyField || 'id';
  return html`${node.items.map((item, at) =>
    host.rowTemplate(
      (item[field] as string | number | undefined) ?? `${idOf(node.keyPath)}:${at}`,
      item,
      at,
    ),
  )}
  ${node.status === 'loading' ? line('group-skeleton', 'Loading') : nothing}
  ${node.status === 'error' ? retry(() => loadMoreGroup(lazy(host), node.keyPath)) : nothing}
  ${node.status === 'done' && !node.exhausted
    ? line('group-more-row', html`<button type="button" part="group-more" @click=${() => loadMoreGroup(lazy(host), node.keyPath)}>
        ${loadMoreLabel(lazy(host), node.keyPath)}
      </button>`)
    : nothing}`;
}

function group(host: WarDataView, node: WarDataViewLazyGroupState, level: number): TemplateResult {
  const open = storeOf(host).open.has(idOf(node.keyPath));
  return html`<div role="rowgroup" part="group" aria-busy=${String(node.status === 'loading')}>
    ${header(host, node, level, open)}${open ? body(host, node, level) : nothing}
  </div>`;
}

export function renderLazyGroups(host: WarDataView): TemplateResult | typeof nothing {
  if (!host.groupDataSource) return nothing;
  const store = storeOf(host);
  watchMore(host);
  return html`<div role="presentation" part="lazy-groups">
    ${store.roots.map((node) => group(host, node, 0))}
    ${store.rootsStatus === 'loading' ? line('group-skeleton', 'Loading') : nothing}
    ${store.rootsStatus === 'error' ? retry(() => refreshGroups(lazy(host))) : nothing}
  </div>`;
}

registerDataViewFeatures({ renderLazyGroups });
