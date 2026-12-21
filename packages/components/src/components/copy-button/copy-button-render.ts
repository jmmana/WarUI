import { html } from 'lit';
import { renderCopyBaseButton, renderCopyDescriptions, renderCopyDiagnostics } from './copy-button-render-templates.js';
import { resolveCopyRenderView } from './copy-button-render-view.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { CopyButtonHost } from './copy-button-host.js';
import { getTestId } from './copy-manual-fallback.js';
import { renderPop, renderCountdown, renderItemList } from './copy-render-parts.js';

/** Executes render for WarCopyButton. */
export function render(host: CopyButtonHost) {
  if (host.items !== undefined) {
    return renderItemList(host);
  }
  const view = resolveCopyRenderView(host);
  const { name, wasShortened, fullLabel, accessibleName, hasTooltipSlot, hasEmptySlot } = view;
  return html`${renderCopyBaseButton(host, view)}
    ${renderCountdown(host)}
    ${renderPop(host, name ?? (wasShortened ? fullLabel : accessibleName), hasTooltipSlot)}
    ${renderCopyDescriptions(host, view)}
    ${renderCopyDiagnostics(host)}
    <span id="empty" part="empty" ?hidden=${!(host.isEmpty && hasEmptySlot)}
      ><slot name="empty" @slotchange=${host.refreshSlot}></slot
    ></span>
    <span
      class="visually-hidden"
      part="status announcer"
      role="status"
      aria-live="polite"
      data-testid=${ifDefined(getTestId(host, 'status'))}
      >${host.announcement}</span
    >`;
}
