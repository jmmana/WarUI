/** Locale helpers handed to `template` and `loadContent`. */
export interface WarPopoverFormatters {
  locale: string;
  number(value: number, options?: Intl.NumberFormatOptions): string;
  currency(value: number, currency: string): string;
  unit(value: number, unit: string): string;
  date(value: Date | number, options?: Intl.DateTimeFormatOptions): string;
  plural(
    count: number,
    forms: Partial<Record<Intl.LDMLPluralRule, string>>,
  ): string;
  sort(values: readonly string[]): string[];
  list(values: readonly string[]): string;
}

export interface PopoverFormatSettings {
  numberingSystem?: string | undefined;
  calendar?: string | undefined;
  timeZone?: string | undefined;
}

export function popoverFormatters(
  locale: string,
  settings: PopoverFormatSettings = {},
): WarPopoverFormatters {
  let tag = new Intl.Locale(locale || 'en');
  tag = new Intl.Locale(tag.toString(), {
    ...(settings.numberingSystem
      ? { numberingSystem: settings.numberingSystem }
      : {}),
    ...(settings.calendar ? { calendar: settings.calendar } : {}),
  });
  const id = tag.toString();
  const number = (value: number, options?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat(id, options).format(value);
  return {
    locale: id,
    number,
    currency: (value, currency) =>
      number(value, { style: 'currency', currency }),
    unit: (value, unit) => number(value, { style: 'unit', unit }),
    date: (value, options) =>
      new Intl.DateTimeFormat(id, {
        dateStyle: 'long',
        ...(settings.timeZone ? { timeZone: settings.timeZone } : {}),
        ...options,
      }).format(value),
    plural: (count, forms) =>
      (forms[new Intl.PluralRules(id).select(count)] ?? forms.other ?? '#')
        .split('#')
        .join(number(count)),
    sort: (values) => [...values].sort(new Intl.Collator(id).compare),
    list: (values) => new Intl.ListFormat(id).format(values),
  };
}

const ACCENTS: Record<string, string> = {
  a: 'á',
  e: 'é',
  i: 'í',
  o: 'ó',
  u: 'ú',
  c: 'ç',
  n: 'ñ',
  y: 'ý',
};

/** Expands and accents a string so untranslated or clipped text is easy to spot. */
export function pseudo(text: string): string {
  const accented = text.replace(/[aeioucny]/g, (c) => ACCENTS[c] ?? c);
  return `⟦${accented}${'~'.repeat(Math.ceil(text.length / 3))}⟧`;
}

/** Parses markup and removes scripts, frames, event handlers and script URLs. */
export function sanitizeHtml(markup: string, doc: Document): DocumentFragment {
  const template = doc.createElement('template');
  template.innerHTML = markup;
  const fragment = template.content;
  fragment
    .querySelectorAll('script,style,iframe,object,embed,link,meta,base,form')
    .forEach((node) => node.remove());
  for (const element of fragment.querySelectorAll('*'))
    for (const { name, value } of [...element.attributes])
      if (
        name.startsWith('on') ||
        name === 'srcdoc' ||
        /^(javascript|vbscript|data:text)/i.test(
          value.replace(/[\u0000- ]/g, ''),
        )
      )
        element.removeAttribute(name);
  return fragment;
}
