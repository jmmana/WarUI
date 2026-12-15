/* eslint-disable */
// @ts-nocheck
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { WarDataViewTemplateResult } from '../types.js';
import { dataViewFeatures as F } from '../features.js';

export function render(host: any): WarDataViewTemplateResult | typeof nothing {
  const modes = host.layoutModes;
  if (
    !host.layoutSwitcher ||
    modes.length < 2 ||
    host.layoutSwitcherPosition === 'none'
  )
    return nothing;
  return html`<div
    role="radiogroup"
    aria-label="Layout"
    part="layout-switcher"
    data-position=${host.layoutSwitcherPosition}
    @keydown=${(event: KeyboardEvent) => {
      const step =
        event.key === 'ArrowRight' || event.key === 'ArrowDown'
          ? 1
          : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
            ? -1
            : 0;
      if (!step) return;
      event.preventDefault();
      const next =
        modes[
          (modes.indexOf(host.layout) + step + modes.length) % modes.length
        ]!;
      host.setLayout(next, 'user');
      void host.updateComplete.then(() =>
        host.renderRoot
          .querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')
          ?.focus(),
      );
    }}
  >
    ${modes.map(
      (mode) =>
        html`<button
          type="button"
          role="radio"
          aria-checked=${String(mode === host.layout)}
          tabindex=${mode === host.layout ? '0' : '-1'}
          @click=${() => host.setLayout(mode, 'user')}
        >
          ${host.constructor.customLayouts.get(mode)?.label ?? mode}
        </button>`,
    )}
  </div>`;
}
