import {
  type WarChipInputMessages,
  DEFAULT_MESSAGES,
  type ChipInputItem,
  formatChipInputMessage,
} from './chip-input-model.js';
import type { WarChipInputHost } from './chip-input-host.js';

/** Get chip input text. */
export function getChipInputText(
  host: WarChipInputHost,
  key: keyof WarChipInputMessages,
  vars: Record<string, string | number> = {},
): string {
  const overrides =
    typeof host.messages === 'object' && host.messages ? host.messages : {};
  const override = overrides[key];
  const template =
    typeof override === 'string' ? override : DEFAULT_MESSAGES[key];
  return formatChipInputMessage(template, { max: host.limit, ...vars });
}

/** Get chip input key. */
export function getChipInputKey(host: WarChipInputHost, text: string): string {
  return host.caseSensitive ? text : text.toLocaleLowerCase();
}

/** Get chip input separators. */
export function getChipInputSeparators(
  host: WarChipInputHost,
  extra: readonly string[] = [],
): Set<string> {
  const chars = typeof host.separators === 'string' ? [...host.separators] : [];
  return new Set([...chars, ...extra]);
}

/** Get chip input item error. */
export function getChipInputItemError(
  host: WarChipInputHost,
  item: ChipInputItem,
  index: number,
): string | undefined {
  if (item.error) return item.error;
  if (host.duplicates !== 'flag') return undefined;
  const key = getChipInputKey(host, item.text);
  const first = host.items.findIndex(
    (entry) => getChipInputKey(host, entry.text) === key,
  );
  return first < index
    ? getChipInputText(host, 'duplicate', { value: item.text })
    : undefined;
}
