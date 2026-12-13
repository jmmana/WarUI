import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA12: Record<string, PivotSpec> = {
  'PIVO-A12-F01': [
    'Externalized UI Strings with Default Locale Pack',
    'Every UI string comes from a locale pack keyed by localeKeys. getLocalizedText(key, params) returns the active string; unknown keys return the key and are listed by getMissingKeys().',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        locale: 'en',
      },
      actions: {
        'Grand total': (el: any) => {
          (window as any).__t = el.getLocalizedText('grandTotal');
        },
        'Unknown key': (el: any) => {
          (window as any).__t = el.getLocalizedText('nope');
        },
      },

      state: (el: any) =>
        String((window as any).__t ?? '') +
        ' | ' +
        JSON.stringify(el.getMissingKeys()),
    },
  ],
  'PIVO-A12-F02': [
    'Custom Locale Packs and Partial Overrides',
    'registerLocalePack adds a pack; missing keys fall back through the region, the language, fallbackLocales and English. localeOverrides replaces single strings.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        locale: 'fr-CA',
      },
      actions: {
        'Register fr': (el: any) => {
          el.constructor.registerLocalePack('fr', {
            grandTotal: 'Total general',
          });
          (window as any).__t = el.getLocalizedText('grandTotal');
        },
        Override: (el: any) => {
          el.i18n = { localeOverrides: { grandTotal: 'Tout' } };
          (window as any).__t = el.getLocalizedText('grandTotal');
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A12-F03': [
    'Intl Number Formatting for Aggregates',
    'Values format through Intl.NumberFormat with the grid locale. formatLocaleValue(value, measureId) applies the measure formatOptions; invalid options warn and fall back.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        locale: 'de-DE',
      },
      actions: {
        'de-DE': (el: any) => {
          el.locale = 'de-DE';
          (window as any).__t = el.formatLocaleValue(1234567.891);
        },
        'en-US': (el: any) => {
          el.locale = 'en-US';
          (window as any).__t = el.formatLocaleValue(1234567.891);
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A12-F04': [
    'Per-Measure Currency, Percent and Unit Formatting',
    'Each measure can carry its own style (currency, percent, unit), currency and currencyDisplay; the locale decides symbols and separators.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        locale: 'de-DE',
        i18n: {
          formatOptions: { revenue: { style: 'currency', currency: 'EUR' } },
        },
      },
      actions: {
        'Format 1234.5': (el: any) => {
          (window as any).__t = el.formatLocaleValue(1234.5, 'revenue');
        },
        'Name display': (el: any) => {
          el.i18n = {
            formatOptions: {
              revenue: {
                style: 'currency',
                currency: 'EUR',
                currencyDisplay: 'name',
              },
            },
          };
          (window as any).__t = el.formatLocaleValue(1234.5, 'revenue');
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A12-F05': [
    'Localized Date Members and Date Group Labels',
    'Month, weekday, year and day labels use Intl.DateTimeFormat with the locale and time zone.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        locale: 'es',
      },
      actions: {
        'Month (es)': (el: any) => {
          el.locale = 'es';
          (window as any).__t = el.getDateGroupLabel(
            new Date(Date.UTC(2024, 6, 15)),
            'month',
          );
        },
        'Weekday (de)': (el: any) => {
          el.locale = 'de';
          (window as any).__t = el.getDateGroupLabel(
            new Date(Date.UTC(2024, 6, 15)),
            'weekday',
          );
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A12-F06': [
    'Collation-Aware Member Sorting',
    'Members sort with Intl.Collator for the locale: accents, numeric strings and case order follow collator options.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        locale: 'de',
        i18n: { collator: { numeric: true } },
      },
      actions: {
        'Sort labels': (el: any) => {
          (window as any).__t = JSON.stringify(
            el.sortMemberLabels(['x10', 'Zebra', 'Äpfel', 'x9', 'Apfel']),
          );
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A12-F07': [
    'Locale-Specific Week Start and Week Numbering',
    'The week starts on the day the locale uses (or weekStart); numbering is ISO, US or locale based.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        locale: 'de-DE',
      },
      actions: {
        'ISO week': (el: any) => {
          el.i18n = { weekNumbering: 'iso' };
          (window as any).__t = el.getDateGroupLabel(
            new Date(Date.UTC(2024, 11, 30)),
            'week',
          );
        },
        'US week': (el: any) => {
          el.i18n = { weekNumbering: 'us', weekStart: 7 };
          (window as any).__t = el.getDateGroupLabel(
            new Date(Date.UTC(2024, 0, 1)),
            'week',
          );
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A12-F08': [
    'Fiscal Year Start Month',
    'fiscalCalendar.startMonth moves the fiscal year; yearLabeling start or end decides the year label.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        i18n: { fiscalCalendar: { startMonth: 7, yearLabeling: 'end' } },
      },
      actions: {
        'FY of Aug 2024': (el: any) => {
          (window as any).__t =
            el.getDateGroupLabel(
              new Date(Date.UTC(2024, 7, 15)),
              'fiscalYear',
            ) +
            ' ' +
            el.getDateGroupLabel(
              new Date(Date.UTC(2024, 7, 15)),
              'fiscalQuarter',
            );
        },
        'Label by start': (el: any) => {
          el.i18n = {
            fiscalCalendar: { startMonth: 7, yearLabeling: 'start' },
          };
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A12-F09': [
    'Retail 4-4-5 and Custom Fiscal Period Calendars',
    'A retail calendar places each date in a 4-4-5 style quarter and period; the year ends on a chosen weekday of a month, and a 53rd leap week is appended when the year has 53 weeks.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        i18n: {
          fiscalCalendar: {
            type: 'retail',
            pattern: [4, 4, 5],
            yearEnd: { month: 1, weekday: 6, rule: 'last' },
          },
        },
      },
      actions: {
        'Label Jun 15 2024': (el: any) => {
          (window as any).__t =
            el.getDateGroupLabel(
              new Date(Date.UTC(2024, 5, 15)),
              'fiscalYear',
            ) +
            ' ' +
            el.getDateGroupLabel(
              new Date(Date.UTC(2024, 5, 15)),
              'fiscalQuarter',
            );
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A12-F10': [
    'Plural Rules and Parameterized Messages',
    'Messages use ICU-style plural syntax with the plural categories of the active locale, so 1 row and 2 rows read correctly in every language.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        locale: 'en',
      },
      actions: {
        '1 match': (el: any) => {
          (window as any).__t = el.getLocalizedText('filterMatches', {
            count: 1,
          });
        },
        '5 matches': (el: any) => {
          (window as any).__t = el.getLocalizedText('filterMatches', {
            count: 5,
          });
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A12-F11': [
    'Runtime Locale Switching Without State Loss',
    'switchLocale(code) fires war-before-locale-change (cancelable) and war-locale-change; layout, filters, sorts and expansion are kept.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        rows: ['region', 'category'],
        locale: 'en',
      },
      actions: {
        'Switch to de': (el: any) => {
          void el.switchLocale('de');
        },
        'Switch to en': (el: any) => {
          void el.switchLocale('en');
        },
      },
      events: ['war-before-locale-change', 'war-locale-change'],
      state: (el: any) => el.locale + ' ' + JSON.stringify(el.getLayout().rows),
    },
  ],
  'PIVO-A12-F12': [
    'RTL Mirroring of Pivot Headers and Layout',
    'The direction option (or the inherited dir) mirrors headers and layout using logical properties; the sticky row headers move to the right.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { direction: 'rtl' },
      },
      actions: {
        RTL: (el: any) => {
          el.a11y = { ...el.a11y, direction: 'rtl' };
        },
        LTR: (el: any) => {
          el.a11y = { ...el.a11y, direction: 'ltr' };
        },
      },

      state: (el: any) => el.getAttribute('dir') ?? '-',
    },
  ],
  'PIVO-A12-F13': [
    'RTL Field List and Drag-and-Drop Zones',
    'In RTL the field list and drop zones mirror, and drops keep their meaning because zones use logical order.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        fieldList: { enabled: true },
        a11y: { direction: 'rtl' },
      },
      actions: {
        'Show field list': (el: any) => el.showFieldList(),
        LTR: (el: any) => {
          el.a11y = { ...el.a11y, direction: 'ltr' };
        },
      },

      state: (el: any) => el.getAttribute('dir') ?? '-',
    },
  ],
  'PIVO-A12-F14': [
    'Mirrored Expand/Collapse Icons and Arrow-Key Navigation',
    'Directional icons carry data-mirrorable and flip in RTL; Left and Right swap for navigation and expand/collapse.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        rows: ['region', 'category'],
        a11y: { ariaLabel: 'Sales pivot', direction: 'rtl' },
      },
      actions: {
        'Collapse all': (el: any) => el.collapseAll(),
        'Focus (2, 0)': (el: any) => el.focusCellA11y(2, 0),
      },

      state: (el: any) => JSON.stringify(el.getFocusedCell() ?? null),
    },
  ],
  'PIVO-A12-F15': [
    'Bidirectional Text Isolation in Members',
    'Members render with dir=auto and unicode-bidi isolate; isolateMember wraps text in directional isolates so mixed text cannot reorder neighbours.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        a11y: { ariaLabel: 'Sales pivot', bidiIsolation: true },
      },
      actions: {
        Isolate: (el: any) => {
          (window as any).__t = JSON.stringify(el.isolateMember('Acme'));
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A12-F16': [
    'Native Numbering Systems',
    'numberingSystem (or the -u-nu- locale extension) renders Arabic-Indic, Devanagari and other digits; search and parsing normalise them to ASCII.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        i18n: { numberingSystem: 'arab' },
      },
      actions: {
        'Format 12345': (el: any) => {
          (window as any).__t = el.formatLocaleValue(12345);
        },
        'Latin digits': (el: any) => {
          el.i18n = {};
          (window as any).__t = el.formatLocaleValue(12345);
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A12-F17': [
    'Locale-Aware Member Search and Filtering',
    'matchesMember compares with Intl.Collator sensitivity (base ignores accents and case), supports contains or startsWith, and normalises native digits.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        i18n: { searchSensitivity: 'base' },
      },
      actions: {
        'Match zur in Zürich': (el: any) => {
          (window as any).__t = String(el.matchesMember('Zürich', 'zur'));
        },
        'Variant sensitivity': (el: any) => {
          el.i18n = { searchSensitivity: 'variant' };
          (window as any).__t = String(el.matchesMember('Zürich', 'zur'));
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A12-F18': [
    'Localized Accessibility Strings and Announcements',
    'Accessibility strings and announcements come from the same pack, the lang attribute follows the locale, and announcements update when the locale changes.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        locale: 'es',
        a11y: { ariaLabel: 'Sales pivot' },
      },
      actions: {
        Announce: (el: any) =>
          el.announceMessage(
            el.getLocalizedText('filterMatches', { count: 2 }),
          ),
      },

      state: (el: any) =>
        (el.getAttribute('lang') ?? '-') +
        ' ' +
        (el.shadowRoot.querySelector('[data-a11y-live]')?.textContent ?? ''),
    },
  ],
  'PIVO-A12-F19': [
    'Offline, Telemetry-Free Locale Loading',
    'localeLoader supplies a pack from a bundled module or a local asset; failures fire war-locale-load-error and keep the previous locale. No network request is made by the grid.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        i18n: {
          localeLoader: (c: string) =>
            Promise.resolve({ grandTotal: 'Totale generale (' + c + ')' }),
        },
      },
      actions: {
        'Load it': (el: any) => {
          void el.switchLocale('it');
        },
      },
      events: ['war-locale-load-error'],
      state: (el: any) => el.locale + ' ' + el.getLocalizedText('grandTotal'),
    },
  ],
  'PIVO-A12-F20': [
    'Pseudo-Localization and Missing-Key Diagnostics',
    'locale qps-ploc accents, expands and brackets every string so truncation and hard-coded text show up; qps-plocm also mirrors. missingKeyHandler and getMissingKeys report absent keys.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        locale: 'qps-ploc',
      },
      actions: {
        'Pseudo text': (el: any) => {
          (window as any).__t = el.getLocalizedText('grandTotal');
        },
        'Missing key': (el: any) => {
          el.getLocalizedText('zzz');
          (window as any).__t = JSON.stringify(el.getMissingKeys());
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A12-F21': [
    'Locale-Faithful Copy and Export',
    'The CSV delimiter follows the decimal separator (semicolon when the decimal is a comma), the BOM and sheet direction are configurable, and fields containing the delimiter are quoted.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        locale: 'de-DE',
      },
      actions: {
        'CSV line': (el: any) => {
          (window as any).__t = el.toLocaleCsvLine(['a;b', '1,5']);
        },
        Defaults: (el: any) => {
          (window as any).__t = JSON.stringify(el.getLocaleExportDefaults());
        },
      },

      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
};
