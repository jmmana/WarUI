import { loadFeature } from '../../base/features.js';
import { type MessageValues, validateMessage, formatMessage } from '@warlockcode/warui-core/i18n/catalog';
import { pseudoCheckboxGroupText } from './checkbox-group-locale.js';
import type { WarCheckboxGroupOption } from './checkbox-group-types.js';
import { formatNumber, formatRelativeTime, formatDate } from '@warlockcode/warui-core/i18n/formatters';
import { formatOptionValue } from './checkbox-group-options.js';
import { getCheckboxGroupHost } from './checkbox-group-host.js';
import { CheckboxGroupBaseState } from './checkbox-group-base-state.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Texts, locale formatting, appearance and form sync of the checkbox group. */
export abstract class CheckboxGroupBaseFormat extends CheckboxGroupBaseState {
  /** Built-in text, honouring `messages` overrides and the pseudo-locale. */
  private text(key: string, values?: MessageValues): string {
    const host = getCheckboxGroupHost(this);
    const override = host.messages?.[key];
    const message =
      override !== undefined && !validateMessage(override).length
        ? formatMessage(override, host.localize.locale, values)
        : host.localize.message(key, values);
    return host.pseudoLocale ? pseudoCheckboxGroupText(message) : message;
  }


  private get formatLocale(): string {
    const host = getCheckboxGroupHost(this);
    const base = host.numberLocale || host.localize.locale;
    try {
      const options: Intl.LocaleOptions = {};
      if (host.numberingSystem) options.numberingSystem = host.numberingSystem;
      if (host.calendar) options.calendar = host.calendar;
      return new Intl.Locale(base, options).toString();
    } catch {
      return host.localize.locale;
    }
  }


  private get textDirection(): 'ltr' | 'rtl' {
    const host = getCheckboxGroupHost(this);
    return host.pseudoLocale ? 'rtl' : host.localize.direction;
  }


  /** Formats the count, amount and date of one option for the active locale. */
  formatOptionValues(option: WarCheckboxGroupOption): string[] {
    const host = getCheckboxGroupHost(this);
    const locale = this.formatLocale;
    const parts: string[] = [];
    if (typeof option.amount === 'number') {
      const options: Intl.NumberFormatOptions = host.currency
        ? { style: 'currency', currency: host.currency }
        : host.unit
          ? { style: 'unit', unit: host.unit }
          : host.numberOptions;
      try {
        parts.push(formatNumber(option.amount, locale, options));
      } catch {
        parts.push(formatNumber(option.amount, locale));
      }
    }
    const raw = option.date;
    if (typeof raw === 'string' || raw instanceof Date) {
      const date = new Date(raw);
      if (!Number.isNaN(date.getTime())) {
        parts.push(
          host.dateFormat === 'relative'
            ? formatRelativeTime(
                Math.round((date.getTime() - host.clock()) / 86_400_000),
                'day',
                locale,
                { numeric: 'auto' },
              )
            : formatDate(date, locale, {
                dateStyle: host.dateFormat,
                timeZone: host.timeZone || undefined,
              }),
        );
      }
    }
    return parts;
  }


  private sortOptions(
    options: WarCheckboxGroupOption[],
  ): WarCheckboxGroupOption[] {
    const host = getCheckboxGroupHost(this);
    if (host.sort !== 'asc' && host.sort !== 'desc') return options;
    const collator = new Intl.Collator(host.localize.locale, { numeric: true });
    const sign = host.sort === 'asc' ? 1 : -1;
    return [...options].sort(
      (a, b) =>
        (a.group ?? '').localeCompare(b.group ?? '') ||
        sign * collator.compare(a.label ?? '', b.label ?? ''),
    );
  }


  private syncAppearance(): void {
    const host = getCheckboxGroupHost(this);
    const theme =
      host.theme ||
      this.closest('[data-war-theme]')?.getAttribute('data-war-theme') ||
      '';
    const density =
      host.density ||
      this.closest('[data-war-density]')?.getAttribute('data-war-density') ||
      '';
    const states: Record<string, string | undefined> = {
      'data-war-theme-active': theme || undefined,
      'data-war-density-active': density || undefined,
      'data-selection': host.selectionState,
      'data-empty': host.mappedOptions().length ? undefined : '',
      'data-loading': host.loading ? '' : undefined,
      'data-invalid': host.error || !host.valid ? '' : undefined,
    };
    // A theme or density can also come from an ancestor.
    if (theme || density) void loadFeature(this, 'appearance');
    for (const [name, value] of Object.entries(states)) {
      if (value === undefined) this.removeAttribute(name);
      else this.setAttribute(name, value);
    }
    // CSSOM writes stay valid under a strict style-src policy.
    const list = this.renderRoot.querySelector<HTMLElement>('[part="options"]');
    const columns = host.effectiveColumns;
    const height = host.effectiveMaxHeight;
    list?.style.setProperty(
      'grid-template-columns',
      columns ? `repeat(${columns},minmax(0,1fr))` : '',
    );
    list?.style.setProperty('max-block-size', height ? `${height}px` : '');
    list?.style.setProperty('overflow', height ? 'auto' : '');
  }


  formResetCallback(): void {
    const host = getCheckboxGroupHost(this);
    host.resetState();
  }


  formDisabledCallback(disabled: boolean): void {
    const host = getCheckboxGroupHost(this);
    host.disabled = disabled;
  }


  private syncForm(): void {
    const host = getCheckboxGroupHost(this);
    if (!host.internals) return;
    if (host.disabled || !host.name) setInternalsFormValue(host.internals, null);
    else {
      const formData = new FormData();
      for (const value of host.selectedValues)
        formData.append(host.name, formatOptionValue(value));
      setInternalsFormValue(host.internals, formData);
    }
    const anchor =
      this.renderRoot.querySelector<HTMLInputElement>(
        'input[type="checkbox"]',
      ) ?? undefined;
    if (host.disabled) setInternalsValidity(host.internals, {});
    else if (host.selectedCount < host.effectiveMinimum) {
      const valueMissing = host.required && host.selectedCount === 0;
      setInternalsValidity(
        host.internals,
        valueMissing ? { valueMissing: true } : { rangeUnderflow: true },
        host.limitMessage(),
        anchor,
      );
    } else if (host.selectedCount > host.effectiveMaximum) {
      setInternalsValidity(
        host.internals,
        { rangeOverflow: true },
        host.limitMessage(),
        anchor,
      );
    } else setInternalsValidity(host.internals, {});
  }
}
