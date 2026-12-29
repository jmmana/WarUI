/** The layout: toolbar, rows, name splitter and description panel. */
import { renderLocaleError } from './locale-error.js';
import { handleFilterNews, isFiltering } from './modified-filter.js';
import { handleResolution, renderDiagnostics } from './report-diagnostics.js';
import { formatKeyShortcuts } from './history-keys.js';
import { hasToolbar } from './history-options.js';
import { renderProviderState } from './async-sources.js';
import { renderVariants } from './schema-variants.js';
import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { createRows, type GridRow, type PropertyRow } from './property-rows.js';
import { closeMerge } from './history-merge.js';
import { getState } from './grid-state.js';
import { getRegion } from './binding.js';
import { applyDiscard, applyPending } from './batch.js';
import { renderCategory, renderRow } from './row-render.js';
import { handleKeydown } from './grid-keyboard.js';
import { handleRowsScroll, renderRows } from './virtual-rows.js';
import { renderHelpPanel } from './help-panel.js';
import { handleHelpKey } from './panel-frame.js';
import { renderWithSummary } from './summary-panel.js';
import { renderHistory } from './history-panel.js';
import { handleTip } from './description-tip.js';
import { renderSplitter } from './name-splitter.js';
import { loadOptional, getErrors, type GridContext } from './features/grid.js';
import type * as Toolbar from './features/toolbar.js';
import type * as Diagnostics from './features/diagnostics.js';
import { featureModule } from '../../base/features.js';
import { getGridLabel, renderColumns, updateRowAria } from './aria-rows.js';
import { handleSelection, setSelection } from './selection.js';
import { handleSortAnnouncement } from './sort-announce.js';
import { handleSortModeChange } from './sort-mode.js';
import { handleMovedRow } from './sort-hold.js';
import { handleStateSave, handleStoredState } from './sort-state.js';
import { handleWaitingState } from './view-state.js';
import { emitValidityChanges } from './validity.js';
import { emitResolvedDescriptors } from './resolved.js';
import { applyVisibility, type Seen } from './visibility.js';
import { devWarn } from '../../base/dev-warn.js';

/** The name column width, between 20 and 75 percent. */
export const getClampedWidth = (width: number): number =>
  Math.min(75, Math.max(20, Number.isFinite(width) ? width : 40));

/** Tells the form whether something is invalid. */
function reportValidity(context: GridContext): void {
  const [first] = getErrors(context);
  context.setInvalid(first ? `${first.path.join('.')}: ${first.message}` : '');
}

/** The row that takes the tab stop: the active one, or the first. */
function getActiveRow(
  rows: readonly GridRow[],
  id: string,
): GridRow | undefined {
  return rows.find((row) => row.id === id) ?? rows[0];
}

/** True when the focus lands on the row, or goes into it from outside. */
function isEntering(row: Element, { target, relatedTarget }: FocusEvent) {
  const left = relatedTarget as Node | null;
  return target === row || left === row || !row.contains(left);
}

function setActive(
  context: GridContext,
  rows: readonly GridRow[],
  event: FocusEvent,
): void {
  const from = event.target as Element;
  const row = from.closest<HTMLElement>('[data-row]');
  const state = getState(context.host);
  const found = rows.find((r) => r.id === row?.dataset.row);
  // What `Escape` goes back to, and what outside changes are compared with.
  if (found?.kind !== 'property') state.editing = undefined;
  else if (state.editing?.id !== found.id || isEntering(row!, event)) {
    // Typing from here on is a step of its own, which `Escape` can drop.
    closeMerge(context.host);
    const { past, future } = state;
    state.editing = {
      id: found.id,
      value: found.value,
      past: [...past],
      future: [...future],
    };
    state.seen = undefined;
  }
  if (found) setSelection(context, found);
  if (!row || state.active === row.dataset.row) return;
  state.active = row.dataset.row!;
  context.host.requestUpdate();
}

/** `label`, else what `aria-label` or `aria-labelledby` of the element name. */
function getName(host: GridContext['host']): string {
  const ids = host.getAttribute('aria-labelledby')?.split(/\s+/u) ?? [];
  const root = host.getRootNode() as Document | ShadowRoot;
  const named = ids
    .map((id) => root.getElementById?.(id)?.textContent?.trim())
    .filter(Boolean)
    .join(' ');
  return host.label || named || (host.getAttribute('aria-label') ?? '');
}

const createRowRender =
  (context: GridContext, active: GridRow | undefined) => (row: GridRow) =>
    row.kind === 'category'
      ? renderCategory(context, row, row.id === active?.id)
      : renderRow(context, row, row.id === active?.id);

function renderGrid(
  context: GridContext,
  rows: readonly GridRow[],
  active: GridRow | undefined,
): TemplateResult {
  const { host } = context;
  const { sort, count } = updateRowAria(context, rows);
  const { length } = getState(host).targets;
  return html`<div
    class="scroller"
    ?data-virtual=${host.virtualization}
    @scroll=${(event: Event) => handleRowsScroll(context, event)}
  >
    <div
      class="content"
      style=${styleMap({
        '--_name-width': `${getClampedWidth(host.nameWidth)}%`,
        ...(host.indentSize !== undefined && {
          '--war-property-grid-indent': `${host.indentSize}px`,
        }),
      })}
    >
      <div
        part="grid"
        role="treegrid"
        lang=${context.locale}
        aria-label=${getGridLabel(context, getName(host), length)}
        aria-rowcount=${count}
        aria-keyshortcuts=${formatKeyShortcuts(host) || nothing}
        @input=${(event: Event) => (getState(host).typing = event.composedPath()[0] as HTMLElement)}
        @change=${() => (getState(host).typing = undefined)}
        @focusin=${(event: Event) => {
          setActive(context, rows, event as FocusEvent);
          handleTip(event);
        }}
        @focusout=${handleTip}
        @pointerover=${handleTip}
        @pointerout=${handleTip}
        @keydown=${(event: KeyboardEvent) => {
          handleHelpKey(context, event);
          handleKeydown(context, rows, event);
        }}
      >
        ${renderColumns(context, sort)}
        ${renderRows(context, rows, active, createRowRender(context, active))}
      </div>
      ${rows.length ? renderSplitter(context) : nothing}
    </div>
  </div>`;
}

/** Says how many rows there are after `discovery` changed. */
function emitDiscovery(context: GridContext, count: number): void {
  const state = getState(context.host);
  const next = context.host.discovery ?? null;
  if (state.discovery === next) return;
  // The first one is not news.
  if (state.discovery !== undefined)
    getRegion(context.host).announce(
      context.text('propertyGridFields', { count }),
    );
  state.discovery = next;
}

/** Apply and Discard, while the commit mode is `manual`. */
function renderPending(context: GridContext) {
  if (context.host.commitMode !== 'manual') return nothing;
  const off = !getState(context.host).pending.size;
  return html`<div class="pending">
    <button
      type="button"
      part="apply"
      ?disabled=${off}
      @click=${() => applyPending(context)}
    >
      ${context.text('propertyGridApply')}
    </button>
    <button
      type="button"
      part="discard"
      ?disabled=${off}
      @click=${() => applyDiscard(context)}
    >
      ${context.text('propertyGridDiscard')}
    </button>
  </div>`;
}

/** A schema that cannot be read leaves no rows, only why. */
function renderSchemaError(context: GridContext): TemplateResult {
  return html`<p part="error" role="alert">
      ${context.text('propertyGridD009', { name: '', detail: '' })}
    </p>
    ${renderDiagnostics(context)}`;
}

/** Renders the toolbar, the rows and the description panel. */
export function render(host: unknown, context: GridContext): TemplateResult {
  getState(context.host).context = context;
  if (context.host.bidiIsolation === false)
    context.host.setAttribute('data-bidi', 'off');
  else context.host.removeAttribute('data-bidi');
  try {
    return renderContent(context);
  } catch (error) {
    // A revoked or throwing proxy: nothing can be read.
    const message = String((error as Error).message ?? error);
    devWarn(context.host.localName, message);
    return html`<p part="error" role="alert">
      ${
        message.startsWith('WPG-')
          ? message
          : context.text('propertyGridReadError')
      }
    </p>`;
  }
}

/** Says and saves a new order. */
function handleSortNews(context: GridContext, rows: readonly GridRow[]): void {
  handleSortModeChange(context);
  handleSortAnnouncement(context, rows);
  handleStateSave(context);
}

/** Hides what the rules hide, and keeps the rows of this draw. */
function handleDrawnRows(context: GridContext, rows: GridRow[], seen: Seen) {
  handleFilterNews(context, rows);
  applyVisibility(context, rows, seen);
  getState(context.host).drawn = rows;
}

/** Why there is no row. */
function getEmptyKey(host: GridContext['host']): string {
  if (host.search.trim()) return 'propertyGridNoMatches';
  return isFiltering(host) ? 'propertyGridNoneModified' : 'propertyGridEmpty';
}

function renderContent(context: GridContext): TemplateResult {
  const state = getState(context.host);
  if (handleResolution(context.host).isFailed)
    return renderSchemaError(context);
  handleStoredState(context);
  handleWaitingState(context);
  const seen: Seen = new Map();
  const rows = createRows({ ...context, state, seen });
  handleDrawnRows(context, rows, seen);
  handleSelection(context, rows);
  emitValidityChanges(context, rows);
  if (context.host.inferDescriptors) emitResolvedDescriptors(context);
  const active = getActiveRow(rows, state.active);
  const found = rows.filter(
    (row): row is PropertyRow => row.kind === 'property',
  ).length;
  const toolbar = hasToolbar(context.host)
    ? loadOptional<typeof Toolbar>(context.host, 'toolbar')
    : undefined;
  reportValidity(context);
  emitDiscovery(context, found);
  handleSortNews(context, rows);
  if (context.host.diagnostics?.enabled)
    loadOptional<typeof Diagnostics>(
      context.host,
      'diagnostics',
    )?.handleInspection(context);
  const { diagnostics } = context.host;
  const overlay =
    diagnostics?.enabled && diagnostics.overlay
      ? featureModule<typeof Diagnostics>(context.host, 'diagnostics')
      : undefined;
  const grid = rows.length
    ? renderGrid(context, rows, active)
    : html`<p part="status" role="status">
        ${context.text(getEmptyKey(context.host))}
      </p>`;
  handleMovedRow(context, rows);
  const panel = renderHelpPanel(context, active);
  const beside = context.host.helpPanelPosition === 'right';
  const split = beside ? html`<div class="split">${grid}${panel}</div>` : grid;
  const main = renderWithSummary(context, split);
  return html`${toolbar?.renderToolbar(context, found) ?? nothing}
  ${renderProviderState(context)} ${renderVariants(context)}
  ${renderHistory(context, main)}
  ${renderLocaleError(context.host)}${renderPending(context)}${beside ? nothing : panel}
  ${overlay?.renderOverlay(context) ?? nothing} ${renderDiagnostics(context)}`;
}
