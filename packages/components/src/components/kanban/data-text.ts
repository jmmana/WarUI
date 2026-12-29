/** Texts read by the data code only. */
import { en } from '@warlockcode/warui-core/i18n/messages/kanban-data';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import type { KanbanHost } from './kanban-host.js';
import { getBoardLocale } from './kanban-text.js';

registerMessages('kanban-data', 'en', en);

/** Returns one of those texts in the locale of the board. */
export function getDataText(
  host: KanbanHost,
  key: keyof typeof en,
  values?: Record<string, string>,
): string {
  return lookupMessage(key, getBoardLocale(host), values);
}
