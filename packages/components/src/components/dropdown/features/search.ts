/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment */
/** The search box and the "create" row (`searchable`, `allowCreate`). */
import { css, html, nothing } from 'lit';
import * as remote from './remote.js';

type Host = Record<string, any>;

export const styles = css`
  [part='search'] {
    inline-size: 100%;
    box-sizing: border-box;
    font: inherit;
    color: inherit;
    background: transparent;
    padding: var(--war-space-xs);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
  }
`;

/** Filters the list; with `loadItems` also queues a fetch. */
export async function search(host: Host, query: string): Promise<void> {
  host.query = query;
  const loaded = host.feature('remote') as typeof remote | undefined;
  if (loaded) loaded.schedule(host, query);
  await host.updateComplete;
  const count = host.visibleItems().length;
  host.active = host.visibleItems()[0]?.id ?? '';
  host.fire('search', { query, count });
}

/** Adds the typed text as a new item and chooses it. */
export function create(host: Host): void {
  const label = host.query.trim();
  host.fire('create', { label });
  const item = { id: label, label };
  host.items = [...host.source, item];
  host.loaded_ = undefined;
  host.query = '';
  void host.activateItem(item);
}

export function input(host: Host): unknown {
  return host.searchable
    ? html`<input
        part="search"
        type="search"
        role="combobox"
        aria-expanded="true"
        aria-label=${host.label_()}
        placeholder=${host.searchPlaceholder || nothing}
        .value=${host.query}
        @input=${(e: Event) =>
          void search(host, (e.target as HTMLInputElement).value)}
        @change=${(e: Event) => e.stopPropagation()}
      />`
    : nothing;
}

export function createRow(host: Host, items: any[]): unknown {
  const create_ =
    host.allowCreate &&
    host.query.trim() &&
    !items.some((i) => i.label.toLowerCase() === host.query.toLowerCase());
  return create_
    ? html`<button
        type="button"
        part="item create"
        @click=${() => create(host)}
      >
        ${host.createLabel || '+'} “${host.query.trim()}”
      </button>`
    : nothing;
}
