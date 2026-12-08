import {
  registerResultPageLocale,
  warResultPageLocales,
} from '@warlockcode/warui';
import { check, choice, part, resultDemo } from './result-page-example.js';

const dir = choice('dir', 'Direction', 'rtl', ['rtl', 'ltr']);
const locales = ['en', 'es', 'fr', 'de', 'ar', 'he', 'hi', 'zh', 'ja'];
const arabic = {
  heading: 'تعذّر إكمال الدفع',
  subtitle: 'حاول مرة أخرى بعد قليل.',
};
const actions = [{ label: 'إعادة المحاولة' }, { label: 'رجوع' }];

export const f01 = resultDemo({
  id: 'RESU-A07-F01',
  title: 'Right-to-left mirroring',
  expected: 'Actions, summary rows and the banner edge mirror in RTL.',
  props: {
    ...arabic,
    status: 'error',
    variant: 'banner',
    actions,
    locale: 'ar',
  },
  controls: [dir],
  from: (values) => ({ dir: String(values.dir) }),
});

export const f02 = resultDemo({
  id: 'RESU-A07-F02',
  title: 'Bidirectional text isolation',
  expected:
    'Mixed Arabic and Latin text keeps its own order and the code stays left to right.',
  props: {
    status: 'error',
    heading: 'خطأ في الملف report-2026.csv',
    subtitle: 'Invalid value: «قيمة» at row 12.',
    code: 'ERR-12/B',
  },
  controls: [dir],
  from: (values) => ({ dir: String(values.dir) }),
});

export const f03 = resultDemo({
  id: 'RESU-A07-F03',
  title: `Built-in strings in ${warResultPageLocales.length} languages`,
  expected:
    'The preset title, status name and buttons follow the locale; registerResultPageLocale adds a new one.',
  props: { preset: '404', details: 'GET /x', copyableCode: true },
  controls: [choice('locale', 'Locale', 'ja', [...warResultPageLocales, 'eo'])],
  from: (values) => {
    if (values.locale === 'eo')
      registerResultPageLocale('eo', {
        notFound: 'Paĝo ne trovita',
        details: 'Teknikaj detaloj',
        copy: 'Kopii kodon',
      });
    return { locale: String(values.locale) };
  },
});

export const f04 = resultDemo({
  id: 'RESU-A07-F04',
  title: 'Runtime lang and dir changes',
  expected:
    'Changing lang or dir on a parent updates texts and layout without re-creating the element.',
  props: { preset: 'offline', details: 'ping timeout' },
  setup({ target, button }) {
    for (const [lang, direction] of [
      ['es', 'ltr'],
      ['he', 'rtl'],
      ['de', 'ltr'],
    ] as const)
      button(`${lang} ${direction}`, () => {
        target.lang = lang;
        target.dir = direction;
      });
  },
});

export const f05 = resultDemo({
  id: 'RESU-A07-F05',
  title: 'Locale-aware numbers',
  expected:
    'Numeric summary values use the locale grouping; string codes are left untouched.',
  props: {
    heading: 'Import complete',
    code: 'JOB-1000000',
    meta: [
      { label: 'Rows', value: 1234567.5 },
      { label: 'Batch', value: '000123' },
    ],
  },
  controls: [
    choice('locale', 'Locale', 'de', ['en-US', 'de', 'en-IN', 'ar-EG']),
  ],
  from: (values) => ({ locale: String(values.locale) }),
});

const samples: Record<string, [string, string]> = {
  zh: ['付款成功', '收据已发送到您的邮箱，请注意查收。'],
  hi: ['भुगतान सफल हुआ', 'रसीद आपके ईमेल पर भेज दी गई है।'],
  vi: ['Thanh toán thành công', 'Biên nhận đã được gửi đến hộp thư của bạn.'],
};

export const f06 = resultDemo({
  id: 'RESU-A07-F06',
  title: 'CJK, Indic and accented scripts',
  expected:
    'Glyphs and stacked diacritics are not clipped, and long CJK text wraps.',
  props: { status: 'success', maxWidth: '16rem' },
  controls: [choice('script', 'Script', 'hi', Object.keys(samples))],
  from: (values) => {
    const [heading, subtitle] = samples[String(values.script)]!;
    return { heading, subtitle, locale: String(values.script) };
  },
});

export const f07 = resultDemo({
  id: 'RESU-A07-F07',
  title: 'Font stack token',
  expected: 'The whole result uses the fallback stack you provide.',
  props: { heading: 'Fonts: A a 漢 ह ع', subtitle: 'Multi-script sample' },
  controls: [
    choice('font', 'Stack', 'serif', [
      'serif',
      'system-ui, "Noto Sans Arabic", sans-serif',
      'monospace',
    ]),
  ],
  setup({ element, values }) {
    element.style.setProperty('--war-resu-font-family', String(values.font));
  },
});

export const f08 = resultDemo({
  id: 'RESU-A07-F08',
  title: 'Action alignment in both directions',
  expected:
    'start and end are logical: they swap sides in RTL, and long labels wrap.',
  props: {
    heading: 'Alignment',
    actions: [
      { label: 'Einstellungen speichern und fortfahren' },
      { label: 'Abbrechen' },
    ],
  },
  controls: [dir, choice('actionsAlign', 'Align', 'start', ['start', 'end'])],
  from: (values) => ({
    dir: String(values.dir),
    actionsAlign: String(values.actionsAlign) as 'start',
  }),
});

export const f09 = resultDemo({
  id: 'RESU-A07-F09',
  title: 'Localized accessible text',
  expected:
    'The hidden status name changes with the locale; your label names the region.',
  props: { status: 'warning', heading: 'Quota', label: 'Aviso de cuota' },
  setup({ element, button, log }) {
    for (const locale of ['es', 'fr', 'ja'])
      button(locale, async () => {
        element.locale = locale;
        await element.updateComplete;
        log(
          `announced: ${element.shadowRoot!.querySelector('.message .sr')!.textContent}; region: ${part(element, 'base').getAttribute('aria-label')}`,
        );
      });
  },
});

export const f10 = resultDemo({
  id: 'RESU-A07-F10',
  title: 'Stable geometry across locales',
  expected: 'Icon box and button height measure the same in every language.',
  props: { preset: '500', actions: [{ label: 'OK' }] },
  setup({ element, button, log }) {
    button('Measure all locales', async () => {
      const sizes = new Set<string>();
      for (const locale of locales) {
        element.locale = locale;
        await element.updateComplete;
        sizes.add(
          `icon ${part(element, 'icon').offsetHeight}px, button ${part(element, 'action').offsetHeight}px`,
        );
      }
      log(
        `${locales.length} locales, distinct sizes: ${[...sizes].join(' | ')}`,
      );
    });
  },
});

export const f11 = resultDemo({
  id: 'RESU-A07-F11',
  title: 'Details stay left to right',
  expected: 'In an RTL page the stack trace keeps its LTR order.',
  props: {
    ...arabic,
    status: 'error',
    dir: 'rtl',
    locale: 'ar',
    detailsExpanded: true,
    details: 'at pay (checkout.ts:41)\n  status=502 retry=false',
  },
});

export const f12 = resultDemo({
  id: 'RESU-A07-F12',
  title: 'Mirrored banner',
  expected: 'The colored edge and the icon move to the right side in RTL.',
  props: { ...arabic, variant: 'banner', status: 'warning', locale: 'ar' },
  controls: [check('rtl', 'Right to left', true)],
  from: (values) => ({ dir: values.rtl === true ? 'rtl' : 'ltr' }),
});
