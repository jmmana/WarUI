/** English and Spanish names of the toolbar buttons, loaded with the toolbar. */
import { en } from '@warlockcode/warui-core/i18n/messages/rich-text-editor';
import type { ReactiveControllerHost } from 'lit';
import { registerMessages } from '../../base/messages.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

registerMessages('rich-text-editor', 'en', en);

const controllers = new WeakMap<object, LocalizeController>();

/** The text of one toolbar key in the language of the editor. */
export function getToolbarText(
  host: ReactiveControllerHost & HTMLElement,
  key: string,
  values: Record<string, string> = {},
): string {
  let i18n = controllers.get(host);
  if (!i18n) controllers.set(host, (i18n = new LocalizeController(host)));
  return i18n.message(key, values);
}

/** The name of a toolbar item, or the item itself when it has no text. */
export function getToolbarLabel(host: ReactiveControllerHost & HTMLElement, name: string): string {
  const key = `rte_${name}`;
  const text = getToolbarText(host, key);
  return text === key ? name : text;
}
