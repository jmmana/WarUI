import { BUILTIN_BUTTON_INTENTS, intentRegistryChanges, registeredIntents } from '../../components/button/button-colors-base.js';
import { parseButtonColor } from './parse-button-color.js';

/**
 * Registers a named custom intent from a single color so any `<war-button intent="...">`
 * can reference it like a built-in intent.
 */
export function setRegisteredIntent(name: string, color: string): boolean {
  if (typeof name !== 'string') return false;
  const normalized = name.trim();
  if (
    !normalized ||
    !/^[a-z][a-z0-9-]*$/.test(normalized) ||
    normalized === 'custom' ||
    (BUILTIN_BUTTON_INTENTS as readonly string[]).includes(normalized)
  ) {
    return false;
  }
  if (!parseButtonColor(color)) return false;
  registeredIntents.set(normalized, color.trim());
  intentRegistryChanges.dispatchEvent(
    new CustomEvent('change', { detail: normalized }),
  );
  return true;
}
