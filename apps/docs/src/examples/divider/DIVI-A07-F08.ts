import { dividerLocaleExample } from '../../lib/divider-locale-example.js';

export default dividerLocaleExample({
  featureId: 'DIVI-A07-F08',
  title: 'Locale switching at run time',
  description:
    'Change locale while the divider retains its collapsed state and focused control.',
  controls: [
    {
      name: 'locale',
      label: 'Language',
      type: 'select',
      default: 'ar',
      options: [
        { value: 'en', label: 'en' },
        { value: 'es', label: 'es' },
        { value: 'ar', label: 'ar' },
        { value: 'de', label: 'de' },
      ],
    },
  ],
  apiName: 'localechange',
  label(v) {
    return 'Section';
  },
  attributes(v) {
    return [
      ['locale', String(v.locale)],
      ['collapsible', true],
      ['expanded', false],
    ];
  },
  sourceLabel: 'Section',
  sourceAttributes: [
    ['locale', 'ar'],
    ['collapsible', true],
    ['expanded', false],
  ],
  readout(el, v) {
    return [
      `locale: ${(el as HTMLElement & { effectiveLocale?: string }).effectiveLocale ?? el.lang}`,
      `direction: ${(el as HTMLElement & { resolvedDirection?: string }).resolvedDirection ?? getComputedStyle(el).direction}`,
      `expanded: ${el.getAttribute('aria-expanded')}; focus remains on the toggle after locale updates`,
    ];
  },
  setup(el, v) {},
});
