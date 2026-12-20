/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';

type Host = Record<string, any>;
export { getMenuActions, setMenuPosition } from '../tabs-menu-actions.js';

export function render(host: Host, hidden: any) {
  if (!host.menu) return nothing;
  const { type, value } = host.menu;
  const entries: [string, () => void][] =
    type === 'more'
      ? hidden.map((tab: any) => [
          tab.label,
          () => host.choose(tab.value, 'pointer'),
        ])
      : host.actions(value);
  return html`<div
    class="popup menu"
    part="menu"
    role="menu"
    @keydown=${(event: KeyboardEvent) => {
      const items = [
        ...(host.renderRoot as ParentNode).querySelectorAll<HTMLElement>('.menu button'),
      ];
      const index = items.indexOf(event.target as HTMLElement);
      if (event.key === 'Escape') {
        host.menu = null;
        host.focusTab(value || host.current());
      } else if (event.key === 'ArrowDown')
        items[(index + 1) % items.length]?.focus();
      else if (event.key === 'ArrowUp') items.at(index - 1)?.focus();
      else return;
      event.preventDefault();
    }}
  >
    ${entries.map(
      ([text, run]) =>
        html`<button
          type="button"
          role="menuitem"
          @click=${() => {
            host.menu = null;
            run();
          }}
        >
          ${text}
        </button>`,
    )}
  </div>`;
}
