import { css, html } from 'lit';
import type { Info } from '../splitter-types.js';
import type { SplitterHost } from '../splitter-host.js';

/** Rules of the collapse buttons, size tip, drawer pane and safe areas. */
export const styles = css`
  .toggles {
    position: absolute;
    inset-inline-start: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  [data-orientation='vertical'] > .divider .toggles {
    flex-direction: row;
    inset-inline-start: 0.5rem;
  }
  .divider:not([data-orientation]) .toggles {
    inset-block-start: 0.5rem;
  }
  .toggles button {
    min-block-size: 1.5rem;
    min-inline-size: 1.5rem;
    padding: 0;
    line-height: 1;
  }
  .tip {
    position: absolute;
    inset-block-end: 0.5rem;
    padding: 0.125rem 0.375rem;
    white-space: nowrap;
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    background: var(--_surface);
    color: var(--_text);
    visibility: hidden;
    pointer-events: none;
  }
  .divider:hover .tip,
  .divider:focus-visible .tip,
  .divider[data-dragging] .tip {
    visibility: visible;
  }
  .pane[data-drawer] {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    inline-size: min(80%, 20rem);
    background: var(--_surface);
    border-inline-end: 1px solid var(--_border);
    transform: translateX(-105%);
    transition: transform 0.2s;
    visibility: hidden;
    z-index: 4;
  }
  [dir='rtl'] .pane[data-drawer] {
    transform: translateX(105%);
  }
  .pane[data-drawer][data-open] {
    transform: none;
    visibility: visible;
  }
  :host([safe-areas]) .panes {
    padding: calc(env(safe-area-inset-top) + var(--_offset, 0px))
      env(safe-area-inset-right)
      calc(env(safe-area-inset-bottom) + var(--_offset, 0px))
      env(safe-area-inset-left);
  }
  :host([keyboard-avoidance]) .panes {
    padding-block-end: calc(
      var(--_keyboard, 0px) + var(--_offset, 0px) + var(--_safe-bottom, 0px)
    );
  }
  :host([keyboard-avoidance][safe-areas]) .panes {
    padding-block-end: calc(
      env(safe-area-inset-bottom) + var(--_keyboard, 0px) + var(--_offset, 0px)
    );
  }
`;

/** Renders the collapse or expand button of a divider. */
export function renderToggle(
  host: SplitterHost,
  collapsible: Info,
  gone: boolean | undefined,
) {
  return html`<span class="toggles">
    <button
      type="button"
      aria-label=${host.text(gone ? 'splitterExpand' : 'splitterCollapse', {
        name: host.paneName(collapsible.key),
      })}
      aria-expanded=${gone ? 'false' : 'true'}
      @click=${() => host.toggle(collapsible.key, 'button')}
    >
      ${gone ? '+' : '−'}
    </button>
  </span>`;
}

/** Renders the live percentage tooltip of a divider. */
export function renderTip(host: SplitterHost, value: number) {
  return html`<span class="tip" role="tooltip">${host.format(value)}%</span>`;
}
