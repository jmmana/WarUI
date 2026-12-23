import { NAMED_START_ICONS } from '../../components/button/button-icons.js';

/** True when `name` resolves to a built-in or registered icon. */
export function hasButtonIcon(name: string): boolean {
  return NAMED_START_ICONS.has(name);
}
