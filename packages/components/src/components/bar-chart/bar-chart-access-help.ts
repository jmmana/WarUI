import { html, nothing } from 'lit';

import type { AccessController } from './bar-chart-access.js';

/** Opens the keyboard help. */
export function openAccessHelp(c: AccessController): void {
  c.opener = (c.host.renderRoot as ShadowRoot).activeElement as
    HTMLElement | undefined;
  c.helpOpen = true;
  c.host.requestUpdate();
  c.host.emit('keyboard-help-open', {});
  void c.host.updateComplete.then(() =>
    c.host.renderRoot.querySelector<HTMLElement>('.key-help button')?.focus(),
  );
}

/** Closes the keyboard help. */
export function closeAccessHelp(c: AccessController): void {
  c.helpOpen = false;
  c.host.requestUpdate();
  c.opener?.focus();
}

/** Renders the keyboard help overlay. */
export function renderAccessOverlay(c: AccessController) {
  if (!c.helpOpen) return nothing;
  const keys = [
    ['Arrows', 'Move between bars and series'],
    ['Shift + Arrows', 'Extend the selection'],
    ['Home / End', 'First or last bar of the series'],
    ['Ctrl + Home / End', 'First or last bar of the chart'],
    ['Page Up / Down', `Skip ${c.options.pageSize ?? 10} bars`],
    ['> / <', 'Largest or smallest value'],
    ['Enter / Space', 'Activate the bar'],
    ['Escape', 'Close the tooltip or go up a level'],
  ];
  return html`<div
    class="war-menu key-help"
    role="dialog"
    aria-label="Keyboard shortcuts"
    @keydown=${(event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      closeAccessHelp(c);
    }}
  >
    <table>
      ${keys.map(
        ([key, text]) =>
          html`<tr>
            <th><kbd>${key}</kbd></th>
            <td>${text}</td>
          </tr>`,
      )}
    </table>
    <button type="button" @click=${() => closeAccessHelp(c)}>Close</button>
  </div>`;
}
