import { WarInputGroupBaseLayoutProperties } from './input-group-base-layout-properties.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { pseudo } from './input-group-model.js';
import { getInputGroupHost } from './input-group-host.js';

/** Localized text and number formatting of the input group. */
export abstract class WarInputGroupBaseLocale extends WarInputGroupBaseLayoutProperties {
  private readonly localize = new LocalizeController(this);
  // ---- i18n ----------------------------------------------------------------

  private get language(): string {
    return this.locale || this.localize.locale;
  }
  private text(
    key: string,
    values: Record<string, string | number> = {},
  ): string {
    let text = this.messages?.[key];
    if (text === undefined) {
      text = this.localize.message(key, values);
    }
    for (const [name, value] of Object.entries(values))
      text = text.split(`{${name}}`).join(String(value));
    return this.pseudoLocale ? pseudo(text) : text;
  }
  /** Formats a number, date or currency amount with the group's locale. */
  formatted(value: number | Date): string {
    const host = getInputGroupHost(this);
    const options = {
      numberingSystem: this.numberingSystem || undefined,
    };
    if (value instanceof Date)
      return new Intl.DateTimeFormat(this.language, {
        ...options,
        calendar: this.calendar || undefined,
        timeZone: this.timeZone || undefined,
        ...(this.dateFormat ?? {}),
      }).format(value);
    const currency =
      this.pattern === 'currency'
        ? host.values.currency || this.currency
        : this.currency;
    return new Intl.NumberFormat(this.language, {
      ...options,
      ...(currency ? { style: 'currency', currency } : {}),
      ...(this.unit && !currency ? { style: 'unit', unit: this.unit } : {}),
      ...(this.numberFormat ?? {}),
    }).format(value);
  }
}
