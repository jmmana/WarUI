/** Server side groups and facet options. */
import type { DataViewHost } from './data-view-host.js';
import type {
  WarDataViewGroupState,
  WarDataViewTemplateResult,
  WarDataViewGroup,
} from './types.js';
import { normalizeError } from './errors.js';
import { html, nothing } from 'lit';

/** Loads the rows of one remote group. */
export async function loadGroup(
  host: DataViewHost,
  key: string,
): Promise<void> {
  const provider = host.dataProvider;
  const existing = host.groupStates.get(key);
  if (
    !provider ||
    existing?.state === 'loading' ||
    existing?.state === 'loaded'
  )
    return;
  const entry: WarDataViewGroupState = { state: 'loading', items: [] };
  host.groupStates.set(key, entry);
  host.requestUpdate();
  try {
    const response = await provider.load(
      {
        signal: new AbortController().signal,
        query: {
          version: 1,
          ...host.query,
          ...host.remoteQuery(),
          groupKey: key,
        },
      },
      { reason: 'group' },
    );
    entry.items = Array.isArray(response) ? response : response.items;
    entry.state = 'loaded';
  } catch (cause) {
    entry.state = 'error';
    entry.error = normalizeError(cause);
  }
  host.requestUpdate();
}

/** Renders remote groups and their loaded rows. */
export function renderGroupRows(host: DataViewHost): WarDataViewTemplateResult {
  return html`${host.rows.map((item) => {
    const group = item as unknown as WarDataViewGroup;
    const key = String(group.groupKey);
    const open = host.expandedGroupKeys.includes(key);
    const entry = host.groupStates.get(key);
    return html`<div role="row" aria-expanded=${String(open)}>
        <div role="gridcell">
          <button type="button" @click=${() => host.toggleGroup(key)}>
            ${key} (${group.count ?? 0})
          </button>
          ${
            group.aggregates
              ? html`<span part="aggregates" data-part="aggregates"
                  >${Object.entries(group.aggregates)
                    .map(([name, value]) => `${name}: ${value}`)
                    .join(', ')}</span
                >`
              : nothing
          }
        </div>
      </div>
      ${
        open && entry?.state === 'loading'
          ? html`<div role="status">
              ${host.safeTemplate(host.loadingTemplate)}
            </div>`
          : nothing
      }
      ${
        open && entry?.state === 'error'
          ? html`<div role="alert">${entry.error?.message}</div>`
          : nothing
      }
      ${
        open && entry?.state === 'loaded'
          ? entry.items.map(
              (child, index) =>
                html`<div role="row">
                  <div role="gridcell">
                    ${host.itemTemplate(child, index, host.templateContext(child, index))}
                  </div>
                </div>`,
            )
          : nothing
      }`;
  })}`;
}

/** Fetches matching facet options from the server. */
export async function loadFacetOptions(
  host: DataViewHost,
  id: string,
  query: string,
): Promise<void> {
  if (host.mode !== 'server' || !host.dataSource) return;
  try {
    const response = await host.dataSource.query(
      { facetOptions: { facet: id, query } },
      { signal: new AbortController().signal },
    );
    const options = response.facets?.[id]?.options;
    if (options)
      host.serverFacets = {
        ...host.serverFacets,
        [id]: { ...host.serverFacets[id], options },
      };
  } catch (error) {
    host.onQueryError?.(error);
  }
}
