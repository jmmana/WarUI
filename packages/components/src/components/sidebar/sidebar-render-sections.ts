import { html, nothing, type TemplateResult } from 'lit';
import { flatten } from './sidebar-model.js';
import { safeUrl } from './sidebar-url.js';
import type { Row, Section } from './sidebar-types.js';
import { ROW_HEIGHT } from './sidebar-constants.js';
import type { SidebarHost } from './sidebar-host.js';
import type { WarSidebar } from './war-sidebar.js';

/** Executes renderRow for WarSidebar. */
export function renderRow(host: SidebarHost, row: Row, flat: boolean): TemplateResult {
  const { item } = row;
  if (item.type === 'divider')
    return html`<li role="presentation"><hr /></li>`;
  if (item.type === 'spacer')
    return html`<li class="spacer" role="presentation"></li>`;
  const actions = item.actions ?? host.itemActions ?? [];
  const nested = !flat && item.children && host.isOpen(item);
  const real = item.children?.filter((child) => !child.type) ?? [];
  return html`<li
    aria-posinset=${row.position}
    aria-setsize=${row.size}
    aria-level=${flat ? row.depth : nothing}
    style=${flat ? `padding-inline-start:${row.depth - 1}rem` : nothing}
  >
    <div
      class="row"
      draggable=${host.sortable ? 'true' : nothing}
      @dragstart=${() => {
        host.dragged = item.id;
      }}
      @dragover=${(event: DragEvent) => {
        if (!host.dragged) return;
        event.preventDefault();
        (event.currentTarget as HTMLElement).classList.add('drop');
      }}
      @dragleave=${(event: DragEvent) =>
        (event.currentTarget as HTMLElement).classList.remove('drop')}
      @drop=${(event: DragEvent) => {
        event.preventDefault();
        (event.currentTarget as HTMLElement).classList.remove('drop');
        host.drop(item.id);
      }}
      @contextmenu=${(event: MouseEvent) => {
        if (!actions.length) return;
        event.preventDefault();
        host.put('menuFor', item.id);
      }}
    >
      ${host.renderLink(row)}${host.extras(row)}
    </div>
    ${
      host.ui.menuFor === item.id
        ? html`<div class="menu" role="group">
            ${actions.map(
              (action) =>
                html`<button
                  class="tool"
                  type="button"
                  @click=${() => {
                    host.put('menuFor', '');
                    host.change('action', item.id, { action: action.id });
                    host.focus({ id: item.id });
                  }}
                >
                  ${action.label}
                </button>`,
            )}
          </div>`
        : nothing
    }
    ${
      item.error || host.failed.has(item.id)
        ? html`<div class="state extra" role="alert">
            ${item.error ?? ''}
            <button
              class="tool"
              type="button"
              @click=${() => {
                host.change('retry', item.id);
                if (host.failed.has(item.id)) void host.loadInto(item);
              }}
            >
              ${host.text('sidebarRetry')}
            </button>
          </div>`
        : nothing
    }
    ${
      nested
        ? html`<ul>
            ${(item.children ?? []).map((child) =>
              host.renderRow(
                {
                  item: child,
                  depth: row.depth + 1,
                  section: row.section,
                  position: real.indexOf(child) + 1,
                  size: real.length,
                },
                false,
              ),
            )}
          </ul>`
        : nothing
    }
  </li>`;
}

/** Executes renderSections for WarSidebar. */
export function renderSections(host: SidebarHost, sections: Section[]) {
  if (host.virtual) {
    const height =
      host.renderRoot.querySelector('.list')?.clientHeight || 440;
    const count = Math.ceil(height / ROW_HEIGHT) + 10;
    const rows = host.visibleRows.slice(host.ui.first, host.ui.first + count);
    const after = host.visibleRows.length - host.ui.first - rows.length;
    return html`<ul>
      <li
        role="presentation"
        style=${`height:${host.ui.first * ROW_HEIGHT}px`}
      ></li>
      ${rows.map((row) => host.renderRow(row, true))}
      <li role="presentation" style=${`height:${after * ROW_HEIGHT}px`}></li>
    </ul>`;
  }
  return sections.map((section, index) => {
    const closed = host.saved.closedGroups?.includes(section.key) ?? false;
    const id = `g-${index}`;
    const real = section.items.filter((item) => !item.type);
    return html`${
        section.title
          ? html`<div class="heading" part="heading" id=${id}>
              ${
                host.collapsibleGroups
                  ? html`<button
                      class="tool"
                      type="button"
                      aria-expanded=${String(!closed)}
                      @click=${() => {
                        const list = host.saved.closedGroups ?? [];
                        host.save({
                          closedGroups: closed
                            ? list.filter((key) => key !== section.key)
                            : [...list, section.key],
                        });
                        host.change('expand', section.key, {
                          expanded: closed,
                        });
                      }}
                    >
                      ${section.title}
                    </button>`
                  : section.title
              }
              ${
                section.key === 'recent'
                  ? host.button(host.text('sidebarClearRecent'), '✕', () =>
                      host.edit({ recent: [] }, '', 'clear-recent'),
                    )
                  : nothing
              }
            </div>`
          : nothing
      }
      <ul
        part="section"
        aria-labelledby=${section.title ? id : nothing}
        ?hidden=${closed}
      >
        ${section.items.map((item) =>
          host.renderRow(
            {
              item,
              depth: 1,
              section: section.key,
              position: real.indexOf(item) + 1,
              size: real.length,
            },
            false,
          ),
        )}
      </ul>`;
  });
}

/** Executes renderTools for WarSidebar. */
export function renderTools(host: SidebarHost) {
  return host.renderFeature('tools');
}

/** Executes renderBar for WarSidebar. */
export function renderBar(host: SidebarHost) {
  return host.renderFeature('bar');
}

/** Executes renderNotifications for WarSidebar. */
export function renderNotifications(host: SidebarHost) {
  if (!host.ui.showNotifications) return nothing;
  const notes = host.notifications ?? [];
  return html`<div class="panel extra">
    <ul>
      ${notes.map((note) => {
        const read = note.read || host.saved.read?.includes(note.id);
        const text = read ? note.text : html`<strong>${note.text}</strong>`;
        return html`<li>
          ${
            safeUrl(note.href)
              ? html`<a href=${note.href ?? ''}>${text}</a>`
              : text
          }
        </li>`;
      })}
    </ul>
    <button
      class="tool"
      type="button"
      @click=${() => {
        host.save({ read: notes.map((note) => note.id) });
        host.change('action', '', { action: 'notifications-read' });
      }}
    >
      ${host.text('sidebarMarkRead')}
    </button>
  </div>`;
}

/** Executes renderHint for WarSidebar. */
export function renderHint(host: SidebarHost) {
  const step = host.tour?.[host.ui.tourStep];
  if (!step || host.saved.tourSeen) return nothing;
  const done = () => host.save({ tourSeen: true });
  const target = flatten(host.tree).find((item) => item.id === step.item);
  return html`<div class="panel extra hint" role="note">
    <strong>${target ? host.name(target) : ''}</strong>
    <p>${step.text}</p>
    <button
      class="tool"
      type="button"
      @click=${() => {
        if (host.ui.tourStep + 1 >= (host.tour?.length ?? 0)) done();
        else host.put('tourStep', host.ui.tourStep + 1);
      }}
    >
      ${host.text('sidebarNext')}
    </button>
    <button class="tool" type="button" @click=${done}>
      ${host.text('sidebarSkip')}
    </button>
  </div>`;
}

/** Executes renderBody for WarSidebar. */
export function renderBody(host: SidebarHost, sections: Section[]) {
  if (host.loading)
    return html`<div class="state" role="status">
      <slot name="loading">${host.text('sidebarLoading')}</slot>
    </div>`;
  if (host.error)
    return html`<div class="state" role="alert">
      <slot name="error">${host.error}</slot>
      <button
        class="tool"
        type="button"
        @click=${() => host.change('retry', '')}
      >
        ${host.text('sidebarRetry')}
      </button>
    </div>`;
  if (!sections.length)
    return html`<div class="state" role="status">
      ${
        host.query || host.tag
          ? host.text('sidebarNoResults')
          : html`<slot name="empty">${host.text('sidebarEmpty')}</slot>`
      }
    </div>`;
  return host.renderSections(sections);
}
