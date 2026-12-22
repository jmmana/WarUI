import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage } from '../../base/messages.js';
import { WarUIConfig } from '../../base/war-ui-config.js';

/** A text of the editor in the configured locale or the nearest `lang`. */
export function getEditorText(
  host: Element,
  key: string,
  values?: Record<string, string | number>,
): string {
  const locale = resolveLocale(
    WarUIConfig.get().locale,
    closestAttribute(host, 'lang'),
  );
  return lookupMessage(key, locale, values);
}
