import { html, nothing, svg, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { clamp } from '../../base/variants.js';
import { formatBadgeText, parseBadge } from './fab-badge.js';
import {
  DEFAULT_BADGE_MAX,
  DEFAULT_ELEVATION,
  MAX_ELEVATION,
  MAX_SIZE_PX,
  MIN_SIZE_PX,
  MOVE_SHORTCUTS,
  NO_PLACEMENT,
} from './fab-constants.js';
import { cssom } from './fab-cssom.js';
import type { FabHost } from './fab-host.js';
import { getReferencedText } from './fab-accessibility.js';
import { getShownText } from './fab-i18n.js';
import { openTooltipLater } from './fab-tooltip.js';
import { applyOpenRequest } from './fab-open-state.js';
import { renderList } from './fab-render-actions.js';
import { renderAlternative, renderConfirm, renderUndo } from './fab-render-prompts.js';
import type { FabActions } from './fab-actions-leaf.js';

/** Executes renderProgress for WarFab. */
export function renderProgress(host: FabHost) {
  const indeterminate = host.indeterminate;
  const value =
    typeof host.progress === 'number' && Number.isFinite(host.progress)
      ? clamp(host.progress, 0, 100)
      : undefined;
  if (!indeterminate && value === undefined) return nothing;
  const arc = indeterminate ? 25 : value;
  return html`<svg
    part="progress"
    viewBox="0 0 36 36"
    aria-hidden="true"
    ?data-indeterminate=${indeterminate}
  >
    ${svg`<circle class="track" cx="18" cy="18" r="17" pathLength="100"></circle>
    <circle class="arc" cx="18" cy="18" r="17" pathLength="100"
      stroke-dasharray="${arc} 100"></circle>`}
  </svg>`;
}

/** Executes render for WarFab. */
export function render(host: FabHost) {
  const { label, work, icon, extended, badge, styles, name, open, popup, hasActive, hasContent }: { label: string; work: FabActions; icon: string; extended: boolean; badge: { kind: "dot"; } | { kind: "count"; text: string; } | undefined; styles: Record<string, string>; name: string; open: boolean; popup: { expanded: string; haspopup: string; controls: string; } | undefined; hasActive: boolean; hasContent: boolean; } = resolveFabRenderState(host);
  const tooltip = host.tooltipText;
  const description = host.description;
  const { describedBy, note } = resolveFabDescriptions(host, label, work, description, tooltip);
  const contents = renderFabContents(host, icon, label, extended, work, badge);
  const spinning =
    host.loading || work.pending || host.loading_ === 'pending';
  const busy = String(spinning);
  const shortcuts =
    [host.movable ? MOVE_SHORTCUTS : '', work.ariaShortcut ?? '']
      .filter(Boolean)
      .join(' ') || undefined;
  const blocked = String(host.blocked);
  const base =
    host.href !== undefined
      ? renderFabAnchorBase(host, styles, busy, blocked, name, describedBy, shortcuts, work, extended, open, popup, hasActive, hasContent, spinning, contents)
      : renderFabButtonBase(host, styles, busy, blocked, name, describedBy, shortcuts, work, extended, open, popup, hasActive, hasContent, spinning, contents);
  return renderFabShell(host, open, base, label, note, description, tooltip);
}

/** Resolves the render values the fab needs from the host. */
function resolveFabRenderState(host: FabHost) {
  const open = host.isOpen;
  host.isOpened ||= open;
  const popup = host.hasActions
    ? {
      expanded: String(open),
      haspopup: host.menu ? 'menu' : 'true',
      controls: `${host.uid}-dial`,
    }
    : undefined;
  const label = host.shownLabel;
  const name = host.accessibleName;
  const icon = host.currentContext?.icon ?? host.icon;
  const work = host.work;
  const effective = host.placement?.effective ?? NO_PLACEMENT;
  const extended = (effective.extended ?? host.extended) &&
    !host.placement?.collapsed &&
    !host.isNarrow;
  const badge = parseBadge(
    host.badge,
    clamp(host.badgeMax, 1, 999, DEFAULT_BADGE_MAX)
  );
  const hasActive = host.slotted.has('active-icon') || host.activeIcon !== '';
  const hasContent = host.slotted.has('content');
  const elevation = Math.round(
    clamp(host.elevation, 0, MAX_ELEVATION, DEFAULT_ELEVATION)
  );
  const styles: Record<string, string> = {
    '--war-fab-rest': `var(--war-fab-e${elevation})`,
    '--war-fab-hover': `var(--war-fab-e${Math.min(elevation + 1, MAX_ELEVATION)})`,
    '--war-fab-press': `var(--war-fab-e${Math.max(elevation - 1, 0)})`,
  };
  if (effective.size)
    styles['--war-fab-size'] =
      `${{ sm: 40, md: 56, lg: 96 }[effective.size]}px`;
  if (typeof host.fontScale === 'number' && Number.isFinite(host.fontScale))
    host.style.setProperty(
      '--war-fab-font-scale',
      String(clamp(host.fontScale, 0.75, 2))
    );
  if (typeof host.sizePx === 'number' && Number.isFinite(host.sizePx))
    styles['--war-fab-size'] =
      `${clamp(host.sizePx, MIN_SIZE_PX, MAX_SIZE_PX)}px`;
  return { label, work, icon, extended, badge, styles, name, open, popup, hasActive, hasContent };
}

/** Resolves the screen-reader note and the aria-describedby ids of the fab. */
function resolveFabDescriptions(host: FabHost, label: string, work: FabActions, description: string, tooltip: string) {
  const note = [
    getReferencedText(host, host.describedByIds),
    host.formattedTimestamp,
    host.loading_ === 'failed' ? host.resolveText('failed', { label }) : '',
    work.permission === 'denied'
      ? work.permissionReason || host.resolveText('denied')
      : '',
    work.permission === 'pending' ? host.resolveText('checking') : '',
    work.failed ? host.resolveText(work.failed, { label }) : '',
  ]
    .filter(Boolean)
    .join(' ');
  const describedBy = [
    note ? `${host.uid}-note` : '',
    description ? `${host.uid}-desc` : '',
    host.isTooltipOpen && tooltip && tooltip !== label
      ? `${host.uid}-tip`
      : '',
  ]
    .filter(Boolean)
    .join(' ') || undefined;
  return { describedBy, note };
}

/** Renders the icon, content, label, spinner, badge and progress of the fab. */
function renderFabContents(host: FabHost, icon: string, label: string, extended: boolean, work: FabActions, badge: { kind: "dot"; } | { kind: "count"; text: string; } | undefined) {
  return html`
    <span class="stack">
      <span part="icon"
        ><slot name="icon" @slotchange=${host.handleSlotChange}
          >${icon}</slot
        ></span
      >
      <span part="active-icon"
        ><slot name="active-icon" @slotchange=${host.handleSlotChange}
          >${host.activeIcon}</slot
        ></span
      >
    </span>
    <span part="content"
      ><slot @slotchange=${host.handleSlotChange}></slot
    ></span>
    ${label
      ? html`<span
            part="label"
            dir="auto"
            aria-hidden="true"
            ?data-collapsed=${!extended}
            ><slot name="label">${getShownText(host, label)}</slot></span
          >`
      : nothing}
    ${host.loading || work.pending || host.loading_ === 'pending'
      ? html`<span part="spinner" aria-hidden="true"></span>`
      : nothing}
    ${badge
      ? html`<span
            part="badge"
            aria-hidden="true"
            ?data-dot=${badge.kind === 'dot'}
            >${badge.kind === 'count' ? formatBadgeText(host, badge.text) : nothing}</span
          >`
      : nothing}
    ${renderProgress(host)}
  `;
}

/** Renders the anchor base of the fab. */
function renderFabAnchorBase(host: FabHost, styles: Record<string, string>, busy: string, blocked: string, name: string, describedBy: string | undefined, shortcuts: string | undefined, work: FabActions, extended: boolean, open: boolean, popup: { expanded: string; haspopup: string; controls: string; } | undefined, hasActive: boolean, hasContent: boolean, spinning: boolean, contents: ReturnType<typeof renderFabContents>) {
  return html`<a
          part="base"
          data-testid=${ifDefined(host.testId)}
          ${cssom(styles)}
          href=${ifDefined(host.disabled ? undefined : host.href)}
          target=${ifDefined(host.target)}
          rel=${ifDefined(host.rel ?? (host.target === '_blank' ? 'noopener' : undefined))}
          role=${ifDefined(host.disabled ? 'link' : undefined)}
          tabindex=${ifDefined(host.disabled ? -1 : undefined)}
          aria-busy=${busy}
          aria-disabled=${blocked}
          aria-label=${ifDefined(name || undefined)}
          aria-describedby=${ifDefined(describedBy)}
          aria-keyshortcuts=${ifDefined(shortcuts)}
          ?data-error=${work.failed !== undefined}
          ?data-extended=${extended}
          ?data-active=${host.active || open}
          aria-expanded=${ifDefined(popup?.expanded)}
          aria-haspopup=${ifDefined(popup?.haspopup)}
          aria-controls=${ifDefined(popup?.controls)}
          ?data-morph=${hasActive}
          ?data-content=${hasContent}
          ?data-loading=${spinning}
          @click=${host.handleClick}
          @pointerenter=${host.handlePointerEnter}
          @pointerleave=${host.handlePointerEnd}
          @pointerdown=${host.handlePointerDown}
          @pointerup=${host.handlePointerEnd}
          @pointercancel=${host.handlePointerEnd}
          @focus=${() => host.showOnFocus && openTooltipLater(host, 0)}
          @blur=${host.closeTooltip}
          @keydown=${host.handleKeydown}
          >${contents}</a
        >`;
}

/** Renders the button base of the fab. */
function renderFabButtonBase(host: FabHost, styles: Record<string, string>, busy: string, blocked: string, name: string, describedBy: string | undefined, shortcuts: string | undefined, work: FabActions, extended: boolean, open: boolean, popup: { expanded: string; haspopup: string; controls: string; } | undefined, hasActive: boolean, hasContent: boolean, spinning: boolean, contents: ReturnType<typeof renderFabContents>) {
  return html`<button
          part="base"
          data-testid=${ifDefined(host.testId)}
          type="button"
          ${cssom(styles)}
          ?disabled=${host.disabled}
          aria-busy=${busy}
          aria-disabled=${blocked}
          aria-label=${ifDefined(name || undefined)}
          aria-describedby=${ifDefined(describedBy)}
          aria-keyshortcuts=${ifDefined(shortcuts)}
          ?data-error=${work.failed !== undefined}
          ?data-extended=${extended}
          ?data-active=${host.active || open}
          aria-expanded=${ifDefined(popup?.expanded)}
          aria-haspopup=${ifDefined(popup?.haspopup)}
          aria-controls=${ifDefined(popup?.controls)}
          ?data-morph=${hasActive}
          ?data-content=${hasContent}
          ?data-loading=${spinning}
          @click=${host.handleClick}
          @pointerenter=${host.handlePointerEnter}
          @pointerleave=${host.handlePointerEnd}
          @pointerdown=${host.handlePointerDown}
          @pointerup=${host.handlePointerEnd}
          @pointercancel=${host.handlePointerEnd}
          @focus=${() => host.showOnFocus && openTooltipLater(host, 0)}
          @blur=${host.closeTooltip}
          @keydown=${host.handleKeydown}
        >
          ${contents}
        </button>`;
}

/** Renders the fab base, status regions, action list and screen-reader notes. */
function renderFabShell(host: FabHost, open: boolean, base: TemplateResult, label: string, note: string, description: string, tooltip: string) {
  return html`${host.backdrop && open
      ? html`<div
          part="backdrop"
          aria-hidden="true"
          @click=${() => applyOpenRequest(host, false, 'backdrop')}
        ></div>`
      : nothing}
  ${base}
  ${host.movable
      ? html`<span class="sr-only" role="status" aria-live="polite"
          >${host.announcement}</span
        >`
      : nothing}
  ${host.hasActions && (!host.lazyParts || host.isOpened)
      ? renderList(host, host.items, 0, open, label)
      : nothing}
  ${note ? html`<span class="sr-only" id="${host.uid}-note">${note}</span>` : nothing}
  ${renderConfirm(host)} ${renderUndo(host)} ${renderAlternative(host)}
  ${description
      ? html`<span class="sr-only" id="${host.uid}-desc"
          >${description}</span
        >`
      : nothing}
  ${host.isTooltipOpen && tooltip
      ? html`<span
          part="tooltip"
          role="tooltip"
          dir="auto"
          id="${host.uid}-tip"
          data-placement=${host.tooltipPlacement}
          @pointerleave=${host.closeTooltip}
          ><slot name="tooltip">${getShownText(host, tooltip)}</slot></span
        >`
      : nothing}`;
}
