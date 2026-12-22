import { en } from '@warlockcode/warui-core/i18n/messages/kanban';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { KanbanHost } from './kanban-host.js';

registerMessages('kanban', 'en', en);

export type KanbanText = (
  key: keyof typeof en,
  values?: Record<string, string | number>,
) => string;

/** The locale of a board: the app configuration, then the closest `lang`. */
export function getBoardLocale(host: KanbanHost): string {
  return resolveLocale(
    WarUIConfig.get().locale,
    closestAttribute(host, 'lang'),
  );
}

/** Returns a lookup of the board's texts in its locale. */
export function getBoardText(host: KanbanHost): KanbanText {
  const locale = getBoardLocale(host);
  return (key, values) => lookupMessage(key, locale, values);
}
