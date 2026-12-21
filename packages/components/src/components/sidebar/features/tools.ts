/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';
import { flatten } from '../sidebar-model.js';

type Host = Record<string, any>;
/** Renders the workspace picker with its create-workspace option. */
function renderWorkspaces(host: Host) {
  return host.workspaces
    ? html`<select
        aria-label=${host.text('sidebarWorkspace')}
        @change=${(event: Event) => {
          const select = event.target as HTMLSelectElement;
          if (select.value === '+') {
            select.value = host.workspace;
            host.change('action', '', { action: 'create-workspace' });
            return;
          }
          host.workspace = select.value;
          host.change('action', select.value, { action: 'workspace' });
        }}
      >
        ${host.workspaces.map(
          (space: any) =>
            html`<option
              value=${space.id}
              ?selected=${space.id === host.workspace}
            >
              ${space.icon ?? ''} ${space.label}
            </option>`,
        )}
        <option value="+">${host.text('sidebarCreateWorkspace')}</option>
      </select>`
    : nothing;
}

/** Renders the tag filter buttons with their item counts. */
function renderTags(host: Host, tags: string[]) {
  return tags.length
    ? html`<div role="group" aria-label=${host.text('sidebarTags')}>
        ${tags.map(
          (tag) =>
            html`<button
              class="tool"
              type="button"
              aria-pressed=${String(host.tag === tag)}
              @click=${() => {
                host.tag = host.tag === tag ? '' : tag;
              }}
            >
              ${tag}
              (${host.number(
                flatten(host.tree).filter((item: any) =>
                  item.tags?.includes(tag),
                ).length,
              )})
            </button>`,
        )}
      </div>`
    : nothing;
}

/** Renders the workspace picker, search box and tag filters. */
export function render(host: Host) {
  const tags = host.tagFilter
    ? [...new Set(flatten(host.tree).flatMap((item: any) => item.tags ?? []))]
    : [];
  return html`<div class="tools">
    ${renderWorkspaces(host)}
    ${
      host.searchable
        ? html`<input
            type="search"
            part="search"
            aria-label=${host.text('sidebarSearch')}
            placeholder=${host.text('sidebarSearch')}
            .value=${host.query}
            @input=${(event: Event) => {
              host.query = (event.target as HTMLInputElement).value;
              host.put('first', 0);
            }}
          />`
        : nothing
    }
    ${renderTags(host, tags)}
  </div>`;
}
