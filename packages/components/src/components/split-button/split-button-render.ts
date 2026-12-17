import { html, nothing } from 'lit';
import type { SplitButtonHost } from './split-button-host.js';
import type { WarSplitButton } from './war-split-button.js';

/** Executes spinner for WarSplitButton. */
export function spinner(host: SplitButtonHost): unknown {
  return html`<span part="spinner" aria-hidden="true"></span>`;
}

/** Renders the main split button control with optional busy spinner and label content. */
function renderPrimaryButton(host: SplitButtonHost, content: unknown) {
  const primary = html`<button
    type="button"
    part="primary-button"
    ?disabled=${host.disabled}
    aria-busy=${host.busy ? 'true' : nothing}
    aria-disabled=${host.busy ? 'true' : nothing}
    @keydown=${host.keys}
    @click=${() =>
      host.primaryOpensMenu
        ? void host.toggle('click')
        : void host.runPrimary()}
  >
    ${host.busy ? host.spinner() : nothing}${
      host.busy && host.loadingPlacement === 'replace' ? nothing : content
    }
  </button>`;
  return primary;
}

/** Renders the dropdown toggle button carrying the chevron or solo label content. */
function renderToggleButton(host: SplitButtonHost, solo: boolean, content: unknown) {
  const toggle = html`<button
    type="button"
    part="trigger trigger-button"
    ?data-solo=${solo}
    ?data-rotate=${host.rotateChevron}
    aria-haspopup="menu"
    aria-expanded=${String(host.open)}
    aria-label=${solo ? nothing : host.triggerLabel || host.moreLabel()}
    aria-busy=${host.menuLoading ? 'true' : nothing}
    ?disabled=${host.disabled || host.menuDisabled || host.menuLoading}
    @keydown=${host.keys}
  >
    ${solo ? content : nothing}
    ${
      host.menuLoading
        ? host.spinner()
        : html`<span part="chevron" aria-hidden="true"
            ><slot name="trigger-icon">▾</slot></span
          >`
    }
  </button>`;
  return toggle;
}

/** Executes renderTrigger for WarSplitButton. */
export function renderTrigger(host: SplitButtonHost): unknown {
  if (host.querySelector(':scope > [slot="trigger"]') || host.anchor)
    return host.renderTriggerSlot();
  const solo = host.mode === 'dropdown-only';
  const item = host.selectedItem;
  const text =
    host.busy && host.loadingLabel ? host.loadingLabel : host.primaryText;
  const icon = item?.icon ?? host.primaryIcon;
  const content = html`<slot name="prefix"></slot>
    ${icon ? html`<span aria-hidden="true">${icon}</span>` : nothing}
    <bdi part="text">${text}</bdi>
    ${host.renderFeature('shortcut')}
    ${
      host.primaryBadge
        ? html`<span part="badge">${host.primaryBadge}</span>`
        : nothing
    }
    <slot name="suffix"></slot>`;
  const primary = renderPrimaryButton(host, content);
  const toggle = renderToggleButton(host, solo, content);
  return html`<span part="base split">
      ${solo ? nothing : primary}
      ${
        host.mode === 'split' && host.showDivider
          ? html`<span part="divider" aria-hidden="true"></span>`
          : nothing
      }
      ${host.mode === 'button-only' ? nothing : toggle} </span
    ><span part="status" role="status">${host.spoken}</span>`;
}

/** Executes moreLabel for WarSplitButton. */
export function moreLabel(host: SplitButtonHost): string {
  return host.messages?.splitMore ?? `More options: ${host.label}`;
}
