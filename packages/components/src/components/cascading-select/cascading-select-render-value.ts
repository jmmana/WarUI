import { html, nothing, type TemplateResult } from 'lit';
import { cascadingSelectFormatMessage, cascadingSelectPath, type CascadingNode } from './cascading-model.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import { fieldText } from './cascading-select-theme.js';

/** Renders the tag list of a multiple select with overflow count. */
function renderTags(host: CascadingSelectHost, nodes: CascadingNode[]): TemplateResult {
  const limit =
    host.maxTagCount === 'responsive'
      ? 3
      : typeof host.maxTagCount === 'string'
        ? Number(host.maxTagCount)
        : host.maxTagCount;
  const shown =
    limit !== undefined && !Number.isNaN(limit)
      ? nodes.slice(0, limit)
      : nodes;
  const hidden = nodes.length - shown.length;
  return html`<span class="tags" part="tags">
    ${shown.map(
      (n) =>
        html`<span class="tag" part="tag" data-key=${n.key}
          >${host.tagMode === 'leaf' ? n.label : fieldText(host, n)}${
            host.disabled || host.readOnly
              ? nothing
              : html`<button
                  type="button"
                  aria-label=${cascadingSelectFormatMessage(host.msgs.removeTag, { label: n.label })}
                  @click=${(e: Event) => {
                    e.stopPropagation();
                    host.removeTag(n);
                  }}
                >
                  ×
                </button>`
          }</span
        >`,
    )}
    ${hidden > 0 ? html`<span class="tag overflow" part="overflow">${cascadingSelectFormatMessage(host.msgs.more, { count: hidden })}</span>` : nothing}
  </span>`;
}

/** The chosen value of the closed field: placeholder, text or tags. */
export function renderValue(host: CascadingSelectHost): TemplateResult {
  const nodes = host.selectedNodes;
  const placeholder = host.placeholder ?? host.msgs.placeholder;
  if (nodes.length === 0)
    return html`<span class="value placeholder" part="placeholder"
      >${placeholder}</span
    >`;
  if (host.displayRender)
    return html`<span class="value" part="value"
      >${host.displayRender(
        cascadingSelectPath(nodes[0]!).map((n) => n.label),
        cascadingSelectPath(nodes[0]!),
      )}</span
    >`;
  if (!host.multiple || host.tagMode === 'text') {
    const node = nodes[0]!;
    const shown = host.showPath ? fieldText(host, node) : node.label;
    const clamp = host.maxLines !== undefined;
    return html`<span
      class=${`value${clamp ? ' clamp' : ''}`}
      part="value"
      title=${host.truncate ? shown : nothing}
      >${node.icon ? html`<span aria-hidden="true">${node.icon} </span>` : nothing}${shown}</span
    >`;
  }
  return renderTags(host, nodes);
}

/** The element id of an option, also named by the field while the popup is open. */
export function getOptionId(host: CascadingSelectHost, node: CascadingNode): string {
  const internals = getCascadingSelectInternals(host);
  return `${internals.id}-${[...internals.tree.nodes.keys()].indexOf(node.key)}`;
}
