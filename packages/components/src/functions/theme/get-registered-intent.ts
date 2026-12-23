import { registeredIntents } from '../../components/button/button-colors-base.js';

/** Returns the registered base color for a custom intent name, if any. */
export function getRegisteredIntent(name: string): string | undefined {
  return registeredIntents.get(name);
}
