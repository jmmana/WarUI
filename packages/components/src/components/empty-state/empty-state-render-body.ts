import { html, nothing } from 'lit';
import { text } from './empty-state-constants.js';
import { resolveArt, getTestId, type Copy, type Preset } from './empty-state-render-view.js';
import type { EmptyStateHost } from './empty-state-host.js';

/** Renders the SVG icon or illustration. @exception default-path */
function renderArt(host: EmptyStateHost, art: string | undefined) {
  return art && host.readyArt
    ? html` <svg
viewBox="0 0 24 24"
fill="none"
stroke="currentColor"
stroke-width="1.5"
aria-hidden="true"
focusable="false"
>
<path d=${art}></path>
</svg>`
    : nothing;
}

/** Renders the tooltip button and its popup when a tooltip is set. @exception default-path */
function renderTooltipControl(host: EmptyStateHost) {
  return text(host.tooltip).trim()
    ? html` <div
@pointerenter=${(event: PointerEvent) => {
          if (event.pointerType === 'touch') return;
          host.tooltipHovered = true;
          host.tooltipOpen = true;
        }}
@pointerleave=${() => {
          host.tooltipHovered = false;
          if (!host.tooltipFocused) host.tooltipOpen = false;
        }}
>
<button
type="button"
aria-describedby="empty-state-tooltip"
@focus=${() => {
            host.tooltipFocused = true;
            if (host.showOnFocus) host.tooltipOpen = true;
          }}
@blur=${() => {
            host.tooltipFocused = false;
            if (!host.tooltipHovered) host.tooltipOpen = false;
          }}
@click=${(event: MouseEvent) => {
            host.tooltipOpen =
              event.detail > 0 && !host.tooltipHovered
                ? true
                : !host.tooltipOpen;
          }}
>
${host.message('information')}
</button>
<div
role="tooltip"
id="empty-state-tooltip"
?hidden=${!host.tooltipOpen}
>
${host.tooltip}
</div>
</div>`
    : nothing;
}

/** Renders the title, description, metric, query and date of the view. @exception default-path */
function renderMessage(host: EmptyStateHost, preset: Preset, copy: Copy) {
  const { title, description } = copy;
  const metric = host.formattedMetric;
  const query = preset.type === 'no-results' ? text(host.query) : '';
  const date = preset.type === 'coming-soon' ? host.formattedDate : '';
  return html`<div
class="message"
role="status"
aria-live="off"
data-testid=${getTestId(host, 'status')}
>
<slot name="title"
>${title ? html`<h2 part="title">${title}</h2>` : nothing}</slot
>
<slot name="empty"
><slot name="body"
>${description ? html`<p part="description">${description}</p>` : nothing}</slot
></slot
>
${metric ? html`<p part="metric" data-unit-system=${host.unitSystem ?? nothing}>${host.isolate(metric)}</p>` : nothing}
${query ? html`<p>${host.isolate(query)}</p>` : nothing}
${date ? html`<p><time datetime=${host.date}>${date}</time></p>` : nothing}
</div>`;
}

/** Renders the primary action, help link and their slot. @exception default-path */
function renderActions(host: EmptyStateHost, preset: Preset, copy: Copy) {
  const { action } = preset;
  const { restricted, actionLabel } = copy;
  const help = preset.type === 'error' ? host.safeUrl(host.helpUrl) : '';
  return html`<div
part="actions action"
class="actions"
data-testid=${getTestId(host, 'actions')}
>
<slot name="actions">
${
          action && (!restricted || host.createDenied === 'disable')
            ? html`
<button
type="button"
?disabled=${restricted}
@click=${() => host.action(action, 'user')}
>
${actionLabel}
</button>
`
            : nothing
        }
${help ? html`<a href=${help}>${host.message('getHelp')}</a>` : nothing}
</slot>
</div>
${restricted && text(host.createReason) ? html`<p class="restriction">${host.createReason}</p>` : nothing}`;
}

/** Renders the illustration, message, details, actions, tooltip and guidance of a populated view. @exception default-path */
export function renderBody(host: EmptyStateHost, preset: Preset, copy: Copy) {
  const art = resolveArt(host);
  const details = preset.type === 'error' ? text(host.details) : '';
  return html` <div class="image" part="image illustration">
<slot name="image">${renderArt(host, art)}</slot>
</div>
${renderMessage(host, preset, copy)}
${
      details
        ? html`<details>
<summary>${host.message('details')}</summary>
<p>${details}</p>
</details>`
        : nothing
    }
${renderActions(host, preset, copy)}
<slot name="tooltip"></slot>
${renderTooltipControl(host)}
<div class="guidance">${host.renderGuidance()}</div>`;
}

