import { html, nothing } from 'lit';
import type { WarMenuBarItem } from '../menu-bar/war-menu-bar.js';
import type { WarAppBarEntry } from './app-bar-types.js';
import type { AppBarHost } from './app-bar-host.js';

/** Executes renderNav for WarAppBar. */
export function renderNav(host: AppBarHost): unknown {
  const items = host.getClean(host.items);
  if (!items.length) return nothing;
  const current = host.active || host.currentHref;
  if (host.overflowBehavior === 'scroll')
    return html`<nav part="nav" aria-label=${host.getText('appBarNavigation')}>
      <div part="nav-scroll">
        ${items.map(
          (item) =>
            html`<a
              class="button"
              href=${item.href ?? '#'}
              aria-current=${item.href === current ? 'page' : nothing}
              @click=${(e: Event) => host.applyNavigate(item, e)}
              >${item.label}</a
            >`,
        )}
      </div>
    </nav>`;
  return html`<nav
    part="nav"
    data-nav=${host.navVariant}
    aria-label=${host.getText('appBarNavigation')}
  >
    <war-menu-bar
      .items=${items}
      .currentHref=${current}
      .openOn=${host.openTrigger}
      .density=${host.density}
      .lang=${host.localize.locale}
      .dir=${host.direction}
      .numberingSystem=${host.numberingSystem}
      .registerShortcuts=${false}
      @war-navigate=${(e: CustomEvent<{ href: string }>) => {
        const item = items.find((i) => i.href === e.detail.href);
        host.applyNavigate({ id: item?.id ?? '', href: e.detail.href }, e);
      }}
      @war-command=${(e: CustomEvent<{ id: string }>) => {
        const top = items.find((i) => i.id === e.detail.id);
        if (!top?.href) host.applyNavigate({ id: e.detail.id });
      }}
    ></war-menu-bar>
  </nav>`;
}

/** Executes drawerList for WarAppBar. */
export function computeDrawerList(host: AppBarHost, items: readonly WarMenuBarItem[]): unknown {
  return html`<ul>
    ${items.map(
      (item) =>
        html`<li>
          ${
            item.href
              ? html`<a
                  class="button"
                  href=${item.href}
                  aria-current=${
                    item.href === host.currentHref ? 'page' : nothing
                  }
                  @click=${(e: Event) => host.applyNavigate(item, e)}
                  >${item.label}</a
                >`
              : html`<button
                  type="button"
                  @click=${() => host.applyNavigate(item)}
                >
                  ${item.label}
                </button>`
          }
          ${item.children ? host.getDrawerList(item.children) : nothing}
        </li>`,
    )}
  </ul>`;
}

/** Executes dropdown for WarAppBar. */
export function computeDropdown(host: AppBarHost, label: string, trigger: unknown, entries: readonly WarAppBarEntry[], choose: (id: string) => void, options: { searchable?: boolean; value?: string; header?: string } = {},): unknown {
  return html`<war-dropdown
    .items=${entries.map((entry) => ({ ...entry }))}
    .lang=${host.localize.locale}
    .dir=${host.direction}
    .label=${label}
    .heading=${options.header ?? ''}
    .searchable=${!!options.searchable}
    .selectable=${options.value !== undefined}
    .value=${options.value ?? ''}
    placement="bottom-end"
    @war-open-change=${(e: Event) => e.stopPropagation()}
    @war-change=${(e: Event) => e.stopPropagation()}
    @war-select=${(e: CustomEvent<{ id: string }>) => {
      e.stopPropagation();
      choose(e.detail.id);
    }}
  >
    <button slot="trigger" type="button" aria-label=${label}>
      ${trigger}
    </button>
  </war-dropdown>`;
}

/** Executes heading for WarAppBar. */
export function computeHeading(host: AppBarHost): unknown {
  const level = Math.min(6, Math.max(1, host.headingLevel));
  return html`<h1
    part="title"
    role="heading"
    aria-level=${level}
    title=${host.pageTitle}
  >
    <bdi>${host.pageTitle}</bdi>
  </h1>`;
}

/** Renders the mobile menu toggle and back navigation buttons in the start zone. */
function renderStartControls(host: AppBarHost, showMenu: boolean): unknown {
  return html`${
      showMenu
        ? html`<button
            type="button"
            part="menu-button"
            aria-label=${host.getText('appBarMenu')}
            aria-expanded=${String(host.isDrawer)}
            @click=${() => (host.isDrawer = !host.isDrawer)}
          >
            <slot name="menu-icon">☰</slot>
          </button>`
        : nothing
    }
    ${
      host.showBackButton
        ? html`<button
            type="button"
            part="back"
            aria-label=${host.backLabel || host.getText('appBarBack')}
            @click=${() => {
              if (!host.emitValue('back', { href: host.backHref }, true)) return;
              const view = host.ownerDocument.defaultView!;
              if (host.backHref) view.location.assign(host.backHref);
              else view.history.back();
            }}
          >
            <slot name="back-icon"
              >${host.direction === 'rtl' ? '→' : '←'}</slot
            >
          </button>`
        : nothing
    }
    <slot name="start"></slot>
`;
}

/** Renders the brand slot and workspace switcher dropdown in the start zone. */
function renderStartBrandAndWorkspace(host: AppBarHost, brand: unknown, workspaces: readonly WarAppBarEntry[]): unknown {
  return html`
    <slot name="brand">
      ${
        host.brandTitle || host.brandLogoSrc
          ? host.brandHref
            ? html`<a part="brand" href=${host.brandHref}>${brand}</a>`
            : html`<span part="brand">${brand}</span>`
          : nothing
      }
    </slot>
    ${
      workspaces.length
        ? host.getDropdown(
            host.getText('appBarWorkspace'),
            html`<bdi
                >${
                  workspaces.find((w) => w.id === host.activeWorkspace)
                    ?.label ?? host.getText('appBarWorkspace')
                }</bdi
              >
              ▾`,
            workspaces,
            (id) => {
              host.activeWorkspace = id;
              host.emitValue('workspace-change', { id });
            },
            { searchable: true, value: host.activeWorkspace },
          )
        : nothing
    }
`;
}

/** Renders the page title, subtitle, and save status indicator in the start zone. */
function renderStartTitlesAndStatus(host: AppBarHost, subtitle: string, status: Record<'saved' | 'saving' | 'unsaved' | 'offline', string>): unknown {
  return html`
    ${
      host.pageTitle
        ? html`<div part="titles">
            ${host.getHeading()}
            ${
              subtitle
                ? html`<p part="subtitle"><bdi>${subtitle}</bdi></p>`
                : nothing
            }
          </div>`
        : nothing
    }
    ${
      host.saveStatus
        ? html`<span
            part="status"
            role="status"
            data-status=${host.saveStatus}
            >${host.getText(status[host.saveStatus])}</span
          >`
        : nothing
    }`;
}

/** Executes renderStart for WarAppBar. */
export function renderStart(host: AppBarHost): unknown {
  const brand = html`${
    host.brandLogoSrc
      ? html`<img
          src=${host.brandLogoSrc}
          alt=${host.brandTitle ? '' : 'Logo'}
        />`
      : nothing
  }<bdi>${host.brandTitle}</bdi>${
    host.brandBadge
      ? html`<span part="badge">${host.brandBadge}</span>`
      : nothing
  }`;
  const showMenu =
    host.menuButton === 'always' ||
    (host.menuButton === 'auto' && host.isNarrow && !!host.items?.length);
  const workspaces = host.getClean(host.workspaces);
  const status = {
    saved: 'appBarSaved',
    saving: 'appBarSaving',
    unsaved: 'appBarUnsaved',
    offline: 'appBarOffline',
  } as const;
  const stamp = host.lastSavedAt ? new Date(host.lastSavedAt) : undefined;
  const subtitle = [
    host.pageSubtitle,
    stamp && !Number.isNaN(stamp.getTime())
      ? host.format.date(stamp, { dateStyle: 'medium', timeStyle: 'short' })
      : '',
  ]
    .filter(Boolean)
    .join(' · ');
  return html`${renderStartControls(host, showMenu)}${renderStartBrandAndWorkspace(host, brand, workspaces)}${renderStartTitlesAndStatus(host, subtitle, status)}`;
}
