import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { clamp } from '../../base/variants.js';
import { parseBadge } from './fab-badge.js';
import { DEFAULT_BADGE_MAX, DEFAULT_STAGGER_MS, MAX_STAGGER_MS } from './fab-constants.js';
import { cssom } from './fab-cssom.js';
import { directionAngle, parseLabelMode, radialOffsets } from './fab-dial.js';
import type { WarFabActionItem, PhysicalDirection } from './fab-dial.js';
import type { FabHost } from './fab-host.js';
import { fabPaletteColor } from './fab-theme.js';
import { getShownText } from './fab-i18n.js';

/** Executes renderItem for WarFab. */
export function renderItem(host: FabHost, item: WarFabActionItem, index: number, level: number, mode: string, style: Record<string, string>, size: number,): TemplateResult {
  const base = `${host.uid}-${level}-${index}`;
  const badge = parseBadge(item.badge, DEFAULT_BADGE_MAX);
  const group = item.children.length > 0;
  const expanded = group && host.path[level] === item.id;
  const description = resolveItemDescription(item, badge);
  const color = fabPaletteColor(host.palette, index);
  const describedBy = resolveItemDescribedBy(description, base, item);
  return html`<div class="item" ${cssom(style)}>
    ${renderItemLabel(mode, host, item)}
    <button
      part="action"
      type="button"
      role=${host.menu ? 'menuitem' : nothing}
      tabindex=${ifDefined(host.menu ? -1 : undefined)}
      data-action
      data-id=${item.id}
      data-testid=${ifDefined(host.testId ? `${host.testId}-${item.id}` : undefined)}
      data-level=${level}
      ${cssom(
        resolveItemColorStyle(color),
      )}
      aria-posinset=${ifDefined(host.menu ? index + 1 : undefined)}
      aria-setsize=${ifDefined(host.menu ? size : undefined)}
      aria-label=${item.label}
      aria-disabled=${String(item.disabled)}
      aria-haspopup=${ifDefined(group ? (host.menu ? 'menu' : 'true') : undefined)}
      aria-expanded=${ifDefined(group ? String(expanded) : undefined)}
      aria-keyshortcuts=${ifDefined(item.shortcut || undefined)}
      aria-describedby=${ifDefined(describedBy)}
      @click=${(event: MouseEvent) =>
        host.handleActionClick(item, level, event)}
    >
      <span part="action-icon" aria-hidden="true"
        >${item.icon || item.label.slice(0, 1).toUpperCase()}</span
      >
    </button>
    ${renderItemBadge(badge)}
    ${renderItemTooltip(item, base)}
    ${renderItemDescription(description, base)}
    ${expanded ? renderList(host, item.children, level + 1, true, item.label) : nothing}
  </div>`;
}

/** Resolves the screen-reader description text of an action item. */
function resolveItemDescription(item: WarFabActionItem, badge: { kind: "dot"; } | { kind: "count"; text: string; } | undefined) {
  return [
    item.disabled ? item.reason : '',
    badge ? item.badgeLabel : '',
  ]
    .filter(Boolean)
    .join(', ');
}

/** Resolves the aria-describedby ids of an action item. */
function resolveItemDescribedBy(description: string, base: string, item: WarFabActionItem) {
  return [description ? `${base}-d` : '', item.tooltip ? `${base}-t` : '']
    .filter(Boolean)
    .join(' ') || undefined;
}

/** Renders the visible label of an action item. */
function renderItemLabel(mode: string, host: FabHost, item: WarFabActionItem): TemplateResult | typeof nothing {
  return mode !== 'none'
    ? html`<span part="action-label" dir="auto" aria-hidden="true"
            >${getShownText(host, item.label)}</span
          >`
    : nothing;
}

/** Resolves the inline color style of an action item. */
function resolveItemColorStyle(color: { background: string; foreground: string; } | undefined): Record<string, string> {
  return color
    ? { background: color.background, color: color.foreground }
    : {};
}

/** Renders the badge of an action item. */
function renderItemBadge(badge: { kind: "dot"; } | { kind: "count"; text: string; } | undefined): TemplateResult | typeof nothing {
  return badge
    ? html`<span
            part="action-badge"
            aria-hidden="true"
            ?data-dot=${badge.kind === 'dot'}
            >${badge.kind === 'count' ? badge.text : nothing}</span
          >`
    : nothing;
}

/** Renders the tooltip of an action item. */
function renderItemTooltip(item: WarFabActionItem, base: string): TemplateResult | typeof nothing {
  return item.tooltip
    ? html`<span part="action-tooltip" role="tooltip" id="${base}-t"
            >${item.tooltip}</span
          >`
    : nothing;
}

/** Renders the screen-reader description of an action item. */
function renderItemDescription(description: string, base: string): TemplateResult | typeof nothing {
  return description
    ? html`<span class="sr-only" id="${base}-d">${description}</span>`
    : nothing;
}

/** Executes renderList for WarFab. */
export function renderList(host: FabHost, items: WarFabActionItem[], level: number, open: boolean, label: string,): TemplateResult {
  const direction = host.physicalDirection;
  const radial = level === 0 && host.layout === 'radial';
  const mode = parseLabelMode(host.showLabels);
  const reduced =
    host.motion === 'reduce' ||
    (host.motion !== 'full' &&
      host.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      )?.matches === true);
  const stagger = reduced
    ? 0
    : clamp(host.stagger, 0, MAX_STAGGER_MS, DEFAULT_STAGGER_MS);
  const offsets = computeRadialOffsets(radial, items, host, direction);
  return html`<div
    class="list"
    part=${level === 0 ? 'actions' : 'sub-actions'}
    id=${ifDefined(level === 0 ? `${host.uid}-dial` : undefined)}
    role=${host.menu ? 'menu' : 'group'}
    aria-label=${ifDefined(label || undefined)}
    data-level=${level}
    data-direction=${ifDefined(level === 0 ? direction : undefined)}
    data-sub=${ifDefined(
      level > 0 ? (host.layout === 'radial' ? 'up' : direction) : undefined,
    )}
    data-layout=${radial ? 'radial' : 'linear'}
    data-labels=${mode}
    ?data-open=${open}
    ?inert=${!open}
  >
    ${items.map((item, index) => {
      const style: Record<string, string> = {};
      if (level === 0) style['--war-fab-delay'] = `${index * stagger}ms`;
      const offset = offsets[index];
      if (offset) {
        style['--war-fab-dx'] = `${offset.x}px`;
        style['--war-fab-dy'] = `${offset.y}px`;
      }
      return renderItem(host, item, index, level, mode, style, items.length);
    })}
  </div>`;
}

/** Computes the radial offsets of the action items when the layout is radial. */
function computeRadialOffsets(radial: boolean, items: WarFabActionItem[], host: FabHost, direction: PhysicalDirection) {
  return radial
    ? radialOffsets(
      items.length,
      typeof host.angle === 'number' && Number.isFinite(host.angle)
        ? host.angle
        : directionAngle(direction),
      clamp(host.arc, 1, 360, 90),
      typeof host.radius === 'number' && Number.isFinite(host.radius)
        ? clamp(host.radius, 24, 240)
        : undefined
    )
    : [];
}
