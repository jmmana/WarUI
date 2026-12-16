import { intentRegistryChanges, registeredIntents } from '../../components/button/button-colors-base.js';

/** Clears registered custom intents (intended for isolated test cleanup). */
export function closeRegisteredIntents(): void {
  registeredIntents.clear();
  intentRegistryChanges.dispatchEvent(
    new CustomEvent('change', { detail: '' }),
  );
}
