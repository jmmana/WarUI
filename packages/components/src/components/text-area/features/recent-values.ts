/** recent-values: moved out of the core, loaded when it is used. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { css, html, nothing, type TemplateResult } from 'lit';

export const styles = css`
  .recent-values-menu {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-2xs, 0.2rem);
    padding: var(--war-space-xs, 0.4rem);
    border-block-start: 1px solid var(--war-color-border-subtle);
    background: var(--war-color-surface);
  }

  .recent-value-option {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    inline-size: 100%;
    min-block-size: var(--_control-min);
    padding-block: var(--war-space-2xs, 0.2rem);
    padding-inline: var(--war-space-xs, 0.4rem);
    border: 1px solid transparent;
    border-radius: var(--war-radius-sm, 0.25rem);
    background: transparent;
    color: var(--war-color-on-surface);
    font-size: var(--war-font-size-xs, 0.75rem);
    text-align: start;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
  }
`;

/** The component instance; its private members are read here. */
 
type Host = HTMLElement & Record<string, any>;

export function renderRecentValuesMenu(h: Host) {
  if (!h.recentValuesOpen) return nothing;
  const items = h.getRecentValues();
  return html`<div
    part="recent-values-menu"
    class="recent-values-menu"
    role="menu"
    aria-label=${h.t('textAreaRecentValuesMenuLabel')}
    @keydown=${(e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        h.closeRecentValuesMenu();
        h.focusTextarea(undefined, false);
      }
    }}
  >
    ${renderOptionMeta(h, items)}
    ${renderRecentValuesClear(h, items)}
  </div>`;
}

/** Render the option meta section. */
function renderOptionMeta(h: Host, items: any): unknown {
  return items.length === 0
      ? html`<span class="option-meta">
          ${h.t('textAreaRecentValuesEmpty')}
        </span>`
      : items.map(
          (val: string) => html`<button
            type="button"
            role="menuitem"
            class="recent-value-option"
            title=${val}
            @click=${() => {
              h.recentValuesOpen = false;
              h.commitEditedValue(val, val.length, val.length, 'programmatic', {
                groupKind: 'discrete',
              });
              h.announce(h.t('textAreaRecentValueSelected'));
              h.emit(
                'text-area-recent-select',
                { value: val },
              );
              h.focusTextarea(undefined, false);
            }}
          >
            ${val}
          </button>`,
        );
}

/** Render the recent values clear section. */
function renderRecentValuesClear(h: Host, items: any): TemplateResult<1> | typeof nothing {
  return h.recentValues === true && items.length > 0
      ? html`<button
          type="button"
          part="recent-values-clear"
          class="tool-btn"
          @click=${() => h.clearRecentValues()}
        >
          ${h.t('textAreaRecentValuesClear')}
        </button>`
      : nothing;
}

