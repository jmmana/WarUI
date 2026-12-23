/** The language of a form: its texts and how it writes numbers. */
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage } from '../../base/messages.js';
import type { FormText } from './form-field-rules.js';
import type { WarForm } from './war-form.js';

/** `locale` of the form, else the nearest `lang`, else the setting. */
export const getFormLocale = (host: WarForm): string =>
  host.locale ??
  closestAttribute(host, 'lang') ??
  WarUIConfig.get().locale ??
  '';

/** The built-in texts of a language. */
export function createFormText(tag: string): FormText {
  const locale = resolveLocale(undefined, tag);
  return (key, values) => lookupMessage(key, locale, values as never);
}
