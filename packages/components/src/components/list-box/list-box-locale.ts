import type { MessageValues } from '@warlockcode/warui-core';
import { readText } from './list-box-model.js';
import { formatLocaleValue, messageText } from '../../base/locale-format.js';
import { catalog } from './list-box-constants.js';
import type { ListBoxHost } from './list-box-host.js';
import type { WarListBox } from './war-list-box.js';

/** Computes language for WarListBox. */
export function language(host: ListBoxHost): string {
  return host.locale || host.localize.locale;
}

/** Executes text for WarListBox. */
export function text(host: ListBoxHost, key: string, values: MessageValues = {}): string {
  return messageText(
    catalog,
    key,
    host.language,
    host.messages?.[key],
    values,
    host.pseudoLocale,
  );
}

/** Executes format for WarListBox. */
export function format(host: ListBoxHost, value: unknown): string {
  try {
    return formatLocaleValue(host, value);
  } catch (error) {
    host.fail(error);
    return String(value);
  }
}

/** Executes digits for WarListBox. */
export function digits(host: ListBoxHost, count: number): string {
  return new Intl.NumberFormat(host.language, {
    numberingSystem: host.numberingSystem || undefined,
  }).format(count);
}

/** Executes describe for WarListBox. */
export function describe(host: ListBoxHost): string {
  const names = host.selectedItems.map(
    (i) => readText(i, host.textField) || String(i.value ?? ''),
  );
  const count = host.entries.filter((e) => !e.separator).length;
  return `${host.text('listBoxCount', { count })}. ${
    names.length
      ? host.text('listBoxSelectedNames', { names: names.join(', ') })
      : host.text('listBoxNoneSelected')
  }`;
}

/** Executes describeChanges for WarListBox. */
export function describeChanges(host: ListBoxHost): string {
  const before = new Set(host.initial ?? []);
  const after = new Set(host.value);
  const name = (v: string) => host.entry(v)?.text ?? v;
  const added = [...after].filter((v) => !before.has(v)).map(name);
  const removed = [...before].filter((v) => !after.has(v)).map(name);
  return [
    added.length
      ? host.text('listBoxAdded', { names: added.join(', ') })
      : '',
    removed.length
      ? host.text('listBoxRemoved', { names: removed.join(', ') })
      : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** Executes speak for WarListBox. */
export function speak(host: ListBoxHost, message: string, level: 'minimal' | 'normal' | 'verbose' = 'normal',): void {
  const order = ['off', 'minimal', 'normal', 'verbose'];
  if (
    !host.announce ||
    order.indexOf(host.announceLevel) < order.indexOf(level)
  )
    return;
  host.live.announce(message);
  host.send('announce', { message });
}
