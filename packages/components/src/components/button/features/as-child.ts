/** Slotted control (`as-child`): button behaviour on the single light DOM child. */
import { html } from 'lit';
import {
  featureModule,
  loadFeature,
  type WarFeatureController,
} from '../../../base/features.js';
import { isButtonBlocked } from '../button-host.js';
import type { WarButton } from '../war-button.js';
import type * as Click from './click.js';

/** The light DOM child that carries the semantics, if any. */
export function getControl(host: WarButton): HTMLElement | null {
  return host.asChild ? (host.firstElementChild as HTMLElement | null) : null;
}

/** Renders only a slot for the child. */
export function render(host: WarButton): unknown {
  return host.asChild
    ? html`<slot @slotchange=${() => host.requestUpdate()}></slot>`
    : undefined;
}

/** Copies the host classes and button semantics onto the child. */
export function syncChild(host: WarButton): void {
  const child = getControl(host);
  if (!child) return;
  child.classList.add(...host.classList);
  if (!child.matches('a[href],button')) {
    child.setAttribute('role', child.getAttribute('role') ?? 'button');
    child.setAttribute('tabindex', child.getAttribute('tabindex') ?? '0');
  }
  child.toggleAttribute('data-war-button', true);
  if (isButtonBlocked(host)) child.setAttribute('aria-disabled', 'true');
  else child.removeAttribute('aria-disabled');
}

/** Activates through the child's clicks and keeps the child in sync. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  const handleClick = (event: Event) => {
    if (!host.asChild || event.target !== host.firstElementChild) return;
    featureModule<typeof Click>(host, 'click')?.handleClick(
      host,
      event as MouseEvent,
    );
  };
  return {
    hostConnected() {
      host.addEventListener('click', handleClick);
    },
    hostDisconnected() {
      host.removeEventListener('click', handleClick);
    },
    updated() {
      syncChild(host);
    },
  };
}
