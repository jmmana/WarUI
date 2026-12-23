/**
 * Menu button (`controls`): links the open popup with `aria-controls`, opens
 * it from the keyboard and returns focus when it closes with Escape or Tab.
 */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';

const POPUPS = new WeakMap<WarButton, HTMLElement>();

/** Clicks the button to open the popup, then focuses its first or last item. */
export async function openPopup(
  host: WarButton,
  edge: 'first' | 'last',
): Promise<void> {
  if (!host.expanded) host.click();
  // The owner renders the popup in response to the click.
  await new Promise((done) => setTimeout(done));
  const items = host.ownerDocument
    .getElementById(host.popupId ?? '')
    ?.querySelectorAll<HTMLElement>(
      '[role^=menuitem],[role=option],button,a[href]',
    );
  items?.[edge === 'first' ? 0 : items.length - 1]?.focus();
}

/** Links the open popup and watches its Escape and Tab keys. */
export function syncPopup(host: WarButton, handleKeydown: (event: Event) => void): void {
  const popup =
    host.popupId && host.expanded
      ? (host.ownerDocument.getElementById(host.popupId) ?? undefined)
      : undefined;
  const control = host.control;
  if (popup) control?.setAttribute('aria-controls', popup.id);
  else control?.removeAttribute('aria-controls');
  if (control && 'ariaControlsElements' in control)
    control.ariaControlsElements = popup ? [popup] : null;
  const previous = POPUPS.get(host);
  if (popup === previous) return;
  previous?.removeEventListener('keydown', handleKeydown);
  popup?.addEventListener('keydown', handleKeydown);
  if (popup) POPUPS.set(host, popup);
  else POPUPS.delete(host);
}

/** Loads activation and keeps the popup link in sync. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  const handleKeydown = (event: Event) => {
    const { key } = event as KeyboardEvent;
    if (key !== 'Escape' && key !== 'Tab') return;
    // Focus returns to the button first, so Tab continues from it.
    host.control?.focus();
    host.click();
  };
  return {
    updated() {
      syncPopup(host, handleKeydown);
    },
    hostDisconnected() {
      POPUPS.get(host)?.removeEventListener('keydown', handleKeydown);
      POPUPS.delete(host);
    },
  };
}
