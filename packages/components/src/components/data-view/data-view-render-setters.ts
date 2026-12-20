import type { DataViewHost } from './data-view-host.js';
import type {
  WarDataViewTemplateResult,
  WarDataViewData,
  WarDataViewKey,
  WarDataViewItem,
} from './types.js';
import { html, nothing } from 'lit';
import { dataViewFeatures as F } from './features.js';
import { styleMap } from 'lit/directives/style-map.js';
import { repeat } from 'lit/directives/repeat.js';
import { key } from './data-view-masonry-strip-index.js';

/** Executes render for WarDataView. */
export function render(host: DataViewHost): WarDataViewTemplateResult {
  const flat = host.visible();
  const shown = host.virtual ? host.computeWindow(flat) : flat;
  const busy = host.state === 'loading' || host.state === 'refreshing';
  const showRows =
    host.state === 'loaded' ||
    host.state === 'refreshing' ||
    (host.state === 'error' &&
      (host.keepDataOnError || host.errorMode === 'inline'));
  return html`${host.toolbarTemplate('top')}${F.renderPager?.(host as never, 'top')}${F.renderSelectionBar?.(host as never)}${host.editing ? html`${F.renderEditorForm?.(host)}${F.renderDeleteDialog?.(host as never)}` : nothing}${host.layoutSwitcherTemplate()}${host.searchTemplate()}${host.presetsTemplate()}${host.facetPanel()}${F.renderGroupPanel?.(host as never)}${F.renderIndexBar?.(host as never)}${host.chipsTemplate()}${host.sortTemplate()}${host.slotWrapper('Header', host.slots?.header ?? host.headerTemplate)}
    <div
      role="grid"
      data-war-container
      aria-label="Data view"
      aria-rowcount=${host.itemCount + (host.columns.length ? 1 : 0)}
      aria-colcount=${host.layout === 'table' && host.rowColumns.length ? host.shownColumns().length : host.columns.length || 1}
      aria-busy=${String(busy)}
    >
      ${host.layout === 'table' && host.rowColumns.length && host.showRowHeader && !host.isStacked() ? html`<div role="row">${host.shownColumns().map((column) => html`<div role="columnheader" data-field=${column.field} data-align=${column.align ?? 'start'}>${column.header ?? column.field}</div>`)}</div>` : nothing}
      ${host.columns.length ? html`<div role="row">${host.columns.map((column) => html`<div role="columnheader" data-field=${column.field}>${column.label ?? column.field}</div>`)}</div>` : nothing}
      ${host.state === 'loading' && host.loadingShown ? host.loadingResult() : nothing}
      ${host.state === 'refreshing' ? html`<div aria-hidden="true">${host.safeTemplate(host.refreshIndicator)}</div>` : nothing}
      ${host.attempt > 1 ? html`<div role="status">Retrying, attempt ${host.attempt} of ${Math.max(1, host.retryPolicy.maxAttempts)}</div>` : nothing}
      ${host.showEmpty ? host.emptyTemplateResult() : nothing}
      ${
        applyRenderForRender(host)
      }
      ${
        applyRender(showRows, host, shown)
      }
    </div>
    ${
      applyRenderOfRenderEarly(host)
    }
    ${host.slotWrapper('Footer', host.slots?.footer ?? host.footerTemplate)}
    ${F.renderPager?.(host as never, 'bottom')}${F.renderStates?.(host as never)}${host.toolbarTemplate('bottom')}
    <div role="status" aria-live="polite">${host.announcement}</div>`;
}
/** Applies render of render early for render. */
function applyRenderOfRenderEarly(host: DataViewHost): any {
  return host.layout === 'strip' &&
    host.showStripControls &&
    !(host.stripAtStart && host.stripAtEnd)
    ? html`<div
            role="region"
            aria-label="Strip controls"
            part="strip-controls"
          >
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
function applyRenderForRender(host: DataViewHost): any {
  return host.state === 'error' && host.failure
    ? html`<div
              role=${host.rows.length ? 'status' : 'alert'}
              part="error"
              data-partial=${String(host.rows.length > 0)}
            >
              ${host.errorTemplate
        ? host.safeTemplate(() => host.errorTemplate!(
          host.failure!,
          () => {
            void host.retry();
          },
          host.errorContext()
        )
        )
        : html`${host.failure.message}<button
                        @click=${() => {
            void host.retry();
          } }
                      >
                        Retry
                      </button>`}
            </div>`
    : nothing;
}

/** Applies render for render. */
function applyRender(showRows: boolean, host: DataViewHost, shown: [WarDataViewKey, WarDataViewItem][]): any {
  return showRows && host.grouped
    ? host.groupRows()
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
          : {}
      )}
                @scroll=${host.layout === 'strip' ? () => host.stripScrolled() : nothing}
              >
                ${host.groupBy && !host.grouped
          ? host.localGroupsTemplate()
          : repeat(
            shown,
            ([key]) => key,
            ([key, item], at) => host.rowTemplate(
              key,
              item,
              at + (host.virtual ? host.virtualWindow.start : 0),
              shown[at - 1]?.[1]
            )
          )}
              </div>`
      : nothing;
}

/** Updates data on WarDataView. */
export function setData(host: DataViewHost, value: WarDataViewData): void {
  const old = host.source;
  host.detachSource();
  host.source = value;
  if (value instanceof Promise) void value.catch(() => undefined);
  if (value != null && !Array.isArray(value))
    void host.remoteModule().catch(() => undefined);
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
  F.setAnchorKey?.(host, key);
}
