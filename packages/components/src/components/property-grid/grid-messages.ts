/**
 * The English texts the loaded grid reads. In this folder, not in `features`,
 * so that the generated `locales/<lang>` modules include them.
 */
import { en } from '@warlockcode/warui-core/i18n/messages/property-grid-data';
import { registerMessages } from '../../base/messages.js';

/** Called by the grid feature: a bare import would be dropped by bundlers. */
export const registerGridMessages = (): void =>
  registerMessages('propertyGridData', 'en', en);
