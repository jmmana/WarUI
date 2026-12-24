import type { DataViewHost } from './data-view-host.js';
import type {
  WarDataViewTemplateResult,
  WarDataViewData,
  WarDataViewKey,
  WarDataViewItem,
} from './types.js';
import { html, nothing } from 'lit';
import { dataViewFeatures as F } from './features.js';
import { getColumnsToDraw } from './data-view-local-mutations.js';
import { styleMap } from 'lit/directives/style-map.js';
import { repeat } from 'lit/directives/repeat.js';
import { computeWindow } from './data-view-virtual-groups-detail.js';
import {
  layoutSwitcherTemplate,
  handleStripScrolled,
} from './data-view-masonry-strip-index.js';
import { remoteModule, remoteLoaded } from './data-view-remote-mutations.js';
import { handleRemoteLoad } from './data-view-remote-load.js';
import { localGroupsTemplate } from './data-view-row-rendering.js';
import { applySelectionCall } from './data-view-selection-calls.js';
import {
  searchTemplate,
  loadingResult,
  emptyTemplateResult,
  showEmpty,
  facetPanel,
} from './data-view-facets-search-layout.js';
import { sortTemplate } from './data-view-sort-data-state.js';
import {
  toolbarTemplate,
  getSlotWrapper,
  errorContext,
} from './data-view-slots-filter-expression.js';
import {
  chipsTemplate,
  presetsTemplate,
} from './data-view-presets-query-state.js';

/** Executes render for WarDataView. */
export function render(host: DataViewHost): WarDataViewTemplateResult {
  const flat = host.visible();
  const shown = host.virtual ? computeWindow(host, flat) : flat;
  const busy = host.state === 'loading' || host.state === 'refreshing';
  // Read before the rows: with virtual columns this drops rows built with other columns.
  const drawn = getColumnsToDraw(host);
  const showRows =
    host.state === 'loaded' ||
    host.state === 'refreshing' ||
    (host.state === 'error' &&
      (host.keepDataOnError || host.errorMode === 'inline'));
  return html`${toolbarTemplate(host, 'top')}${F.renderPager?.(host as never, 'top')}${F.renderSelectionBar?.(host)}${host.editing ? html`${F.renderEditorForm?.(host)}${F.renderDeleteDialog?.(host)}` : nothing}${layoutSwitcherTemplate(host)}${searchTemplate(host)}${presetsTemplate(host)}${facetPanel(host)}${F.renderGroupPanel?.(host)}${F.renderIndexBar?.(host)}${chipsTemplate(host)}${sortTemplate(host)}${getSlotWrapper(host, 'Header', host.slots?.header ?? host.headerTemplate)}
    <div
      role="grid"
      data-war-container
      aria-label="Data view"
      aria-rowcount=${host.itemCount + (host.columns.length ? 1 : 0)}
      aria-colcount=${host.layout === 'table' && host.rowColumns.length ? host.shownColumns().length : host.columns.length || 1}
      aria-busy=${String(busy)}
    >
      ${host.layout === 'table' && host.rowColumns.length && host.showRowHeader && !host.isStacked() ? html`<div role="row">${drawn.map(({ column }) => html`<div role="columnheader" part="header-cell" data-field=${column.field} data-align=${column.align ?? 'start'}>${column.header ?? column.field}</div>`)}</div>` : nothing}
      ${host.columns.length ? html`<div role="row">${host.columns.map((column) => html`<div role="columnheader" part="header-cell" data-field=${column.field}>${column.label ?? column.field}</div>`)}</div>` : nothing}
      ${host.state === 'loading' && host.loadingShown ? loadingResult(host) : nothing}
      ${host.state === 'refreshing' ? html`<div aria-hidden="true">${host.safeTemplate(host.refreshIndicator)}</div>` : nothing}
      ${host.attempt > 1 ? html`<div role="status">Retrying, attempt ${host.attempt} of ${Math.max(1, host.retryPolicy.maxAttempts)}</div>` : nothing}
      ${showEmpty(host) ? emptyTemplateResult(host) : nothing}
      ${applyRenderForRender(host)} ${applyRender(showRows, host, shown)}
    </div>
    ${applyRenderOfRenderEarly(host)}
    ${getSlotWrapper(host, 'Footer', host.slots?.footer ?? host.footerTemplate)}
    ${F.renderPager?.(host as never, 'bottom')}${F.renderStates?.(host as never)}${toolbarTemplate(host, 'bottom')}
    <div role="status" aria-live="polite">${host.announcement}</div>`;
}
/** Applies render of render early for render. */
function applyRenderOfRenderEarly(host: DataViewHost) {
  return host.layout === 'strip' &&
    host.showStripControls &&
    !(host.stripAtStart && host.stripAtEnd)
    ? html`<div role="region" aria-label="Strip controls" part="strip-controls">
        <button
          type="button"
          aria-label="Previous"
          ?disabled=${host.stripAtStart}
          @click=${() => host.stripPage(-1)}
        >
          Previous
        </button>
        <button
          type="button"
          aria-label="Next"
          ?disabled=${host.stripAtEnd}
          @click=${() => host.stripPage(1)}
        >
          Next
        </button>
      </div>`
    : nothing;
}

/** Applies render for render for render. */
function applyRenderForRender(host: DataViewHost) {
  return host.state === 'error' && host.failure
    ? html`<div
        role=${host.rows.length ? 'status' : 'alert'}
        part="error"
        data-partial=${String(host.rows.length > 0)}
      >
        ${
          host.errorTemplate
            ? host.safeTemplate(() =>
                host.errorTemplate!(
                  host.failure!,
                  () => {
                    void host.retry();
                  },
                  errorContext(host),
                ),
              )
            : html`${host.failure.message}<button
                  @click=${() => {
                    void host.retry();
                  }}
                >
                  Retry
                </button>`
        }
      </div>`
    : nothing;
}

/** Renders remote groups, loading their code first when needed. */
function renderRemoteGroups(host: DataViewHost) {
  const remote = remoteLoaded(host);
  if (remote) return remote.renderGroupRows(host);
  if (host.state !== 'error')
    void handleRemoteLoad(host, host.lastQuery, () => {
      host.loadQueued = false;
      host.requestUpdate();
    });
  return nothing;
}

/** Applies render for render. */
function applyRender(
  showRows: boolean,
  host: DataViewHost,
  shown: [WarDataViewKey, WarDataViewItem][],
) {
  return showRows && host.grouped
    ? renderRemoteGroups(host)
    : showRows
      ? html`<div
          class="items"
          part="items"
          role="presentation"
          style=${styleMap(
            host.virtual
              ? {
                  'padding-block-start': `${host.virtualWindow.before}px`,
                  'padding-block-end': `${host.virtualWindow.after}px`,
                }
              : {},
          )}
          @scroll=${host.layout === 'strip' ? () => handleStripScrolled(host) : nothing}
        >
          ${renderGroupsOrRows(host, shown)}
        </div>`
      : (F.renderLazyGroups?.(host as never) ?? nothing);
}

/** Renders the groups, or plain rows without the grouping code (failed download, server render). */
function renderGroupsOrRows(
  host: DataViewHost,
  shown: [WarDataViewKey, WarDataViewItem][],
) {
  const groups =
    host.groupBy && !host.grouped ? localGroupsTemplate(host) : nothing;
  if ((groups as unknown) !== nothing) return groups;
  return repeat(
    shown,
    ([key]) => key,
    ([key, item], at) =>
      host.rowTemplate(
        key,
        item,
        host.virtual
          ? (host.virtualWindow.indexAt?.(at) ?? at + host.virtualWindow.start)
          : at,
        shown[at - 1]?.[1],
      ),
  );
}

/** Updates data on WarDataView. */
export function setData(host: DataViewHost, value: WarDataViewData): void {
  const old = host.source;
  host.detachSource();
  host.source = value;
  if (value instanceof Promise) void value.catch(() => undefined);
  if (value != null && !Array.isArray(value))
    void remoteModule(host).catch(() => undefined);
  if (value === undefined) {
    host.rows = [];
    host.keyed.clear();
    host.rowCache.clear();
    host.setLoadState('idle', 'unbound');
    host.onDataChange?.(0);
  } else if (value === null || Array.isArray(value))
    host.accept(value ?? [], 'assignment');
  else {
    host.setLoadState('idle', 'source');
    if (host.isConnected && host.autoLoad) void host.load();
  }
  host.requestUpdate('data', old);
}
/** Updates anchorKey on WarDataView. */
export function setAnchorKey(
  host: DataViewHost,
  key: WarDataViewKey | undefined,
): void {
  applySelectionCall(host, () => F.setAnchorKey?.(host, key), undefined);
}
