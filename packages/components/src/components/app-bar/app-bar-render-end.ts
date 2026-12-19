import type { WarAppBarAction } from './app-bar-types.js';
import { html, nothing } from 'lit';
import { shortcutLabel } from '../dropdown/dropdown-model.js';
import type { AppBarHost } from './app-bar-host.js';

/** Renders the command-palette trigger button with keyboard shortcut hint. */
function renderCommandTrigger(host: AppBarHost): unknown {
  return html`${
    host.showCommandTrigger
      ? html`<button
          type="button"
          part="command"
          aria-keyshortcuts=${host.commandShortcut}
          @click=${() => host.emitValue('command-open', undefined)}
        >
          ${host.getText('appBarCommands')}
          <kbd
            >${shortcutLabel(
              host.commandShortcut,
              host.isMac,
              host.commandKeyNames,
            )}</kbd
          >
        </button>`
      : nothing
  }
`;
}

/** Renders the visible action buttons and overflow actions menu in the end zone. */
function renderEndActions(host: AppBarHost, shown: readonly WarAppBarAction[], rest: readonly WarAppBarAction[]): unknown {
  return html`
  ${shown.map(
    (action) =>
      html`<button
        type="button"
        part="action"
        data-id=${action.id}
        aria-label=${
          action.badge
            ? `${action.label} (${host.getCount(action.badge)})`
            : action.label
        }
        title=${action.label}
        @click=${() => host.emitValue('action-click', { id: action.id })}
      >
        <span aria-hidden="true">${action.icon ?? action.label}</span>
        ${
          action.badge
            ? html`<span part="badge" class="corner"
                >${host.getCount(action.badge)}</span
              >`
            : nothing
        }
        ${action.dot ? html`<span part="dot"></span>` : nothing}
      </button>`,
  )}
  ${
    rest.length
      ? host.getDropdown('…', '⋯', rest, (id) =>
          host.emitValue('action-click', { id }),
        )
      : nothing
  }
`;
}

/** Renders the notifications popover trigger and panel slot. */
function renderNotificationsPopover(host: AppBarHost): unknown {
  return html`
  ${
    host.showNotifications
      ? html`<war-popover
          .heading=${host.getText('appBarNotifications')}
          .lang=${host.localize.locale}
          placement="bottom-end"
          @war-open-change=${(e: Event) => e.stopPropagation()}
        >
          <button
            slot="trigger"
            type="button"
            aria-label=${`${host.getText('appBarNotifications')}${host.unreadCount ? ` (${host.getCount(host.unreadCount)})` : ''}`}
          >
            <span aria-hidden="true">🔔</span>
            ${
              host.unreadCount
                ? html`<span part="badge" class="corner"
                    >${host.getCount(host.unreadCount)}</span
                  >`
                : nothing
            }
          </button>
          <slot name="notifications-panel"></slot>
        </war-popover>`
      : nothing
  }
`;
}

/** Renders the app-launcher grid popover and footer slot. */
function renderAppsPopover(host: AppBarHost): unknown {
  return html`
  ${
    host.apps
      ? html`<war-popover
          .heading=${host.getText('appBarApps')}
          .lang=${host.localize.locale}
          placement="bottom-end"
          @war-open-change=${(e: Event) => e.stopPropagation()}
        >
          <button
            slot="trigger"
            type="button"
            aria-label=${host.getText('appBarApps')}
          >
            ⋮⋮⋮
          </button>
          <div class="grid">
            ${host.getClean(host.apps).map(
              (app) =>
                html`<a
                  class="button"
                  href=${app.href ?? '#'}
                  @click=${(e: Event) => {
                    if (!app.href) e.preventDefault();
                    host.emitValue('app-select', { id: app.id });
                  }}
                >
                  <span aria-hidden="true">${app.icon}</span>${app.label}
                </a>`,
            )}
          </div>
          <slot name="apps-footer"></slot>
        </war-popover>`
      : nothing
  }
`;
}

/** Renders the locale switcher dropdown and theme toggle button in the end zone. */
function renderEndLocaleAndTheme(host: AppBarHost): unknown {
  return html`
  ${
    host.locales
      ? host.getDropdown(
          host.getText('appBarLanguage'),
          host.localize.locale.slice(0, 2).toUpperCase(),
          host.locales.map((code) => ({
            id: code,
            // Each language is named in its own language.
            label:
              new Intl.DisplayNames([code], { type: 'language' }).of(code) ??
              code,
          })),
          (locale) => {
            host.lang = locale;
            if (host.syncDocumentLocale)
              host.ownerDocument.documentElement.lang = locale;
            host.emitValue('locale-select', { locale });
          },
        )
      : nothing
  }
  ${
    host.showThemeToggle
      ? html`<button
          type="button"
          part="theme-toggle"
          aria-label=${host.getText('appBarTheme')}
          aria-pressed=${String(host.theme === 'dark')}
          @click=${() => {
            host.theme = host.theme === 'dark' ? 'light' : 'dark';
            host.setAttribute('data-war-theme', host.theme);
            host.emitValue('theme-change', { theme: host.theme });
          }}
        >
          ◐
        </button>`
      : nothing
  }
`;
}

/** Renders the user account menu and primary action button in the end zone. */
function renderEndUserAndPrimary(host: AppBarHost, initials: string | undefined): unknown {
  return html`
  ${
    host.user
      ? host.getDropdown(
          `${host.getText('appBarAccount')}: ${host.user.name}`,
          host.user.avatar
            ? html`<img src=${host.user.avatar} alt="" width="24" />`
            : initials,
          host.userMenuItems ?? [],
          (id) => host.emitValue('user-menu-select', { id }),
          {
            header: host.user.email
              ? `${host.user.name} · ${host.user.email}`
              : host.user.name,
          },
        )
      : nothing
  }
  ${
    host.primaryAction
      ? html`<button
          type="button"
          part="primary-action"
          @click=${() => host.emitValue('primary-action', undefined)}
        >
          ${host.primaryAction}
        </button>`
      : html`<slot name="primary-action"></slot>`
  }`;
}

/** Executes renderEnd for WarAppBar. */
export function renderEnd(host: AppBarHost): unknown {
  const actions = host.getClean(host.actions);
  const limit = host.isNarrow ? host.visibleActions : actions.length;
  const ranked = [...actions].sort(
    (a, b) => (b.priority ?? 0) - (a.priority ?? 0),
  );
  const shown = actions.filter((a) => ranked.indexOf(a) < limit);
  const rest = actions.filter((a) => !shown.includes(a));
  const initials = host.user?.name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2);
  return html`${renderCommandTrigger(host)}${renderEndActions(host, shown, rest)}${renderNotificationsPopover(host)}${renderAppsPopover(host)}${renderEndLocaleAndTheme(host)}${renderEndUserAndPrimary(host, initials)}`;
}
