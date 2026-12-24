import { html } from 'lit';
import type { DateTimePickerHost } from './date-time-picker-host.js';

/** Puts the focus back on the focused day and folds the help. */
function handleClose(host: DateTimePickerHost, help: HTMLDetailsElement): void {
  help.open = false;
  host.renderRoot
    .querySelector<HTMLElement>('[data-cell][tabindex="0"]')
    ?.focus();
}

/** `?` on the grid opens the shortcut help; true when it did. */
export function handleHelpKey(
  host: DateTimePickerHost,
  event: KeyboardEvent,
): boolean {
  if (event.key !== '?' || !host.shortcutHelp) return false;
  const help =
    host.renderRoot.querySelector<HTMLDetailsElement>('[part=shortcuts]');
  if (!help) return false;
  event.preventDefault();
  help.open = true;
  help.querySelector('summary')?.focus();
  return true;
}

/** Renders the keyboard shortcuts help. */
export function renderShortcutHelp(host: DateTimePickerHost) {
  const title = host.getUi('shortcutHelp', 'Keyboard shortcuts');
  const onKey = (event: KeyboardEvent): void => {
    const help = event.currentTarget as HTMLDetailsElement;
    if (event.key !== 'Escape' || !help.open) return;
    // Only the help closes: the popup stays.
    event.preventDefault();
    event.stopPropagation();
    handleClose(host, help);
  };
  return html`<details part="shortcuts" @keydown=${onKey}>
    <summary>${title}</summary>
    <div
      role="dialog"
      aria-label=${title}
      style="max-height:16em;overflow:auto"
    >
      <h3>${title}</h3>
      <dl>
        ${host.getShortcuts().map(
          (s) =>
            html`<dt>${s.description}</dt>
              <dd>${s.combos.join(', ')}</dd>`,
        )}
      </dl>
    </div>
  </details>`;
}
