import type { WarButton } from '../../components/button/war-button.js';
import { applyListeners } from './apply-listeners.js';
import { getButtonBase } from './get-button-base.js';

/** Adds listeners to the current base element, once per base element and key. */
export function applyBaseListeners(
  host: WarButton,
  key: string,
  listeners: Record<string, (event: Event) => void>,
): void {
  applyListeners(getButtonBase(host), key, listeners);
}
