import type { TransferKey } from './transfer-model.js';
import type { TransferEntry } from './transfer-model.js';
import type { WarTransferList } from './war-transfer-list.js';
import { html, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { type WarTransferListTemplateResult } from './transfer-types.js';
import { type TransferTestIdPart } from './transfer-api-types.js';
import { getCanonKey } from './transfer-value.js';
import { syncEntries, getEntriesFor } from './transfer-entries.js';
import { isRtlList, setFiltersReset } from './transfer-view.js';
import { getVisibleEntries, formatCountText } from './transfer-visible.js';
import { isSelectable, getSideTitle, getTranslation } from './transfer-locale.js';
import { getSideSelection, applyClearSelection, applySelectAll } from './transfer-selection.js';
import { getSelectedMovable } from './transfer-commit.js';
import { applyMoveSelected } from './transfer-move-actions.js';
import { setActiveTab } from './transfer-lifecycle.js';
import { renderErrors } from './transfer-validation-run.js';
import { renderHistory } from './transfer-history-actions.js';
import { getTestId } from './transfer-api-object.js';
import { getIconSlot, getButtonDefinitions } from './transfer-render-parts.js';
import { handleScroll, renderRows } from './transfer-scroll.js';
import { renderGhost, renderMoveButtons } from './transfer-render-controls.js';
import { renderStatus, renderSummary, getCounterText } from './transfer-render-status.js';
import { renderToolbar } from './transfer-render-toolbar.js';
import { renderColumnHeaders, renderGrouped, renderFooter, renderEmpty } from './transfer-render-groups.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Renders the two move buttons of one target list of several. */
function renderBucketButtons(host: WarTransferListHost, side: string, title: string): WarTransferListTemplateResult | typeof nothing {
    const button = (act: string, label: string, off: boolean, spec: { from: string; to: string }, icon: string) => html`<button
              class="button"
              part="button bucket-button"
              type="button"
              data-act=${act}
              aria-label=${label}
              ?disabled=${off}
              @click=${() => void applyMoveSelected(host, spec, 'button')}
            >
              ${icon}
            </button>`;
    return host.multi && side !== 'source'
        ? html`<div class="buttons" part="buttons">
            ${button(`to:${side}`, getTranslation(host, 'moveToTarget', { title }), host.disabled || getSelectedMovable(host, 'source').length === 0, { from: 'source', to: side }, '›')}
            ${button(`from:${side}`, getTranslation(host, 'moveToSource', { title: getSideTitle(host, 'source') }), host.disabled || getSelectedMovable(host, side).length === 0, { from: side, to: 'source' }, '‹')}
          </div>`
        : nothing;
  }

/** Renders the header of one pane. */
function renderPaneHeader(host: WarTransferListHost, side: string, idx: string, title: string, list: TransferEntry[], all: TransferEntry[], sel: TransferKey[]): WarTransferListTemplateResult {
    const src = side === 'source';
    const max = side !== 'source' ? host.maxTargetItems : undefined;
    const selectable = (host.selectAllScope === 'all' ? all : list).filter(
      (e) => isSelectable(host, e),
    );
    const picked = selectable.filter((e) =>
      sel.some((k) => getCanonKey(host, k) === e.canon),
    ).length;
    return html`<div class="header" part="header">
        ${
          host.showSelectAll && host.selectionMode === 'multiple'
            ? html`<input
                type="checkbox"
                class="all"
                data-testid=${getTestId(host, src ? 'select-all-source' : 'select-all-target')}
                part="select-all"
                aria-label=${getTranslation(host, 'selectAll', { title })}
                .checked=${selectable.length > 0 && picked === selectable.length}
                .indeterminate=${picked > 0 && picked < selectable.length}
                ?disabled=${host.disabled || selectable.length === 0}
                @click=${() => (picked === selectable.length ? applyClearSelection(host, side) : applySelectAll(host, side))}
              />`
            : nothing
        }
        <span class="title" part="title" id=${`${idx}-title`}>${title}</span>
        ${host.showCounter ? html`<span class="counter" part="counter">${getCounterText(host, side)}</span>` : nothing}
        ${host.headerTemplate ? html`<span class="header-extra">${host.headerTemplate({ panel: side, checkedCount: sel.length, totalCount: all.length, filteredCount: list.length })}</span>` : nothing}
        ${host.showCounts ? html`<span class="counts" part="counts">${formatCountText(host, side)}</span>` : nothing}
        ${
          host.showSelectionCount
            ? html`<span class="count" part="count"
                >${sel.length}/${all.length}</span
              >`
            : nothing
        }
        ${
          host.showCapacity && max !== undefined
            ? html`<span class="capacity" part="capacity"
                >${getTranslation(host, 'capacity', { count: all.length, max })}</span
              >`
            : nothing
        }
      </div>`;
  }

/** Renders the hint about selected items the filter hides. */
function renderHiddenHint(host: WarTransferListHost, side: string, hidden: number): WarTransferListTemplateResult {
    return html`<div class="hint" part="hint" role="status">
              ${getTranslation(host, 'hiddenSelected', { count: hidden })}
              <button
                type="button"
                class="show-hidden"
                @click=${() => setFiltersReset(host, side)}
              >
                ${getTranslation(host, 'showHidden')}
              </button>
            </div>`;
  }

/** Renders pane. */
export function renderPane(host: WarTransferListHost, side: string): WarTransferListTemplateResult {
    const src = side === 'source';
    const title = getSideTitle(host, side);
    const list = getVisibleEntries(host, side);
    const all = getEntriesFor(host, side);
    const sel = getSideSelection(host)[side] ?? [];
    const hidden = sel.filter(
      (k) => !list.some((e) => e.canon === getCanonKey(host, k)),
    ).length;
    const idx = `${host.idPrefix ?? host.localName}-${side}`;
    const bucketButtons = renderBucketButtons(host, side, title);
    const label = src ? host.sourceLabel : host.targetLabel;
    return html`<section
      class="pane"
      data-testid=${getTestId(host, src ? 'pane-source' : 'pane-target')}
      part=${`pane pane-${side} panel panel-${src ? 'source' : 'target'}`}
      data-side=${side}
      ?data-empty=${getVisibleEntries(host, side).length === 0}
      ?data-drop-target=${host.over?.host === (host as unknown as WarTransferList) && host.over?.side === side}
      dir=${(src ? host.panelDir?.source : host.panelDir?.target) ?? nothing}
    >
      ${renderPaneHeader(host, side, idx, title, list, all, sel)}
      ${renderToolbar(host, side)}
      ${host.showHiddenSelectionHint && hidden > 0 ? renderHiddenHint(host, side, hidden) : nothing}
      <ul
        class="list"
        part="list"
        role=${host.viewMode === 'table' ? 'grid' : 'listbox'}
        aria-multiselectable=${host.selectionMode === 'multiple' ? 'true' : 'false'}
        id=${`${idx}-list`}
        data-testid=${getTestId(host, src ? 'list-source' : 'list-target')}
        aria-label=${label ?? nothing}
        aria-labelledby=${(src ? host.sourceLabelledBy : host.targetLabelledBy) ?? (label ? nothing : `${idx}-title`)}
        aria-busy=${host.isLoadingInternal || host.transferPending ? 'true' : nothing}
        data-virtual=${host.virtualization ? 'true' : nothing}
        style=${cssomStyle({ '--_pane-height': host.virtualization ? `${host.listHeight}px` : undefined })}
        @scroll=${(ev: Event) => handleScroll(host, side, ev.target as HTMLElement)}
      >
        ${renderColumnHeaders(host, side)}${renderStatus(host, side)}${
          host.groupBy
            ? renderGrouped(host, side, list)
            : renderRows(host, side, list)
        }
      </ul>
      ${renderFooter(host, side, sel.length, all.length)}
      ${renderSummary(host, side)}
      ${list.length === 0 ? renderEmpty(host, side, all.length) : nothing}
      ${renderMoveButtons(host, side)} ${bucketButtons}
    </section>`;
  }

/** Renders the move buttons between the lists. */
function renderButtonGroup(host: WarTransferListHost, buttons: ReturnType<typeof getButtonDefinitions>): WarTransferListTemplateResult {
    const pos = host.buttonPosition;
    return html`<div
      class="buttons"
      part="buttons"
      role="group"
      data-position=${pos}
      data-layout=${host.buttonLayout}
    >
      ${buttons.map(
        (b) =>
          html`<button
            class="button"
            part=${`button button-${getIconSlot(host, b.id)} button-${b.id.endsWith('ToSource') ? 'back' : 'forward'}`}
            type="button"
            data-button=${b.id}
            data-mirror=${host.mirrorIcons && host.icons?.[b.id] && isRtlList(host) ? 'true' : nothing}
            data-testid=${host.testIds?.[`button-${b.id}` as TransferTestIdPart] ?? `${host.testIdPrefix ?? 'transfer'}-button-${b.id}`}
            aria-label=${b.label}
            title=${host.showButtonTooltips ? b.label : nothing}
            ?disabled=${b.disabled && !host.focusableWhenDisabled}
            aria-disabled=${b.disabled ? 'true' : 'false'}
            @click=${b.disabled ? undefined : b.run}
          >
            ${
              host.buttonTemplate
                ? host.buttonTemplate({
                    direction: b.id,
                    disabled: b.disabled,
                    count: (
                      getSideSelection(host)[
                        b.id.endsWith('ToSource')
                          ? (host.ids[0] ?? 'target')
                          : 'source'
                      ] ?? []
                    ).length,
                    execute: b.run,
                  })
                : html`<slot name=${`icon-${getIconSlot(host, b.id)}`}
                    ><span class="icon" part="icon">${b.icon}</span></slot
                  >`
            }
          </button>`,
      )}
      ${host.pendingIndicator && host.transferPending ? html`<span class="pending" role="status">${getTranslation(host, 'pending')}</span>` : nothing}
    </div>`;
  }

/** Renders the tabs of the narrow layout. */
function renderTabs(host: WarTransferListHost): WarTransferListTemplateResult {
    return html`<div class="tabs" role="tablist" part="tabs">
              ${['source', ...host.ids.slice(0, 1)].map(
                (id, i) =>
                  html`<button
                    class="tab"
                    role="tab"
                    type="button"
                    data-tab=${i === 0 ? 'source' : 'target'}
                    aria-selected=${(i === 0 ? 'source' : 'target') === host.activeTab ? 'true' : 'false'}
                    @click=${() => setActiveTab(host, i === 0 ? 'source' : 'target')}
                  >
                    ${getSideTitle(host, id)}
                  </button>`,
              )}
            </div>`;
  }

/** Renders transfer list. */
export function renderTransferList(host: WarTransferListHost): WarTransferListTemplateResult {
    syncEntries(host);
    const buttons = host.multi ? [] : getButtonDefinitions(host);
    const pos = host.buttonPosition;
    const group = renderButtonGroup(host, buttons);
    const tabs =
      host.responsive && host.isNarrow && host.collapseMode === 'tabs';
    const stack =
      host.responsive && host.isNarrow && host.collapseMode === 'stack';
    const dir = isRtlList(host) ? 'rtl' : host.dir === 'ltr' ? 'ltr' : undefined;
    return html`<div
      class="root"
      part="root base"
      dir=${dir ?? nothing}
      data-orientation=${stack ? 'vertical' : host.orientation}
      data-button-position=${pos}
      data-density=${host.density}
      data-overflow=${host.itemOverflow ?? host.textOverflow}
      data-label-overflow=${host.labelOverflow}
      data-animation=${host.animation}
      ?data-transferring=${host.transferPending}
      data-hyphenate=${host.hyphenate ? 'true' : nothing}
      data-drop-position=${host.dropIndicatorPosition}
      data-mode=${tabs ? 'tabs' : nothing}
      data-readonly=${host.readOnly ? 'true' : nothing}
      aria-readonly=${host.readOnly ? 'true' : nothing}
    >
      ${renderHistory(host)}${renderErrors(host, 'top')}
      ${tabs ? renderTabs(host) : nothing}
      ${pos === 'top' && !host.multi ? group : nothing}
      ${tabs && host.activeTab === 'target' ? nothing : renderPane(host, 'source')}
      ${pos === 'center' && !host.multi && !tabs ? group : nothing}
      ${tabs && host.activeTab === 'source' ? nothing : host.ids.map((id) => renderPane(host, id))}
      ${pos === 'bottom' && !host.multi ? group : nothing}
      ${[...host.slots].map(([name, render]) => html`<div class="plugin-slot" part="plugin-slot" data-slot=${name}>${render()}</div>`)}
      ${renderErrors(host, 'bottom')} ${renderGhost(host)}
      <div
        class="live"
        part="live"
        data-testid=${getTestId(host, 'live')}
        role=${host.announcementPoliteness === 'assertive' ? 'alert' : 'status'}
        aria-live=${host.announcementPoliteness}
        aria-atomic="true"
      >
        ${host.live}
      </div>
    </div>`;
  }
