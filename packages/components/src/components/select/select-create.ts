import type { Item } from './select-model.js';

/** Splits typed or pasted text on any of the separator characters. */
export function tokens(text: string, separators: string): string[] {
  if (!separators) return [text];
  const escaped = separators.replace(/[\\\]^-]/g, '\\$&');
  return text.split(new RegExp(`[${escaped}\\n\\r]`));
}

export const fold = (text: string, locale?: string) =>
  text.normalize('NFC').trim().toLocaleLowerCase(locale);

/** The existing option a typed text would duplicate. */
export const duplicate = (
  items: readonly Item[],
  text: string,
  locale?: string,
) => items.find((item) => fold(item.label, locale) === fold(text, locale));

export const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | null)?.then === 'function';
