import type { ButtonGroupHost } from './button-group-host.js';
import { GENERATED } from './button-group-constants.js';
import type { WarButtonGroupMenu } from './button-group-types.js';
import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { getTRaw } from './button-group-locale-formatting.js';

/** Handles onMenuSlot callback for WarButtonGroup. */
export function onMenuSlot(host: ButtonGroupHost): void {
  host.contentVersion++;
  if (!host.hasMenuTrigger && host.openMenu === 'menu') host.hideMenu();
}
/** Handles onContent callback for WarButtonGroup. */
export function onContent(host: ButtonGroupHost): void {
  host.contentVersion++;
}
/** Executes text for WarButtonGroup. */
export function getText(host: ButtonGroupHost, button: HTMLElement): string {
  return (
    host.originalLabelAttr.get(button) ||
    button.getAttribute('label')?.trim() ||
    host.originalText.get(button) ||
    ownText(host, button)
  );
}
/** Executes ownText for WarButtonGroup. */
export function ownText(host: ButtonGroupHost, button: HTMLElement): string {
  let out = '';
  for (const node of button.childNodes) {
    if (node instanceof Element && node.matches(GENERATED)) continue;
    out += node.textContent ?? '';
  }
  return out.trim();
}
/** Executes renderTrigger for WarButtonGroup. */
export function renderTrigger(
  host: ButtonGroupHost,
  kind: WarButtonGroupMenu,
  position: string,
  separate: boolean,
  idle: boolean,
) {
  const name =
    (kind === 'menu' ? host.menuLabel : host.overflowLabel)?.trim() ||
    getTRaw(host, 'moreActions');
  const open = host.openMenu === kind;
  return html`<button
    class="trigger"
    part="trigger button"
    type="button"
    data-kind=${kind}
    data-position=${position}
    ?data-separator=${separate}
    ?data-idle=${idle}
    aria-label=${name}
    ?disabled=${host.disabled}
    aria-haspopup="menu"
    aria-expanded=${String(open)}
    aria-controls="panel-${kind}"
    tabindex=${ifDefined(idle ? -1 : undefined)}
    @click=${host.onTriggerClick}
    @keydown=${host.onTriggerKey}
  >
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      ${
        kind === 'menu'
          ? html`<path d="M4 6l4 4 4-4"></path>`
          : html`<path
              d="M3 8h.01M8 8h.01M13 8h.01"
              stroke-linecap="round"
            ></path>`
      }
    </svg>
  </button>`;
}
