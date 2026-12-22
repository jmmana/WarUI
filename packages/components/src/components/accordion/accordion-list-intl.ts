import { WarAccordionState } from './accordion-list-state.js';
import {
  getAccordionMessages,
  getAccordionMessage,
  type WarAccordionPluralForms,
  type WarAccordionMessageResolution,
  accordionTemplate,
  type WarAccordionMessages,
} from './accordion-messages.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  accordionNumber,
  accordionDate,
  type WarAccordionWritingMode,
} from './accordion-intl.js';
import { devWarn } from '../../base/dev-warn.js';
import type { WarAccordionData } from './accordion-list-types.js';

/** Messages, counts, writing mode and header metadata. */
export abstract class WarAccordionIntl extends WarAccordionState {
  protected abstract getEntryKey(
    entry: WarAccordionData,
    index: number,
  ): string;
  #missingMessages = new Map<string, Set<string>>();
  #handleMissingMessage = (key: string, locale: string): void => {
    const keys = this.#missingMessages.get(locale) ?? new Set<string>();
    if (keys.has(key)) return;
    keys.add(key);
    this.#missingMessages.set(locale, keys);
    this.onMissingMessage?.(key, locale);
    devWarn('war-accordion-list', `Missing message ${key} for ${locale}`);
  };
  getMissingMessages(): Record<string, string[]> {
    return Object.fromEntries(
      [...this.#missingMessages].map(([locale, keys]) => [locale, [...keys]]),
    );
  }
  resolveMessage(key: string): WarAccordionMessageResolution {
    const resolved = getAccordionMessage(
      this.locale || 'en',
      key,
      this.fallbackLocales,
      this.messages,
      this.#handleMissingMessage,
    );
    return {
      text:
        typeof resolved.value === 'string'
          ? resolved.value
          : resolved.value.other,
      locale: resolved.locale,
    };
  }
  formatCount(
    count: number,
    message: string | WarAccordionPluralForms = this.localizedMessages
      .itemCount ?? '{count}',
  ): string {
    let category: Intl.LDMLPluralRule = 'other';
    try {
      category = new Intl.PluralRules(this.locale || 'en').select(count);
    } catch {
      /* Invalid locales use the other form. */
    }
    const template =
      typeof message === 'string'
        ? message
        : (message[category] ?? message.other);
    return accordionTemplate(template, {
      count: accordionNumber(this.locale || 'en', count, this.numberingSystem),
    });
  }
  getWritingMode(): WarAccordionWritingMode {
    const mode =
      this.ownerDocument?.defaultView?.getComputedStyle(this).writingMode;
    return mode === 'vertical-rl' || mode === 'vertical-lr'
      ? mode
      : 'horizontal-tb';
  }
  protected getHeaderMetadata(entry: WarAccordionData, index: number) {
    const meta = this.headerMeta[this.getEntryKey(entry, index)];
    if (!meta) return nothing;
    const date =
      meta.date === undefined
        ? undefined
        : accordionDate(
            this.locale || 'en',
            meta.date,
            this.metaFormat,
            this.numberingSystem,
            this.calendar,
          );
    return html`<span slot="metadata" lang=${this.locale || 'en'}
      >${meta.count === undefined ? nothing : accordionNumber(this.locale || 'en', meta.count, this.numberingSystem, this.metaFormat.number)}
      ${date ? html`<time datetime=${ifDefined(date.datetime)}>${date.text || this.resolveMessage('invalidDate').text}</time>` : nothing}</span
    >`;
  }
  get localizedMessages(): WarAccordionMessages {
    return getAccordionMessages(
      this.locale || 'en',
      this.fallbackLocales,
      this.messages,
      this.#handleMissingMessage,
    );
  }
}
