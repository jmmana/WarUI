import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { clamp, enumOr } from '../../base/variants.js';
import { CONTEXT_PRESETS } from './divider-contexts.js';
import { LINE_STYLES, INSETS, SPACINGS, parseThickness, parseLength } from './divider-constants.js';
import type { DividerHost } from './divider-host.js';

/** Computes lineStyles for WarDivider. */
export function lineStyles(host: DividerHost): Record<string, string> {
  const vars: Record<string, string> = {};
  const style = enumOr(host.lineStyle, LINE_STYLES, 'solid');
  vars['--war-divider-style'] = style;
  const thickness = host.hairline
    ? `${1 / host.pixelRatio}px`
    : parseThickness(host.thickness);
  if (thickness) vars['--war-divider-size'] = thickness;
  const length = parseLength(host.length);
  if (length) vars['--war-divider-length'] = length;
  const opacity =
    host.opacity === undefined || host.opacity === ''
      ? NaN
      : Number(host.opacity);
  if (Number.isFinite(opacity))
    vars['--war-divider-opacity'] = String(clamp(opacity, 0, 1));
  return vars;
}

/** Executes render for WarDivider. */
export function render(host: DividerHost) {
  return html`${host.renderDivider()}${host.renderDescription()}`;
}

/** Writes the gap, inset, label-offset and max-lines custom properties on the host. */
function applyDividerSpacing(host: DividerHost): void {
  const spacing = enumOr(host.spacing, SPACINGS, 'none');
  const inset = enumOr(host.inset, INSETS, 'none');
  const contextSpacing = host.resolvedContext
    ? CONTEXT_PRESETS[host.resolvedContext].spacing
    : undefined;
  const gap =
    spacing !== 'none'
      ? `var(--war-space-${spacing})`
      : contextSpacing
        ? `var(--war-space-${contextSpacing})`
        : '0';
  const hostVars: Record<string, string> = { '--war-divider-gap': gap };
  if (inset !== 'none') {
    hostVars['--war-divider-inset-start'] = 'var(--war-space-xl)';
    if (inset === 'both')
      hostVars['--war-divider-inset-end'] = 'var(--war-space-xl)';
  }
  for (const [name, value] of Object.entries(hostVars))
    host.style?.setProperty(name, value);
  if (inset === 'none') {
    host.style?.removeProperty('--war-divider-inset-start');
    host.style?.removeProperty('--war-divider-inset-end');
  } else if (inset === 'start') {
    host.style?.removeProperty('--war-divider-inset-end');
  }
  const offset = enumOr(host.labelOffset, SPACINGS, undefined);
  if (offset && offset !== 'none')
    host.style?.setProperty(
      '--war-divider-label-offset',
      `var(--war-space-${offset})`,
    );
  else host.style?.removeProperty('--war-divider-label-offset');
  const lines = clamp(Number(host.maxLines), 1, 6, 0);
  if (host.maxLines && Number.isFinite(Number(host.maxLines)))
    host.style?.setProperty('--war-divider-max-lines', String(lines));
  else host.style?.removeProperty('--war-divider-max-lines');
}

/** Renders the inner label parts: icon, tooltip slot, text and the action slot with its button. */
function renderLabelInner(host: DividerHost) {
  const text = host.labelText;
  return html`<span part="icon"><slot name="icon"></slot></span
    ><slot name="tooltip" hidden @slotchange=${host.onTooltip}></slot
    ><span
      part="text"
      class="text"
      dir=${host.getAttribute('dir') === 'auto' ? 'auto' : host.resolvedDirection}
      style=${styleMap({ writingMode: host.writingMode || '', lineHeight: host.needsTallLineHeight ? '1.7' : '' })}
      title=${host.tooltip || text || nothing}
      aria-label=${host.pseudoLocale && host.pseudoLocale !== 'off' ? text : nothing}
      >${host.pseudoText(text)}<slot @slotchange=${host.onSlot}></slot></span
    ><slot name="action"
      >${
        host.action
          ? html`<button
              part="action"
              class="action"
              type="button"
              aria-describedby=${host.tooltip ? 'tooltip' : nothing}
              @click=${host.activate}
            >
              ${host.action}
            </button>`
          : nothing
      }</slot
    >`;
}

/** Renders the label row: the (collapsible) text, its tooltip and the optional heading role. */
function renderLabelRow(host: DividerHost) {
  const level = enumOr(
    host.heading,
    ['1', '2', '3', '4', '5', '6'] as const,
    undefined,
  );
  const inner = renderLabelInner(host);
  const content = host.collapsible
    ? html`<button
        part="toggle"
        data-testid=${host.testHooks ? 'divider-toggle' : nothing}
        class="toggle"
        type="button"
        aria-expanded=${String(host.expanded)}
        aria-describedby=${host.tooltip ? 'tooltip' : nothing}
        @click=${host.onToggle}
      >
        <span class="chevron" aria-hidden="true">▾</span>${inner}
      </button>`
    : inner;
  const tip = host.tooltip
    ? html`<span
        part="tooltip"
        id="tooltip"
        role="tooltip"
        ?hidden=${!host.tooltipOpen}
        >${host.tooltip}</span
      >`
    : nothing;
  return html`<div
    part="label"
    data-testid=${host.testHooks ? 'divider-label' : nothing}
    role=${level ? 'heading' : nothing}
    aria-level=${level ?? nothing}
    @keydown=${host.onKeydown}
    @mouseenter=${host.onPointerEnter}
    @mouseleave=${host.onPointerLeave}
    @focusin=${host.onFocusIn}
    @focusout=${host.onFocusOut}
  >
    ${content}${tip}
  </div>`;
}

/** Renders the divider as a list of labelled items, each between two lines. */
function renderItemList(
  host: DividerHost,
  items: DividerHost['visibleItems'],
  line: unknown,
  status: unknown,
) {
  return html`${status}${items.map((entry, index) => {
    return html`<div
      part="item"
      role="listitem"
      aria-posinset=${index + 1}
      aria-setsize=${items.length}
      aria-label=${entry.label || `Divider ${index + 1}`}
      data-tone=${entry.tone ?? nothing}
    >
      ${line}${
        entry.label
          ? html`<span part="label" aria-hidden="true">${entry.label}</span
              >${line}`
          : nothing
      }
    </div>`;
  })}`;
}

/** Executes renderDivider for WarDivider. */
export function renderDivider(host: DividerHost) {
  applyDividerSpacing(host);
  const line = html`<div
    part="line"
    data-testid=${host.testHooks ? 'divider-line' : nothing}
    style=${styleMap(host.lineStyles)}
  ></div>`;
  const items = host.visibleItems;
  const status = host.renderStatus();
  if (items.length > 0) return renderItemList(host, items, line, status);
  if (status !== nothing) return html`${line}${status}`;
  if (!host.labelled) return line;
  return html`${line}${renderLabelRow(host)}${line}`;
}

/** Collects the status sentences for loading, empty, invalid, partial and limited data. */
function getStatusParts(host: DividerHost): string[] {
  const data = host.dataState;
  const limit = host.limitInfo;
  const parts: string[] = [];
  if (host.providing || data.state === 'loading')
    parts.push(host.formatMessage('dividerLoadingData'));
  else if (data.state === 'empty')
    parts.push(
      host.emptyContent || host.formatMessage('dividerEmpty'),
      host.formatMessage('dividerNextEmpty'),
    );
  else if (data.state === 'invalid')
    parts.push(
      host.formatMessage('dividerInvalid'),
      host.formatMessage('dividerNextInvalid'),
    );
  else if (data.state === 'partial')
    parts.push(host.formatMessage('dividerPartial', { count: data.invalid }));
  if (limit.hidden > 0 && !(host.lazyParts && !host.partsReady))
    parts.push(
      host.formatMessage('dividerSummary', {
        shown: limit.shown,
        total: limit.total,
        hidden: limit.hidden,
      }),
      limit.accuracy,
    );
  return parts;
}

/** Executes renderStatus for WarDivider. */
export function renderStatus(host: DividerHost) {
  const hooks = host.testHooks;
  if (host.failure !== undefined)
    return html`<div
      part="error"
      role="alert"
      data-testid=${hooks ? 'divider-error' : nothing}
    >
      <span>${host.formatMessage('dividerError')}</span>
      <button
        part="retry"
        type="button"
        data-testid=${hooks ? 'divider-retry' : nothing}
        @click=${() => void host.retry()}
      >
        ${host.formatMessage('dividerRetry')}
      </button>
    </div>`;
  const parts = getStatusParts(host);
  if (!parts.length) return nothing;
  return html`<div
    part="state"
    role="status"
    data-state-kind=${host.dataState.state}
    data-testid=${hooks ? 'divider-state' : nothing}
  >
    ${parts.join(' ')}
  </div>`;
}

/** Executes renderDescription for WarDivider. */
export function renderDescription(host: DividerHost) {
  const mode = host.resolvedTextAlternative;
  if (mode === 'none' || host.decorative) return nothing;
  return html`<span
    part="description"
    id="description"
    class=${mode === 'sr-only' ? 'sr-only' : 'visible'}
    >${host.describe()}</span
  >`;
}
