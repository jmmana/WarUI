import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { ALERT_ICONS, severityFor } from './severity.js';
import type { AlertHost } from './alert-host.js';
import type { WarAlert } from './war-alert.js';
import { effectiveSeverity, requestedSeverity } from './alert-theming.js';
import { target } from './alert-visibility.js';

/** Handles onSeverityRegistered callback for WarAlert. */
export function onSeverityRegistered(host: AlertHost, event: Event): void {
  if ((event as CustomEvent<string>).detail === host.requestedSeverity)
    host.requestUpdate();
}

/** Handles onIconError callback for WarAlert. */
export function onIconError(host: AlertHost, event: Event): void {
  host.failedImages.add(event.currentTarget as HTMLImageElement);
  host.requestUpdate();
}

/** Handles onIconLoad callback for WarAlert. */
export function onIconLoad(host: AlertHost, event: Event): void {
  if (host.failedImages.delete(event.currentTarget as HTMLImageElement))
    host.requestUpdate();
}

/** Executes clearIconListeners for WarAlert. */
export function clearIconListeners(host: AlertHost): void {
  for (const image of host.iconImages) {
    image.removeEventListener('error', host.onIconError);
    image.removeEventListener('load', host.onIconLoad);
  }
  host.iconImages.clear();
}

/** Executes syncIconListeners for WarAlert. */
export function syncIconListeners(host: AlertHost): void {
  const assigned =
    host.renderRoot
      .querySelector<HTMLSlotElement>('slot[name="icon"]')
      ?.assignedElements() ?? [];
  const images = assigned.filter(
    (element): element is HTMLImageElement =>
      element instanceof HTMLImageElement,
  );
  if (
    images.length === host.iconImages.size &&
    images.every((image) => host.iconImages.has(image))
  )
    return;
  host.clearIconListeners();
  for (const image of images) {
    image.addEventListener('error', host.onIconError);
    image.addEventListener('load', host.onIconLoad);
    host.iconImages.add(image);
    if (
      image.complete &&
      (image.currentSrc || image.getAttribute('src')) &&
      !image.naturalWidth
    ) {
      host.failedImages.add(image);
    }
  }
  host.requestUpdate();
}

/** Handles onIconSlot callback for WarAlert. */
export function onIconSlot(host: AlertHost): void {
  host.requestUpdate();
}

/** Executes syncIndicator for WarAlert. */
export function syncIndicator(host: AlertHost): void {
  const target =
    host.isConnected && host.open && host.statusIndicator
      ? host.target
      : null;
  if (!target) {
    host.externalIndicator?.remove();
    host.externalIndicator = undefined;
    return;
  }
  if (!host.externalIndicator) {
    const dot = target.ownerDocument.createElement('span');
    dot.dataset.warAlertIndicator = '';
    dot.style.cssText =
      'display:inline-block;box-sizing:border-box;inline-size:.75rem;block-size:.75rem;border:1px solid currentColor;border-radius:50%;background:currentColor';
    host.externalIndicator = dot;
  }
  const dot = host.externalIndicator;
  const label =
    typeof host.indicatorLabel === 'string' ? host.indicatorLabel.trim() : '';
  dot.dataset.severity = host.effectiveSeverity;
  dot.style.color = `var(--war-color-${severityFor(host.effectiveSeverity).tone})`;
  dot.style.filter = host.monochrome ? 'grayscale(1)' : '';
  if (label) {
    dot.setAttribute('role', 'img');
    dot.setAttribute('aria-label', label);
    dot.removeAttribute('aria-hidden');
  } else {
    dot.removeAttribute('role');
    dot.removeAttribute('aria-label');
    dot.setAttribute('aria-hidden', 'true');
  }
  if (dot.parentNode !== target) target.append(dot);
}

/** Executes renderIcon for WarAlert. */
export function renderIcon(host: AlertHost, defaultIcon: string) {
  const custom = typeof host.icon === 'string' ? host.icon.trim() : '';
  const name = custom || defaultIcon;
  const path = ALERT_ICONS.get(name);
  const label =
    host.showIcon && typeof host.iconLabel === 'string'
      ? host.iconLabel.trim()
      : '';
  const assigned =
    host.renderRoot
      .querySelector<HTMLSlotElement>('slot[name="icon"]')
      ?.assignedElements() ?? [];
  const failed =
    assigned.length > 0 &&
    assigned.every(
      (element) =>
        element instanceof HTMLImageElement && host.failedImages.has(element),
    );
  const graphic = path
    ? html`<svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d=${path}></path>
      </svg>`
    : name;
  return html`<span
    part="icon"
    ?data-hidden=${!host.showIcon}
    ?data-directional=${host.directionalIcon}
    role=${ifDefined(label ? 'img' : undefined)}
    aria-label=${ifDefined(label || undefined)}
    aria-hidden=${ifDefined(label ? undefined : 'true')}
  >
    <slot name="icon" ?hidden=${failed} @slotchange=${host.onIconSlot}
      >${graphic}</slot
    >
    ${failed ? graphic : nothing}
  </span>`;
}
