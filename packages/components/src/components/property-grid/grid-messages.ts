/**
 * The English texts the loaded grid reads. In this folder, not in `features`,
 * so that the generated `locales/<lang>` modules include them.
 */
import { en } from '@warlockcode/warui-core/i18n/messages/property-grid-data';
import { en as diagnostics } from '@warlockcode/warui-core/i18n/messages/property-grid-diagnostics';
import { en as restore } from '@warlockcode/warui-core/i18n/messages/property-grid-restore';
import { en as sorting } from '@warlockcode/warui-core/i18n/messages/property-grid-sorting';
import { en as help } from '@warlockcode/warui-core/i18n/messages/property-grid-help';
import { en as language } from '@warlockcode/warui-core/i18n/messages/property-grid-language';
import { en as base } from '@warlockcode/warui-core/i18n/messages/property-grid';
import { en as api } from '@warlockcode/warui-core/i18n/messages/property-grid-api';
import { setBuiltInKeys } from './locale-bundles.js';
import { registerMessages } from '../../base/messages.js';

/** Called by the grid feature: a bare import would be dropped by bundlers. */
export const setGridMessages = (): void => {
  setBuiltInKeys(base, api, en, diagnostics, restore, sorting, help, language);
  registerMessages('propertyGridData', 'en', en);
  registerMessages('propertyGridDiagnostics', 'en', diagnostics);
  registerMessages('propertyGridRestore', 'en', restore);
  registerMessages('propertyGridSorting', 'en', sorting);
  registerMessages('propertyGridHelp', 'en', help);
  registerMessages('propertyGridLanguage', 'en', language);
};
