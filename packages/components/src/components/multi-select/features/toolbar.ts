import { css, html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { WarMultiSelect } from '../war-multi-select.js';
import { multiSelectCommandStates } from '../ms-commands.js';

export const styles = css`
  [part='toolbar'] {
    display: flex;
    gap: var(--war-space-xs);
    inline-size: 100%;
    align-items: center;
  }
  [part='toolbar-command'] {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    cursor: pointer;
  }
`;

export function render(host: WarMultiSelect) {
  const size = (host as unknown as { model: { size: number; values: unknown[] } }).model;
  if (!host.toolbar || size.size === 0) return nothing;
  const states = multiSelectCommandStates(host.commands, size.values);
  return html`<div
    part="toolbar"
    role="toolbar"
    aria-label="Selection actions"
  >
    <span part="toolbar-count">${host.selectionSummary}</span>
    ${states
      .filter((c) => c.visible)
      .map(
        (c) =>
          html`<button
            part="toolbar-command"
            type="button"
            ?disabled=${!c.enabled}
            title=${ifDefined(c.reason || undefined)}
            @click=${() => void host.runCommand(c.id)}
          >
            ${c.label}
          </button>`,
      )}
  </div>`;
}
