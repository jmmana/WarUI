import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { enumOr, WAR_SHAPES } from '../../base/variants.js';
import { parseRatio, type CardSlotName } from './card-regions.js';
import { FLEX_ALIGN, alignOf, cssLength, leadingSize, safeMediaUrl } from './card-layout.js';
import { nameOf, touchTarget } from './card-a11y.js';
import { APPEARANCES, VARIANTS, blurOf, levelOf, radiusOf, toneOf } from './card-surface.js';
import { MEDIA_POSITIONS, OVERLAY_POSITIONS, META_POSITIONS } from './card-constants.js';
import type { CardHost } from './card-host.js';
import { getResponsive } from './card-resize-print-hover.js';
import { hasContext as runHasContext } from './card-announce-format-menu.js';

/** Flags, accessibility, colors and layout choices of the card. */
export function createCardStateScope(host: CardHost) {
  const has = (name: CardSlotName): boolean => host.present.has(name);
  const { loading, hasBodyContent, hasMedia, hasFooterContent, hasActions, hasLeading, title, headerPresent, overlayPosition, level, mediaPosition, metaPosition, customHeader, subtitle, metaInHeader, metaInFooter, declared, responsive, mediaUrl, generated, hideMedia, replacement, mediaHidden, sideMedia, effectivePosition, toggleable } = computeLoading(host, has);
  const { headerAlign, bodyAlign, footerAlign, actionsAlign, radius, tone, accentTone, blur, touch, isEmpty, variant, resting, hoverLevel, focusLevel, shape, accent, baseAlign, valign, maxHeight, maxBody, scrollable } = computeIsEmpty(loading, hasBodyContent, hasMedia, hasFooterContent, hasActions, has, host);
  const styles = [
    headerAlign && `--_ta-header:${headerAlign}`,
    bodyAlign && `--_ta-body:${bodyAlign}`,
    footerAlign && `--_ta-footer:${footerAlign}`,
    actionsAlign && `--_ja-actions:${FLEX_ALIGN[actionsAlign]}`,
    hasLeading && `--_lead:${leadingSize(host)}`,
    radius && `--_radius:${radius}`,
    `--_tone:var(--war-color-${tone}-container)`,
    `--_on-tone:var(--war-color-on-${tone}-container)`,
    accentTone && `--_accent:var(--war-color-${accentTone})`,
    blur && `--_blur:${blur}`,
    touch > 0 && `--_touch:${touch}px`,
  ]
    .filter(Boolean)
    .join(';');
  // A native-like role per interaction. `option` needs a listbox parent, so
  // selection is a toggle button (radio inside a named group). Cards with
  // nested actions stay a plain group: a button or link may not contain controls.
  return computeValues(host, hasActions, has, title, headerPresent, loading, hasBodyContent, isEmpty, hasFooterContent, overlayPosition, level, mediaPosition, metaPosition, customHeader, subtitle, metaInHeader, metaInFooter, declared, responsive, mediaUrl, generated, hasMedia, hideMedia, replacement, mediaHidden, sideMedia, effectivePosition, hasLeading, toggleable, variant, resting, hoverLevel, focusLevel, shape, radius, tone, accent, accentTone, blur, baseAlign, headerAlign, bodyAlign, footerAlign, actionsAlign, valign, maxHeight, maxBody, scrollable, touch, styles);
}

/** Values computed by the state stage of the card render. */
export type CardStateScope = ReturnType<typeof createCardStateScope>;

/** Computes values for buildCardStateScope. */
function computeValues(host: CardHost, hasActions: boolean, has: (name: CardSlotName) => boolean, title: string, headerPresent: boolean, loading: boolean, hasBodyContent: boolean, isEmpty: boolean, hasFooterContent: boolean, overlayPosition: string, level: number, mediaPosition: string, metaPosition: string, customHeader: boolean, subtitle: string, metaInHeader: string | boolean, metaInFooter: string | boolean, declared: boolean, responsive: { hide: boolean; replace: boolean; stack: boolean; }, mediaUrl: string | undefined, generated: boolean, hasMedia: boolean, hideMedia: boolean, replacement: boolean, mediaHidden: boolean, sideMedia: boolean, effectivePosition: string, hasLeading: boolean, toggleable: boolean, variant: string, resting: number, hoverLevel: number | undefined, focusLevel: number | undefined, shape: string, radius: string | undefined, tone: string, accent: string, accentTone: string, blur: string | undefined, baseAlign: string | undefined, headerAlign: string | undefined, bodyAlign: string | undefined, footerAlign: string | undefined, actionsAlign: string | undefined, valign: string | undefined, maxHeight: string | undefined, maxBody: string | undefined, scrollable: boolean, touch: number, styles: string) {
  const { regions, selection, role, hasContext, authoredRole, slottedHeader, hostRole, bodyOpen }: { regions: string[]; selection: boolean; role: string | undefined; hasContext: boolean; authoredRole: string | null; slottedHeader: HTMLElement | null; hostRole: string | null | undefined; bodyOpen: boolean; } = computeSelection(host, hasActions, has, title, headerPresent);
  if (loading || hasBodyContent || isEmpty) regions.push('body');
  if (!loading && hasFooterContent) regions.push('footer');
  if (!loading && hasActions) regions.push('actions');
  const dividers = new Set<string>();
  if (host.divided && host.showDivider)
    regions.slice(1).forEach((name) => dividers.add(name));

  const ratio = parseRatio(host.mediaRatio);
  const name = host.label || undefined;
  const labelledBy = !name && title ? `${host.uid}-title` : undefined;
  const hasOverlay = !loading &&
    (!!host.badge ||
      has('badge') ||
      OVERLAY_POSITIONS.some((position) => has(`overlay-${position}`)));

  const overlay = hasOverlay
    ? html`<div
        part="overlay"
        aria-hidden=${ifDefined(host.overlayDecorative ? 'true' : undefined)}
      >
        <div
          class=${overlayPosition}
          role=${ifDefined(host.badgeLabel ? 'group' : undefined)}
          aria-label=${ifDefined(host.badgeLabel || undefined)}
        >
          ${host.badge ? html`<span class="badge-text">${host.badge}</span>` : nothing}
          <slot name="badge"></slot>
        </div>
        ${OVERLAY_POSITIONS.map(
      (position) => html`<div class=${position}>
              <slot name=${`overlay-${position}`}></slot>
            </div>`
    )}
      </div>`
    : nothing;

  return { has, loading, level, mediaPosition, overlayPosition, metaPosition, customHeader, title, subtitle, metaInHeader, metaInFooter, hasBodyContent, hasFooterContent, declared, hasActions, responsive, mediaUrl, generated, hasMedia, hideMedia, replacement, mediaHidden, sideMedia, effectivePosition, hasLeading, toggleable, headerPresent, isEmpty, variant, resting, hoverLevel, focusLevel, shape, radius, tone, accent, accentTone, blur, baseAlign, headerAlign, bodyAlign, footerAlign, actionsAlign, valign, maxHeight, maxBody, scrollable, touch, styles, selection, role, hasContext, authoredRole, slottedHeader, hostRole, bodyOpen, regions, dividers, ratio, name, labelledBy, hasOverlay, overlay };
}

/** Computes selection for buildCardStateScope. */
function computeSelection(host: CardHost, hasActions: boolean, has: (name: CardSlotName) => boolean, title: string, headerPresent: boolean) {
  const selection = host.selected || host.selectable;
  const role = host.checked || host.checkable
    ? 'checkbox'
    : selection
      ? host.name
        ? 'radio'
        : 'button'
      : hasActions
        ? undefined
        : host.linkTarget
          ? 'link'
          : host.interactive
            ? 'button'
            : undefined;
  const hasContext = runHasContext(host);
  const authoredRole = host.autoAttrs.has('role')
    ? null
    : host.getAttribute('role');
  const slottedHeader = has('header')
    ? host.querySelector<HTMLElement>(':scope > [slot="header"]')
    : null;
  host.hostA11y = {
    role: role ?? (hasActions && host.actionable ? 'group' : undefined),
    pressed: role === 'button' && selection ? String(host.selected) : undefined,
    checked: role === 'checkbox'
      ? String(host.checked)
      : role === 'radio'
        ? String(host.selected)
        : undefined,
    popup: hasContext && (role === 'button' || role === 'link')
      ? 'menu'
      : undefined,
    name: host.label || title || (slottedHeader ? nameOf(slottedHeader) : ''),
  };
  const hostRole = host.hostA11y.role ?? authoredRole;
  const bodyOpen = !host.collapsible || host.expanded;

  // Regions in visual order; dividers sit between consecutive present regions.
  const regions: string[] = [];
  if (headerPresent) regions.push('header');
  return { regions, selection, role, hasContext, authoredRole, slottedHeader, hostRole, bodyOpen };
}

/** Computes is empty for buildCardStateScope. */
function computeIsEmpty(loading: boolean, hasBodyContent: boolean, hasMedia: boolean, hasFooterContent: boolean, hasActions: boolean, has: (name: CardSlotName) => boolean, host: CardHost) {
  const isEmpty = !loading &&
    !hasBodyContent &&
    !hasMedia &&
    !hasFooterContent &&
    !hasActions &&
    (has('empty') || host.empty !== '');
  const variant = enumOr(
    host.variant,
    VARIANTS,
    enumOr(host.appearance, APPEARANCES, 'filled')
  );
  const resting = levelOf(host.elevation, variant === 'elevated' ? 2 : 0);
  const hoverLevel = host.hoverElevation === ''
    ? undefined
    : levelOf(host.hoverElevation, resting);
  const focusLevel = host.focusElevation === ''
    ? undefined
    : levelOf(host.focusElevation, resting);
  const shape = enumOr(host.shape, WAR_SHAPES, 'rounded');
  const radius = radiusOf(host.radius) ??
    (shape === 'square'
      ? '0'
      : shape === 'rounded'
        ? undefined
        : 'var(--war-radius-full)');
  const tone = toneOf(host.surfaceTone) || toneOf(host.tone) || 'primary';
  const accent = host.accent.trim().toLowerCase();
  const accentTone = accent && accent !== 'none' ? toneOf(accent) || 'primary' : '';
  const blur = blurOf(host.blurRadius);
  const baseAlign = alignOf(host.align);
  const headerAlign = alignOf(host.headerAlign) ?? baseAlign;
  const bodyAlign = alignOf(host.contentAlign) ?? baseAlign;
  const footerAlign = alignOf(host.footerAlign) ?? baseAlign;
  const actionsAlign = alignOf(host.actionsAlign) ?? baseAlign;
  const valign = alignOf(host.verticalAlign);
  const maxHeight = cssLength(host.maxHeight);
  const maxBody = cssLength(host.maxBodyHeight);
  const scrollable = host.bodyScroll || !!maxBody || !!maxHeight;
  const touch = touchTarget(host.minTouchTarget);
  return { headerAlign, bodyAlign, footerAlign, actionsAlign, radius, tone, accentTone, blur, touch, isEmpty, variant, resting, hoverLevel, focusLevel, shape, accent, baseAlign, valign, maxHeight, maxBody, scrollable };
}

/** Computes loading for buildCardStateScope. */
function computeLoading(host: CardHost, has: (name: CardSlotName) => boolean) {
  const loading = host.loading;
  const level = Math.min(6, Math.max(1, Math.round(host.headingLevel) || 3));
  const mediaPosition = enumOr(host.mediaPosition, MEDIA_POSITIONS, 'top');
  const overlayPosition = enumOr(
    host.overlayPosition,
    OVERLAY_POSITIONS,
    'top-end'
  );
  const metaPosition = enumOr(host.metaPosition, META_POSITIONS, 'header');
  const customHeader = has('header');
  const title = customHeader ? '' : host.heading;
  const subtitle = customHeader ? '' : host.subtitle;
  const metaInHeader = !customHeader && metaPosition === 'header' && host.meta;
  const metaInFooter = metaPosition === 'footer' && host.meta;
  const hasBodyContent = has('body') || has('default') || host.body.trim() !== '';
  const hasFooterContent = has('footer') || host.footer.trim() !== '' || !!metaInFooter;
  // Before their code loads, declared actions already keep their region.
  const declared = host.actions
    ? host.actions.list().length > 0
    : !!(host.primaryAction || host.secondaryActions.length);
  const hasActions = has('actions') || declared;
  const responsive = getResponsive(host);
  const mediaUrl = safeMediaUrl(host.mediaSrc);
  const generated = !has('media') && mediaUrl !== undefined;
  const hasMedia = has('media') || generated;
  const hideMedia = responsive.hide;
  const replacement = !hideMedia && responsive.replace && has('media-replacement');
  const mediaHidden = hideMedia || (responsive.replace && !replacement);
  const sideMedia = mediaPosition === 'start' || mediaPosition === 'end';
  const effectivePosition = responsive.stack && sideMedia
    ? mediaPosition === 'start'
      ? 'top'
      : 'bottom'
    : mediaPosition;
  const hasLeading = has('leading') || !!host.icon || !!host.avatar;
  const toggleable = host.collapsible && hasBodyContent && !loading;
  const headerPresent = customHeader ||
    hasLeading ||
    !!(title || subtitle || metaInHeader) ||
    toggleable ||
    host.favouritable;
  return { loading, hasBodyContent, hasMedia, hasFooterContent, hasActions, hasLeading, title, headerPresent, overlayPosition, level, mediaPosition, metaPosition, customHeader, subtitle, metaInHeader, metaInFooter, declared, responsive, mediaUrl, generated, hideMedia, replacement, mediaHidden, sideMedia, effectivePosition, toggleable };
}
