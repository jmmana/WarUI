/** Server markup and data adapters for apps; not part of the first load. */
import type { WarRadioGroupOption } from './types.js';

const formatEscapedHtml = (text: string) =>
  text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

/**
 * Server markup: native radios that work without scripts and that the element
 * reads as its options once it upgrades.
 */
export function renderRadioGroupStatic(config: {
  options: readonly WarRadioGroupOption[];
  name?: string;
  value?: string;
  label?: string;
}): string {
  const { options, name = 'choice', value = '', label = '' } = config;
  const radios = options
    .map(
      (option) =>
        `<label><input type="radio" name="${formatEscapedHtml(name)}" value="${formatEscapedHtml(option.value)}"` +
        `${option.value === value ? ' checked' : ''}${option.disabled ? ' disabled' : ''}>` +
        `${formatEscapedHtml(option.label ?? option.value)}</label>`,
    )
    .join('');
  return `<war-radio-group name="${formatEscapedHtml(name)}" value="${formatEscapedHtml(value)}" label="${formatEscapedHtml(label)}">${radios}</war-radio-group>`;
}

export interface WarRadioGroupAdapter<T> {
  fromModel(records: readonly T[]): WarRadioGroupOption[];
  toModel(value: string): T | undefined;
}

/** Converts application records to options and back. */
export function createRadioGroupAdapter<T>(
  value: (record: T) => string,
  label: (record: T) => string = value,
): WarRadioGroupAdapter<T> {
  const byValue = new Map<string, T>();
  return {
    fromModel(records) {
      byValue.clear();
      return records.map((record) => {
        byValue.set(value(record), record);
        return { value: value(record), label: label(record) };
      });
    },
    toModel: (key) => byValue.get(key),
  };
}

export const radioGroupAdapters = {
  strings: () => createRadioGroupAdapter<string>((text) => text),
  entries: () =>
    createRadioGroupAdapter<readonly [string, string]>(
      (entry) => entry[0],
      (entry) => entry[1],
    ),
};
