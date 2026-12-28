import { enPopup } from '@warlockcode/warui-core/i18n/messages/parts/date-pickers-popup';
import {
  registeredMessage,
  registerMessages,
} from '@warlockcode/warui-core/i18n/registry';

/** Registers the English popup texts, keeping any an app has already replaced. */
export function registerPopupTexts(): void {
  const missing = Object.entries(enPopup).filter(
    ([key]) => registeredMessage(key, 'en') === undefined,
  );
  registerMessages('datePickers', 'en', Object.fromEntries(missing));
}
