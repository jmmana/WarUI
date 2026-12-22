/** First day of the week (0 = Sunday) and the days the first week of a year needs. */
export interface LocaleWeekInfo {
  firstDay: number;
  minimalDays: number;
}

const SATURDAY_REGIONS = ['AE', 'AF', 'BH', 'DZ', 'EG', 'IQ', 'IR', 'JO', 'KW', 'LY', 'OM', 'QA', 'SD', 'SY'];
const SUNDAY_REGIONS = ['US', 'CA', 'MX', 'BR', 'JP', 'IL', 'IN', 'AU', 'ZA', 'KR', 'PH', 'TW'];

/** Reads the week info from the Intl locale when the runtime supports it. */
function getIntlWeekInfo(locale: string): LocaleWeekInfo | undefined {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => LocaleWeekInfo;
      weekInfo?: LocaleWeekInfo;
    };
    const info = l.getWeekInfo?.() ?? l.weekInfo;
    if (info)
      return { firstDay: info.firstDay % 7, minimalDays: info.minimalDays };
  } catch {
    // fall through to the static table
  }
  return undefined;
}

/** Looks the week info up by region in the static table. */
function getRegionWeekInfo(locale: string): LocaleWeekInfo | undefined {
  const region = locale.split('-')[1]?.toUpperCase();
  if (region && SATURDAY_REGIONS.includes(region))
    return { firstDay: 6, minimalDays: 1 };
  if (region && SUNDAY_REGIONS.includes(region))
    return { firstDay: 0, minimalDays: 1 };
  return undefined;
}

/** The week conventions of a locale, or undefined when neither Intl nor the table knows them. */
export function localeWeekInfo(locale: string): LocaleWeekInfo | undefined {
  return getIntlWeekInfo(locale) ?? getRegionWeekInfo(locale);
}
