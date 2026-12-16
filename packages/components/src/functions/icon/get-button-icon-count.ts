import { NAMED_START_ICONS } from '../../components/button/button-icons.js';

/** Number of icon definitions shared by all buttons. */
export function getButtonIconCount(): number {
  return NAMED_START_ICONS.size;
}
