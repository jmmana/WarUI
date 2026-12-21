/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';
import { safeUrl } from '../sidebar-url.js';

type Host = Record<string, any>;
/** Renders the edit, undo and reset buttons of a customizable sidebar. */
function renderCustomize(host: Host) {
  return host.customizable && !host.rail
    ? html`${host.button(
        host.text('sidebarEdit'),
        '✎',
        () => {
          host.editing = !host.editing;
        },
        host.editing,
      )}${
        host.editing
          ? html`${host.button(host.text('sidebarUndo'), '↶', () =>
              host.undo(),
            )}${host.button(host.text('sidebarReset'), '⟲', () =>
              host.reset(),
            )}`
          : nothing
      }`
    : nothing;
}

/** Renders the close button, or the closable-sidebar variant that refocuses the reopen control. */
function renderCloseControl(host: Host) {
  return host.floating
    ? host.button(host.text('sidebarClose'), '✕', () => host.close())
    : host.closable
      ? host.button(host.text('sidebarClose'), '✕', () => {
          host.closed = true;
          host.notify();
          void host.updateComplete.then(() =>
            (host.renderRoot as ParentNode)
              .querySelector<HTMLElement>('.reopen')
              ?.focus(),
          );
        })
      : nothing;
}

/** Renders the pin toggle of a pinnable, non-floating sidebar. */
function renderPinButton(host: Host) {
  return host.pinnable && !host.floating
    ? host.button(
        host.text('sidebarPin'),
        '📌',
        () => {
          host.pinned = !host.pinned;
          host.save({ pinned: host.pinned });
          host.notify();
        },
        host.pinned,
      )
    : nothing;
}

/** Renders the quick actions, notifications, help, customize, pin and close tools. */
export function render(host: Host) {
  const unread = (host.notifications ?? []).filter(
    (note: any) => !note.read && !host.saved.read?.includes(note.id),
  ).length;
  return html`<div class="bar">
    ${(host.quickActions ?? []).map((action: any) =>
      host.button(
        action.shortcut ? `${action.label} (${action.shortcut})` : action.label,
        action.icon ?? action.label.slice(0, 1),
        () => host.change('action', action.id, { action: 'quick' }),
      ),
    )}
    ${
      host.notifications
        ? host.button(
            `${host.text('sidebarNotifications')} (${host.number(unread)})`,
            `🔔${unread ? host.number(unread) : ''}`,
            () => {
              host.put('showNotifications', !host.ui.showNotifications);
            },
          )
        : nothing
    }
    ${
      safeUrl(host.helpHref as string | undefined)
        ? html`<a
            class="tool"
            href=${host.helpHref}
            aria-label=${host.text('sidebarHelp')}
            >?</a
          >`
        : nothing
    }
    ${renderCustomize(host)} ${renderPinButton(host)}
    ${renderCloseControl(host)}
  </div>`;
}
