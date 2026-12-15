import type { MessageValues } from '@warlockcode/warui-core';
import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import { LocalizeController } from '../../controllers/localize-controller.js';

/** Messages whose `count` selects a plural form: the number stays numeric so CLDR rules apply. */
const PLURAL_KEYS = new Set([
  'cardSelectedCount',
  'cardGroupResults',
  'cardMoreActions',
]);

const RTL_LETTER = /[֐-ࣿיִ-﷿ﹰ-﻿]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong character of a text, if it has one. */
export function firstStrong(text: string): 'ltr' | 'rtl' | undefined {
  for (const char of text) {
    if (RTL_LETTER.test(char)) return 'rtl';
    if (LETTER.test(char)) return 'ltr';
  }
  return undefined;
}

/** Wraps user text in a first-strong isolate when its direction differs from the surrounding one. */
export function isolate(text: string, surrounding: 'ltr' | 'rtl'): string {
  const own = firstStrong(text);
  return own && own !== surrounding ? `⁨${text}⁩` : text;
}

/** LocalizeController that formats counts with Intl and isolates user text in messages. */
export class CardLocalize extends LocalizeController {
  override message(key: string, values?: MessageValues): string {
    if (!values) return super.message(key);
    const next: Record<string, string | number> = {};
    for (const [name, value] of Object.entries(values)) {
      if (typeof value === 'number') {
        next[name] = formatNumber(value, this.locale);
        // Plural messages select the form with the numeric `count` and print the formatted `{n}`.
        if (name === 'count' && PLURAL_KEYS.has(key)) {
          next['count'] = value;
          next['n'] = formatNumber(value, this.locale);
        }
      } else {
        next[name] = isolate(value, this.direction);
      }
    }
    return super.message(key, next);
  }
}

/** Whether a card element lays out right-to-left: an explicit `dir` wins, then the computed direction. */
export function isRtl(
  host: Element,
  localize: LocalizeController,
  computed: 'ltr' | 'rtl',
): boolean {
  return host.hasAttribute('dir')
    ? localize.direction === 'rtl'
    : localize.direction === 'rtl' || computed === 'rtl';
}
