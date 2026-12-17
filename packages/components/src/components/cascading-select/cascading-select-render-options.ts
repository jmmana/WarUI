import { html, nothing, type TemplateResult } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { cascadingSelectCheckState, cascadingSelectFormatMessage, cascadingSelectHighlight, cascadingSelectPath, cascadingSelectWindow, type CascadingNode } from './cascading-model.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import type { WarCascadingSelect } from './war-cascading-select.js';
import { tree, msgs, selectedNodes, strict } from './cascading-select-state.js';
import { hasChildren, expand } from './cascading-select-popup.js';
import { loadMore, retry } from './cascading-select-loading.js';
import { searchOptions } from './cascading-select-search.js';
import { fieldText } from './cascading-select-theme.js';
import { removeTag } from './cascading-select-form.js';
import { onOptionClick, onHover } from './cascading-select-interaction.js';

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

/** Executes renderValue for WarCascadingSelect. */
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

/** Executes renderLabel for WarCascadingSelect. */
export function renderLabel(host: CascadingSelectHost, node: CascadingNode): TemplateResult | string {
  const internals = getCascadingSelectInternals(host);
  if (host.optionTemplate) return host.optionTemplate(node);
  if (host.highlight && internals.query)
    return html`${cascadingSelectHighlight(node.label, internals.query, searchOptions(host)).map((s) => (s.match ? html`<mark>${s.text}</mark>` : s.text))}`;
  return node.label;
}

/** Executes optionId for WarCascadingSelect. */
export function optionId(host: CascadingSelectHost, node: CascadingNode): string {
  const internals = getCascadingSelectInternals(host);
  return `${internals.id}-${[...internals.tree.nodes.keys()].indexOf(node.key)}`;
}

/** Renders the checkbox, icon, label, badge and arrow of an option. */
function renderOptionBody(host: CascadingSelectHost, node: CascadingNode, selected: string, hasKids: boolean, loading: boolean, extra?: TemplateResult): TemplateResult {
  return html`
    ${host.multiple ? html`<input type="checkbox" tabindex="-1" aria-hidden="true" .checked=${selected === 'checked'} .indeterminate=${selected === 'indeterminate'} />` : nothing}
    ${node.icon ? html`<span class="icon" aria-hidden="true">${node.icon}</span>` : nothing}
    <span
      class="label"
      part="label"
      dir=${host.labelDir ?? (host.autoDetectDir ? 'auto' : nothing)}
      >${renderLabel(host, node)}${node.description ? html`<span class="desc"> ${node.description}</span>` : nothing}</span
    >
    ${node.badge ? html`<span class="badge" part="badge">${node.badge}</span>` : nothing}
    ${extra ?? nothing}
    ${hasKids ? html`<span class="expand" part="arrow" aria-hidden="true">${loading ? host.loadingIcon : host.expandIcon}</span>` : nothing}
  `;
}

/** Executes renderOption for WarCascadingSelect. */
export function renderOption(host: CascadingSelectHost, node: CascadingNode, index: number, size: number, extra?: TemplateResult,): TemplateResult {
  const internals = getCascadingSelectInternals(host);
  const selected = cascadingSelectCheckState(
    node,
    internals.checked,
    strict(host),
  );
  const open = internals.path.includes(node);
  const hasKids = hasChildren(host, node);
  const loading = internals.loading.has(node.key);
  const ariaChecked = host.multiple
    ? selected === 'indeterminate'
      ? 'mixed'
      : String(selected === 'checked')
    : undefined;
  return html`<li
    id=${optionId(host, node)}
    class="option"
    part="option"
    role="treeitem"
    tabindex=${host.focusModel === 'roving' ? (internals.active === node ? '0' : '-1') : nothing}
    title=${node.title ?? nothing}
    aria-level=${node.level + 1}
    aria-posinset=${index + 1}
    aria-setsize=${size}
    aria-expanded=${hasKids ? String(open) : nothing}
    aria-selected=${host.multiple ? nothing : String(selected === 'checked')}
    aria-checked=${ariaChecked ?? nothing}
    aria-disabled=${node.disabled ? 'true' : nothing}
    aria-description=${node.disabledReason ?? nothing}
    data-active=${String(internals.active === node)}
    data-path=${String(open)}
    data-selected=${String(selected === 'checked')}
    data-level=${node.level}
    data-key=${node.key}
    data-testid=${host.testMode ? `cascading-option-${node.key}` : nothing}
    @click=${(e: Event) => onOptionClick(host, node, e)}
    @mouseenter=${() => onHover(host, node)}
  >
    ${renderOptionBody(host, node, selected, hasKids, loading, extra)}
  </li>`;
}

/** Builds the option and group heading templates of a column slice. */
function buildColumnItems(host: CascadingSelectHost, visible: CascadingNode[], start: number, end: number): TemplateResult[] {
  const items: TemplateResult[] = [];
  let previousGroup: string | undefined;
  visible.slice(start, end).forEach((node, i) => {
    if (node.group !== undefined && node.group !== previousGroup) {
      items.push(
        html`${previousGroup !== undefined ? html`<li class="separator" role="separator"></li>` : nothing}
          <li class="heading" role="presentation" part="heading">
            ${node.group}
          </li>`,
      );
    }
    previousGroup = node.group;
    items.push(renderOption(host, node, start + i, visible.length));
  });
  return items;
}

/** Executes renderColumn for WarCascadingSelect. */
export function renderColumn(host: CascadingSelectHost, nodes: CascadingNode[], level: number, parent?: CascadingNode,): TemplateResult {
  const internals = getCascadingSelectInternals(host);
  const visible = nodes;
  const virtual = host.virtualize && visible.length > 40;
  const win = virtual
    ? cascadingSelectWindow(
        visible.length,
        host.rowHeight,
        host.overscan,
        internals.scroll.get(level) ?? 0,
        256,
      )
    : { start: 0, end: visible.length, before: 0, after: 0 };
  const items = buildColumnItems(host, visible, win.start, win.end);
  const loading = parent ? internals.loading.has(parent.key) : false;
  const failed = parent ? internals.errors.get(parent.key) : undefined;
  return html`<ul
    class="column"
    part="column"
    role="group"
    data-level=${level}
    aria-label=${parent?.label ?? host.label}
    @scroll=${(e: Event) => virtual && (internals.scroll.set(level, (e.target as HTMLElement).scrollTop), host.requestUpdate())}
  >
    ${virtual ? html`<li role="presentation" style=${cssomStyle({ height: `${win.before}px` })}></li>` : nothing}
    ${items}
    ${virtual ? html`<li role="presentation" style=${cssomStyle({ height: `${win.after}px` })}></li>` : nothing}
    ${parent && !loading && (internals.totals.get(parent.key) ?? 0) > nodes.length ? html`<li class="message"><button type="button" class="more" @click=${() => host.loadMore()}>${host.msgs.loadMore}</button></li>` : nothing}
    ${loading ? html`<li class="message" role="status">${host.msgs.loading}…</li>` : nothing}
    ${
      failed !== undefined
        ? html`<li class="message error" role="alert">
            ${host.errorTemplate ? host.errorTemplate(failed) : host.msgs.loadError}
            <button type="button" @click=${() => host.retry()}>
              ${host.msgs.retry}
            </button>
          </li>`
        : nothing
    }
    ${!loading && failed === undefined && visible.length === 0 ? html`<li class="message">${host.emptyTemplate ? host.emptyTemplate() : host.msgs.empty}</li>` : nothing}
  </ul>`;
}

/** Executes renderAccordion for WarCascadingSelect. */
export function renderAccordion(host: CascadingSelectHost, nodes: CascadingNode[]): TemplateResult {
  const internals = getCascadingSelectInternals(host);
  return html`<ul class="accordion" role="group">
    ${nodes.map((node, i) => html`${renderOption(host, node, i, nodes.length)}${internals.path.includes(node) ? renderAccordion(host, node.children) : nothing}`)}
  </ul>`;
}

/** Executes isCompact for WarCascadingSelect. */
export function isCompact(host: CascadingSelectHost): boolean {
  if (host.compactMode === 'always') return true;
  if (host.compactMode === 'never') return false;
  return (
    (host.ownerDocument.defaultView?.innerWidth ?? Infinity) < host.breakpoint
  );
}
