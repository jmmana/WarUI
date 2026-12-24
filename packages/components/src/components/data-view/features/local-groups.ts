import type { WarDataView } from "../war-data-view.js";
import { css, html, nothing } from 'lit';
import type { WarDataViewGroupHeaderTemplate, WarDataViewTemplateResult } from '../types.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarDataViewItem, WarDataViewKey, WarDataViewGroupContext } from '../types.js';
import { dataViewFeatures as F, registerDataViewFeatures } from '../features.js';
import { attachAggregates, grandTotalText } from '../groupaggs.js';
import { groupKeyOf, isGroupCollapsed, isGroupToggleEvent, setGroupsExpanded } from '../groupexpand.js';
import { sectionGapFor, sectionStyle } from '../groupgrid.js';
import { flattenGroups, groupTreeFor, groupsSignature, listGroups } from '../grouping-cache.js';
import { stickyFor, watchPinnedGroup } from '../groupsticky.js';
import { syncSearchGroups } from '../groupsearch.js';
import { computeGroupTree, emitGroups, getGroups, getLocalGroups, setGroups, toggleLocalGroup } from '../groupquery.js';
import { persistExpansion } from '../groupstore.js';
import { renderGroupPanel } from '../grouppanel.js';
import { renderIndexBar } from '../groupindex.js';
import { exportGroupedView } from '../groupexport.js';
import { exportAllGroups } from '../groupserver-export.js';
import { renderDetail } from '../groupdetail.js';
import { renderTreeToggle } from '../grouptree-expansion.js';
import { loadChildren } from '../grouplazy.js';
import { renderLazyGroups } from '../groupserver-render.js';
import { virtualGroupWindow } from '../groupvirtual-window.js';
import { renderVirtualGroups } from '../groupvirtual-render.js';

/** A group header that stays at the top; only this feature marks one. */
export const styles = css`
  [part='group-header'][data-sticky='true'] {
    position: sticky;
    inset-block-start: 0;
    z-index: var(--war-data-view-sticky-z, 1);
    background: var(--war-data-view-group-header-bg, Canvas);
  }
`;

/**
 * One value of every module of the tree, detail, server-group, panel, index,
 * persistence, export and virtualization code: each registers itself as it
 * evaluates, and being named here keeps it in a bundle.
 */
export const hierarchyParts = [
  persistExpansion,
  renderGroupPanel,
  renderIndexBar,
  exportGroupedView,
  exportAllGroups,
  renderDetail,
  renderTreeToggle,
  loadChildren,
  renderLazyGroups,
  virtualGroupWindow,
] as const;

// Registered by name, so the grouping code travels with this chunk in every
// build: a bundler drops a bare import of a module listed as free of side effects.
registerDataViewFeatures({
  attachAggregates,
  computeGroupTree,
  emitGroups,
  getGroups,
  getLocalGroups,
  setGroups,
  toggleLocalGroup,
  flattenGroups,
  grandTotalText,
  groupKeyOf,
  groupTreeFor,
  groupsSignature,
  isGroupCollapsed,
  isGroupToggleEvent,
  listGroups,
  sectionGapFor,
  sectionStyle,
  setGroupsExpanded,
  stickyFor,
  syncSearchGroups,
  watchPinnedGroup,
});

type LocalGroup = WarDataView['localGroups'][number];
type GroupParts = ReturnType<typeof computeEntries>;

/** The heading row of one group. */
function renderGroupHeader(host: WarDataView, group: LocalGroup, parts: GroupParts): WarDataViewTemplateResult {
  const { level, headerClass, sticky, template, id, position } = parts;
  return html`<div
    role="heading"
    aria-level=${level + 3}
    part="group-header"
    class=${headerClass(group)}
    data-key=${group.key}
    data-sticky=${String(sticky.on)}
    style=${styleMap(sticky.on ? { 'inset-block-start': sticky.top } : {})}
  >
    ${F.renderGroupCheckbox?.(host as never, group as never)}${
      applyRenderOfRenderLate(template, id, group, host, position)
    }
  </div>`;
}

/** The body region of one expanded group, numbering rows from the counter. */
function renderGroupBody(host: WarDataView, group: LocalGroup, parts: GroupParts, counter: { index: number }): WarDataViewTemplateResult {
  const { id, entries } = parts;
  return html`<div
    role="group"
    id="${id}-region"
    aria-labelledby="${id}-header"
    style=${styleMap(F.sectionStyle?.(group, host.groupOptions) ?? {})}
  >
    ${applyRenderOfRenderTail(group, host)}
    ${entries.map(([key, item], at) =>
      host.rowTemplate(key, item, counter.index++, entries[at - 1]?.[1]),
    )}
  </div>`;
}

/** The window of rows of a `virtualize` list, with the grand total below. */
function renderWindow(host: WarDataView): WarDataViewTemplateResult {
  const header = (group: LocalGroup, at: number): unknown =>
    renderGroupHeader(host, group, computeEntries(group, host, at));
  return html`${renderVirtualGroups(host, header)}${applyRenderOfRenderMain(host)}`;
}

/** Draws the grouped rows, as a window of them with `virtualize`. */
export function render(host: WarDataView): WarDataViewTemplateResult {
  if (host.virtualize) return renderWindow(host);
  const counter = { index: 0 };
  return html`${host.localGroups.map((group, g) => {
    const parts = computeEntries(group, host, g);
    const { level, position } = parts;
    return html`<div
      role="presentation"
      part="group"
      data-level=${level}
      style=${applyStyleMap(level, host)}
    >
      ${renderGroupHeader(host, group, parts)}
      ${group.collapsed ? nothing : renderGroupBody(host, group, parts, counter)}
      ${
        group.summaryText && position !== 'header' && !group.collapsed
          ? html`<div part="group-footer">${group.summaryText}</div>`
          : nothing
      }
      ${
        applyRenderOfRenderRest(host, group)
      }
    </div>`;
  })}${
    applyRenderOfRenderMain(host)
  }`;
}

/** Applies render of render tail for render. */
function applyRenderOfRenderTail(group: WarDataViewGroupContext, host: WarDataView) {
  return group.count === 0 && host.groupOptions?.emptyGroupMessage
    ? html`<div part="group-empty">
                      ${host.groupOptions.emptyGroupMessage}
                    </div>`
    : nothing;
}

/** Applies style map for render. */
function applyStyleMap(level: number, host: WarDataView) {
  return styleMap({
    'padding-inline-start': `${level * host.groupIndent}px`,
    '--war-data-view-section-spacing': F.sectionGapFor?.(host.groupOptions) ?? '0px',
  });
}

/** Applies render of render rest for render. */
function applyRenderOfRenderRest(host: WarDataView, group: WarDataViewGroupContext) {
  return host.groupOptions?.groupFooterTemplate && !group.collapsed
    ? html`<div part="group-footer">
              ${host.safeTemplate(() => host.groupOptions!.groupFooterTemplate!(group)
    )}
            </div>`
    : nothing;
}

/** Applies render of render main for render. */
function applyRenderOfRenderMain(host: WarDataView) {
  return host.groupOptions?.grandTotal
    ? html`<div part="grand-total">
          ${F.grandTotalText?.(
      host.visible().map(([, item]) => item),
      host.groupOptions
    )}
        </div>`
    : nothing;
}

/** Computes entries for render. */
function computeEntries(group: WarDataViewGroupContext, host: WarDataView, g: number) {
  const entries = (
    group as unknown as {
      entries: [WarDataViewKey, WarDataViewItem][];
    }
  ).entries;
  const template = host.layoutGroupHeaderTemplates?.[host.layout] ??
    host.groupHeaderTemplate;
  const id = `group-${g}`;
  const headerClass = (g: WarDataViewGroupContext): string => {
    const extra = host.groupOptions?.groupHeaderClass;
    return (typeof extra === 'function' ? extra(g) : extra) ?? '';
  };
  const level = group.level ?? 0;
  const position = host.groupOptions?.groupSummaryPosition ?? 'header';
  const sticky = F.stickyFor?.(host.stickyGroupHeaders, level) ?? {
    on: host.stickyGroupHeaders === true,
    top: '0px',
  };
  return { level, headerClass, sticky, template, id, position, entries };
}

/** Applies render of render late for render. */
function applyRenderOfRenderLate(template: WarDataViewGroupHeaderTemplate | undefined, id: string, group: WarDataViewGroupContext, host: WarDataView, position: string) {
  return template
    ? html`<div
                role="button"
                tabindex="0"
                id="${id}-header"
                aria-setsize=${group.siblings ?? nothing}
                aria-posinset=${group.position ?? nothing}
                aria-expanded=${String(!group.collapsed)}
                aria-controls="${id}-region"
                @click=${(event: Event) => F.isGroupToggleEvent?.(event) !== false && group.toggle()}
                @keydown=${(event: KeyboardEvent) => {
        if (event.target === event.currentTarget &&
          (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          group.toggle();
        }
      } }
              >
                ${host.safeTemplate(() => template(group))}
              </div>`
    : html`<button
                type="button"
                id="${id}-header"
                aria-setsize=${group.siblings ?? nothing}
                aria-posinset=${group.position ?? nothing}
                aria-expanded=${String(!group.collapsed)}
                aria-controls="${id}-region"
                @click=${() => group.toggle()}
              >
                ${group.label}${group.countText ? ` ${group.countText}` : ''}${group.summaryText && position !== 'footer' ? ` — ${group.summaryText}` : ''}
              </button>`;
}
