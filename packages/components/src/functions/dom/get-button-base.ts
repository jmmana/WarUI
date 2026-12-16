import type { WarButton } from '../../components/button/war-button.js';

/** Returns the element that carries the button semantics inside the shadow root. */
export function getButtonBase(host: WarButton): HTMLElement | null {
  return host.renderRoot?.querySelector<HTMLElement>('[part=base]') ?? null;
}
