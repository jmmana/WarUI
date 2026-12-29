/** The English texts of the API; in this folder so that locales include them. */
import { en } from '@warlockcode/warui-core/i18n/messages/property-grid-api';
import { registerMessages } from '../../base/messages.js';

export const setApiMessages = (): void =>
  registerMessages('propertyGridApi', 'en', en);
