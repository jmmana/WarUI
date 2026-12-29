/** The English texts of the API; in this folder so that locales include them. */
import { en } from '@warlockcode/warui-core/i18n/messages/property-grid-api';
import { en as rules } from '@warlockcode/warui-core/i18n/messages/property-grid-validation';
import { registerMessages } from '../../base/messages.js';

/** Registers the English texts. */
export function setApiMessages(): void {
  registerMessages('propertyGridApi', 'en', en);
  registerMessages('propertyGridValidation', 'en', rules);
}
