import { html, nothing, type TemplateResult } from 'lit';
import { abbreviate, type WarSidebarItem } from './sidebar-model.js';
import { safeUrl } from './sidebar-url.js';
import type { Row } from './sidebar-types.js';
import type { SidebarHost } from './sidebar-host.js';

/** Executes button for WarSidebar. */
export function button(host: SidebarHost, label: string, glyph: unknown, action: () => void, pressed?: boolean,): TemplateResult {
  return html`<button
    class="tool"
    type="button"
    aria-label=${label}
    title=${label}
    aria-pressed=${pressed === undefined ? nothing : String(pressed)}
    @click=${action}
  >
    <span aria-hidden="true">${glyph}</span>
  </button>`;
}

/** Executes content for WarSidebar. */
export function content(host: SidebarHost, item: WarSidebarItem, current: boolean): unknown {
  const rail = host.rail;
  const label = host.name(item);
  if (host.itemTemplate) {
    try {
      return html`<span class="text sr">${label}</span>${host.itemTemplate(
          item,
          { active: current, collapsed: rail },
        )}`;
    } catch (error) {
      host.warnings.push(`Template failed for ${item.id}`);
      queueMicrotask(() => host.fail('item-template', error));
    }
  }
  return html`${renderIcon(host, item, label)}${renderBody(host, item, label)}${renderTrailing(host, item, label)}${renderTooltip(host, item, label)}`;
}

/** Renders the icon slot with the item image, icon or rail initial. */
function renderIcon(host: SidebarHost, item: WarSidebarItem, label: string): unknown {
  const image = safeUrl(item.image);
  return html`<span
      class="icon"
      part="icon"
      aria-hidden="true"
      data-color=${item.color ?? nothing}
      ><slot name=${`icon-${item.id}`}
        >${
          image
            ? html`<img
                src=${image}
                alt=""
                loading="lazy"
                ?data-avatar=${item.avatar}
              />`
            : (item.icon ?? (host.rail ? label.slice(0, 1) : nothing))
        }</slot
      ></span
    >`;
}

/** Renders the label and description of an item. */
function renderBody(host: SidebarHost, item: WarSidebarItem, label: string): unknown {
  const details = [item.description, host.details(item)]
    .filter(Boolean)
    .join(' · ');
  return html`<span class="body"
      ><bdi class="text" part="label"
        >${abbreviate(label, host.maxLabel, host.localize.locale)}</bdi
      >${
        details ? html`<bdi class="description">${details}</bdi>` : nothing
      }</span
    >`;
}

/** Renders the badge, dot, lock, spinner and progress indicators of an item. */
function renderTrailing(host: SidebarHost, item: WarSidebarItem, label: string): unknown {
  const badge = host.badge(item);
  const locked =
    item.requires && host.permissions?.includes(item.requires) === false;
  return html`<span class="trailing" part="badge"
      >${badge ? html`<span class="badge">${badge}</span>` : nothing}${
        item.dot
          ? html`<span
              class="dot"
              data-tone=${item.dot}
              role="img"
              aria-label=${item.dot}
            ></span>`
          : nothing
      }${
        locked
          ? html`<span role="img" aria-label=${host.text('sidebarLocked')}
              >🔒</span
            >`
          : nothing
      }${
        item.loading || host.pending.has(item.id)
          ? html`<span
              class="spin"
              role="img"
              aria-label=${host.text('sidebarLoading')}
            ></span>`
          : nothing
      }${
        item.progress === undefined
          ? nothing
          : html`<progress
              max="100"
              value=${item.progress}
              aria-label=${label}
            ></progress>`
      }</span
    >`;
}

/** Renders the tooltip, hidden when the label fits. */
function renderTooltip(host: SidebarHost, item: WarSidebarItem, label: string): unknown {
  return host.rail || item.tooltip || (host.maxLabel && label.length > host.maxLabel)
    ? html`<span class="tooltip" aria-hidden="true"
        >${item.tooltip ?? label}</span
      >`
    : html`<span class="tooltip" aria-hidden="true" hidden></span>`;
}

/** Executes renderLink for WarSidebar. */
export function renderLink(host: SidebarHost, row: Row) {
  const { item } = row;
  const current = host.isCurrent(item) && row.section !== 'recent';
  const parent = Boolean(item.children || item.lazy);
  const href = item.disabled ? undefined : safeUrl(item.href);
  const name = host.rail ? host.name(item) : nothing;
  const expands = parent && !href ? String(host.isOpen(item)) : nothing;
  const described = item.tooltip ?? nothing;
  const click = (event: MouseEvent) => host.activate(event, item);
  const content = host.content(item, current);
  const badged = Boolean(item.badge || item.dot);
  return href
    ? html`<a
        class="item"
        part="item"
        href=${href}
        data-id=${item.id}
        data-testid=${`sidebar-item-${item.id}`}
        ?data-tip=${Boolean(item.tooltip)}
        ?data-badged=${badged}
        aria-label=${name}
        aria-description=${described}
        aria-current=${current ? 'page' : nothing}
        @click=${click}
        >${content}</a
      >`
    : html`<button
        class="item"
        part="item"
        type="button"
        data-id=${item.id}
        data-testid=${`sidebar-item-${item.id}`}
        ?data-tip=${Boolean(item.tooltip)}
        ?data-badged=${badged}
        aria-label=${name}
        aria-description=${described}
        aria-current=${current ? 'page' : nothing}
        aria-expanded=${expands}
        aria-disabled=${item.disabled ? 'true' : nothing}
        @click=${click}
      >
        ${content}
      </button>`;
}

/** Renders the expander button of a parent item. */
function renderExpander(host: SidebarHost, item: WarSidebarItem, label: string): unknown {
  const parent = Boolean(item.children || item.lazy);
  return parent && (item.href || !host.rail)
        ? html`<button
            class="tool extra expander"
            type="button"
            aria-label=${host.text('sidebarToggleSection', { label })}
            aria-expanded=${String(host.isOpen(item))}
            @click=${() => host.openParent(item)}
          >
            <span aria-hidden="true">${host.isOpen(item) ? '▾' : '▸'}</span>
          </button>`
        : nothing;
}

/** Renders the favorite toggle when favorites are enabled. */
function renderFavorite(host: SidebarHost, item: WarSidebarItem, label: string): unknown {
  const favorite = host.saved.favorites?.includes(item.id) ?? false;
  return host.favorites
          ? host.button(
              host.text('sidebarFavorite', { label }),
              favorite ? '★' : '☆',
              () => {
                const list = host.saved.favorites ?? [];
                host.edit(
                  {
                    favorites: favorite
                      ? list.filter((id) => id !== item.id)
                      : [...list, item.id],
                  },
                  item.id,
                  'favorite',
                );
              },
              favorite,
            )
          : nothing;
}

/** Renders the move, hide and rename controls while editing. */
function renderEditControls(host: SidebarHost, item: WarSidebarItem, label: string): unknown {
  return host.editing
          ? html`${host.button(
                host.text('sidebarMoveUp', { label }),
                '↑',
                () => host.move(item.id, -1),
              )}${host.button(
                host.text('sidebarMoveDown', { label }),
                '↓',
                () => host.move(item.id, 1),
              )}${host.button(host.text('sidebarHide', { label }), '✕', () =>
                host.edit(
                  { hidden: [...(host.saved.hidden ?? []), item.id] },
                  item.id,
                  'hide',
                ),
              )}<input
                aria-label=${host.text('sidebarRename', { label })}
                .value=${label}
                @change=${(event: Event) => {
                  const value = (
                    event.target as HTMLInputElement
                  ).value.trim();
                  if (value)
                    host.edit(
                      {
                        renamed: {
                          ...host.saved.renamed,
                          [item.id]: value,
                        },
                      },
                      item.id,
                      'rename',
                    );
                }}
              />`
          : nothing;
}

/** Executes extras for WarSidebar. */
export function extras(host: SidebarHost, row: Row) {
  const { item } = row;
  const label = host.name(item);
  const actions = item.actions ?? host.itemActions;
  return html`${renderExpander(host, item, label)}<span class="extra">
      ${renderFavorite(host, item, label)}
      ${
        actions?.length
          ? host.button(host.text('sidebarActions', { label }), '⋯', () => {
              host.put('menuFor', host.ui.menuFor === item.id ? '' : item.id);
            })
          : nothing
      }
      ${renderEditControls(host, item, label)}
    </span>`;
}
