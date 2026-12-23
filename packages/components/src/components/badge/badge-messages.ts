import { nothing } from 'lit';
import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { pseudoText, type WarBadgePseudo } from './badge-locale.js';

/** Message catalog shared by every badge. */
export const badgeMessages = new Messages();

/** Visible text in pseudo-locale mode (a test aid; the spoken name is never changed). */
export function renderPseudoLabel(text: string | undefined, mode: WarBadgePseudo) {
  if (!text) return nothing;
  return mode === 'off' ? text : pseudoText(text, mode, false);
}
