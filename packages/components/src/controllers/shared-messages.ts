import type { Message, MessageValues } from '@warlockcode/warui-core';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { getOwn, renderMessage } from '@warlockcode/warui-core/i18n/message-render';
import { en as common } from '@warlockcode/warui-core/i18n/messages/common';
import {
  messageLanguage,
  registeredMessage,
} from '@warlockcode/warui-core/i18n/registry';

/** Texts set with `setSharedMessages`, by language subtag. */
export const sharedOverrides = new Map<string, Record<string, Message>>();

const commonEnglish: Readonly<Record<string, Message>> = common;

function getSharedMessage(key: string, code: string): Message | undefined {
  const overrides = sharedOverrides.get(code);
  return (
    (overrides && getOwn(overrides, key)) ??
    registeredMessage(key, code) ??
    (code === 'en' ? getOwn(commonEnglish, key) : undefined)
  );
}

/**
 * The text `LocalizeController` shows when it has no catalog of its own: the
 * same order and fallbacks as `Messages.format`, without loaders.
 */
export function formatSharedMessage(
  key: string,
  locale: string,
  values: MessageValues = {},
): string {
  const normalized = resolveLocale(locale);
  const message = getSharedMessage(key, messageLanguage(normalized));
  if (message !== undefined) return renderMessage(message, values, normalized);
  const fallback = getSharedMessage(key, 'en');
  return fallback === undefined ? key : renderMessage(fallback, values, 'en');
}
