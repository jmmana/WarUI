import { formatShortcut } from './tooltip-constants.js';
import { handlePanel } from './tooltip-delegation.js';
import { applyFocusMove } from './tooltip-dismissal.js';
import type { TooltipHost } from './tooltip-host.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { TOOLTIP_BIDI, TOOLTIP_WRITING_MODES, scriptLineHeight } from './tooltip-locale.js';
import { getEffectiveType } from './tooltip-positioning-state.js';
import { getShownText } from './tooltip-text-formatting.js';
import { getLanguage } from './tooltip-value-text.js';

/** Sets the type, size, density and custom property styles on the panel. @exception default-path */
function applyPanelStyles(host: TooltipHost, panel: HTMLElement) {
  const internals = getTooltipInternals(host);
  const type = getEffectiveType(host);
  panel.setAttribute('data-type', type);
  panel.dataset.size = host.size;
  panel.dataset.density = internals.theme.density;
  panel.dataset.variant = host.variant;
  panel.style.setProperty(
    '--_tip-align',
    ['start', 'center', 'end'].includes(host.textAlign)
      ? host.textAlign
      : 'start',
  );
  for (const [name, value, min, max, unit] of [
    ['--_tip-opacity', host.opacity, 0.92, 1, ''],
    ['--_tip-blur', host.blurRadius, 0, 24, 'px'],
    ['--_tip-z-index', host.zIndex, -2147483648, 2147483647, ''],
  ] as const) {
    if (typeof value === 'number' && Number.isFinite(value))
      panel.style.setProperty(
        name,
        `${Math.max(min, Math.min(max, unit || name === '--_tip-opacity' ? value : Math.trunc(value)))}${unit}`,
      );
    else panel.style.removeProperty(name);
  }
}

/** Fills the header, icon, title and shortcut. @exception default-path */
function applyHeaderParts(host: TooltipHost, panel: HTMLElement, type: string) {
  const header = panel.querySelector<HTMLElement>('[data-header]');
  const icon = panel.querySelector<HTMLElement>('[data-icon]');
  const title = panel.querySelector<HTMLElement>('[data-title]');
  const shortcut = panel.querySelector<HTMLElement>('[data-shortcut]');
  if (header)
    header.hidden = !(
      host.title ||
      host.icon ||
      type !== 'default' ||
      host.shortcut ||
      panel
        .querySelector<HTMLSlotElement>('slot[name=icon]')
        ?.assignedElements().length
    );
  if (icon)
    icon.textContent =
      host.icon ||
      ((
        { info: 'i', success: '✓', warning: '!', error: '×' } as Record<
          string,
          string
        >
      )[type] ??
        '');
  if (title)
    title.textContent = getShownText(host, 
      host.title ||
        (type !== 'default'
          ? host.localize.message(
              `tooltipType${type[0]!.toUpperCase()}${type.slice(1)}`,
            )
          : ''),
    );
  if (shortcut) {
    shortcut.textContent = formatShortcut(host.shortcut);
    shortcut.hidden = !host.shortcut;
  }
}

/** Shows the image only when its address is safe. @exception default-path */
function applyImage(host: TooltipHost, panel: HTMLElement) {
  const image = panel.querySelector<HTMLImageElement>('[data-image]');
  const safeImage = /^(https?:|blob:|data:image\/)/i.test(host.image || '');
  if (image) {
    image.hidden = !safeImage;
    image.alt = host.imageAlt || host.localize.message('tooltipPreview');
    if (safeImage && image.getAttribute('src') !== host.image)
      image.src = host.image;
    else if (!safeImage) image.removeAttribute('src');
    image.loading = 'lazy';
  }
}

/** Fills the loading status and the error message. @exception default-path */
function applyStatusParts(host: TooltipHost, panel: HTMLElement) {
  const internals = getTooltipInternals(host);
  const state = panel.querySelector<HTMLElement>('[data-state]');
  if (state) {
    const notice = internals.rel.statusText();
    const status =
      host.loading || internals.skeleton.active
        ? host.localize.visible('tooltipLoading')
        : [internals.actionFeedback, notice].filter(Boolean).join(' ');
    state.hidden = !status;
    if (state.textContent !== status) state.textContent = status;
  }
  const error = panel.querySelector<HTMLElement>('[data-error]');
  if (error) {
    const message = internals.asyncError || internals.rel.errorText();
    error.hidden = !message;
    if (error.textContent !== message) error.textContent = message;
  }
}

/** Applies the line clamp, the height limit and the show more button. @exception default-path */
function applyContentLimits(host: TooltipHost, panel: HTMLElement) {
  const internals = getTooltipInternals(host);
  const content = panel.querySelector<HTMLElement>('[data-content]');
  const maxLines = Math.max(0, Math.min(20, Math.floor(host.maxLines || 0)));
  if (content) {
    content.toggleAttribute('data-clamped', maxLines > 0 && !internals.expanded);
    content.toggleAttribute('data-scrollable', Boolean(host.maxHeight));
    content.setAttribute(
      'aria-busy',
      String(host.loading || internals.skeleton.active),
    );
    if (maxLines)
      panel.style.setProperty('--war-tooltip-max-lines', String(maxLines));
    else panel.style.removeProperty('--war-tooltip-max-lines');
    content.style.maxBlockSize = host.maxHeight || '';
  }
  const more = panel.querySelector<HTMLButtonElement>('[data-more]');
  if (more) {
    const visible = host.showMore && maxLines > 0;
    more.hidden = !visible;
    more.setAttribute('aria-expanded', String(internals.expanded));
    more.textContent = visible
      ? host.localize.visible(
          internals.expanded ? 'tooltipShowLess' : 'tooltipShowMore',
        )
      : '';
  }
}

/** Executes syncContentPresentation for WarTooltip. @exception default-path */
export function syncContentPresentation(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  const panel = handlePanel(host);
  if (!panel) return;
  const type = getEffectiveType(host);
  applyPanelStyles(host, panel);
  syncLocale(host, panel);
  panel.toggleAttribute('data-skeleton-enabled', host.skeleton);
  panel.toggleAttribute('data-skeleton-active', internals.skeleton.active);
  const placeholder = panel.querySelector<HTMLElement>('[part=skeleton]');
  if (placeholder) placeholder.hidden = !internals.skeleton.active;
  panel.setAttribute('role', host.interactive ? 'dialog' : 'tooltip');
  panel.toggleAttribute('aria-modal', false);
  applyHeaderParts(host, panel, type);
  applyImage(host, panel);
  applyStatusParts(host, panel);
  applyContentLimits(host, panel);
  internals.position.syncContent(panel);
}

/** Executes syncLocale for WarTooltip. @exception default-path */
export function syncLocale(host: TooltipHost, panel: HTMLElement): void {
  const direction = host.currentDirection();
  const bidi = TOOLTIP_BIDI.includes(host.bidi) ? host.bidi : 'auto';
  const mode = TOOLTIP_WRITING_MODES.includes(host.writingMode)
    ? host.writingMode
    : 'horizontal-tb';
  panel.dir = direction;
  panel.lang = getLanguage(host);
  panel.dataset.isolate = String(host.isolate !== false);
  for (const part of panel.querySelectorAll('[data-text], [data-title]'))
    part.setAttribute('dir', bidi);
  if (mode === 'horizontal-tb') {
    panel.removeAttribute('data-writing-mode');
    panel.style.removeProperty('writing-mode');
  } else {
    panel.dataset.writingMode = mode;
    panel.style.setProperty('writing-mode', mode);
  }
  const height =
    Number.isFinite(host.lineHeight) && host.lineHeight > 0
      ? host.lineHeight
      : scriptLineHeight(getLanguage(host));
  if (height) panel.style.setProperty('line-height', String(height));
  else panel.style.removeProperty('line-height');
}

/** Handles toggleExpanded callback for WarTooltip. */
export function toggleExpanded(host: TooltipHost, event: Event): void {
  const internals = getTooltipInternals(host);
  event.stopPropagation();
  internals.expanded = !internals.expanded;
  syncContentPresentation(host);
}

/** Handles onActionClick callback for WarTooltip. */
export function handleActionClick(host: TooltipHost, event: MouseEvent): void {
  const internals = getTooltipInternals(host);
  const target = event
    .composedPath()
    .find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement &&
        node.matches('button, a[href], [role="button"]'),
    );
  if (target && target.slot === 'actions') {
    const label =
      target.getAttribute('aria-label') ||
      target.textContent?.trim() ||
      host.localize.message('tooltipAction');
    internals.actionFeedback = host.localize.message('tooltipActionActivated', {
      action: label,
    });
    syncContentPresentation(host);
    host.emit('action', {
      label,
      target,
    });
  }
}

/** Handles onPanelKeydown callback for WarTooltip. */
export function handlePanelKeydown(host: TooltipHost, event: KeyboardEvent): void {
  const internals = getTooltipInternals(host);
  if (event.key === 'Escape' && host.interactive) internals.source?.focus();
  else if (host.interactive) applyFocusMove(host, event);
}
