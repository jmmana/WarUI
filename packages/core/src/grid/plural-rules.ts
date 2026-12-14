export type PluralCategory = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';
export type PluralForms = Partial<Record<PluralCategory, string>> & {
  readonly other: string;
};

/** Picks a CLDR plural form for `count` and replaces `{count}`. Missing forms fall back to `other`. */
export function pluralize(
  count: number,
  forms: PluralForms,
  locale?: string,
): string {
  const category = new Intl.PluralRules(locale).select(count);
  const template = forms[category] ?? forms.other;
  return template.replaceAll(
    '{count}',
    new Intl.NumberFormat(locale).format(count),
  );
}

/** Binds forms and locale once, for use in a grid status bar. */
export function createPluralizer(
  forms: PluralForms,
  locale?: string,
): (count: number) => string {
  return (count) => pluralize(count, forms, locale);
}
