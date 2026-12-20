import { getEnsureId, syncValidationMessages, getAdoptInitialExpanded, syncValidationHost, syncValidationBinding } from './card-input-events.js';
import { getCardHost } from './card-host.js';
import type { WarCardEventMap } from './card-events.js';
import type { WarCard } from './war-card.js';
import { CardInternalStateBase } from './card-base-internal-state.js';

/** Holds the id, validation syncing and event listener overloads of the card. */
export class CardValidationEventsBase extends CardInternalStateBase {
  protected ensureId(): string {
    return getEnsureId(getCardHost(this));
  }

  protected syncValidationMessages(): void {
    syncValidationMessages(getCardHost(this));
  }

  /** First render: `default-expanded` and `ssr-expanded` give `expanded` its initial value. */
  protected adoptInitialExpanded(): void {
    getAdoptInitialExpanded(getCardHost(this));
  }

  protected syncValidationHost(): void {
    syncValidationHost(getCardHost(this));
  }

  protected syncValidationBinding(): void {
    syncValidationBinding(getCardHost(this));
  }

  override addEventListener<K extends keyof WarCardEventMap>(
    type: K,
    listener: (this: WarCard, event: WarCardEventMap[K]) => unknown,
    options?: boolean | AddEventListenerOptions,
  ): void;

  override addEventListener<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (this: HTMLElement, event: HTMLElementEventMap[K]) => unknown,
    options?: boolean | AddEventListenerOptions,
  ): void;

  override addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  override addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void {
    super.addEventListener(type, listener, options);
  }
}
