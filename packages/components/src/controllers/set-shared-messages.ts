import type { Message } from '@warlockcode/warui-core';
import { validateMessage } from '@warlockcode/warui-core/i18n/message-validate';
import { messageLanguage } from '@warlockcode/warui-core/i18n/registry';
import { sharedOverrides } from './shared-messages.js';

/**
 * Replaces or adds shared texts for a language. Invalid templates are skipped
 * and reported by key.
 */
export function setSharedMessages(
  locale: string,
  catalog: Readonly<Record<string, unknown>>,
): Record<string, string[]> {
  const code = messageLanguage(locale);
  const accepted: Record<string, Message> = { ...sharedOverrides.get(code) };
  const rejected: Record<string, string[]> = {};
  for (const [key, message] of Object.entries(catalog)) {
    const issues = validateMessage(message);
    if (issues.length) rejected[key] = issues;
    else accepted[key] = message as Message;
  }
  sharedOverrides.set(code, accepted);
  return rejected;
}
