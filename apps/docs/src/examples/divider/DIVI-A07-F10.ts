import { dividerLocaleExample } from '../../lib/divider-locale-example.js';

export default dividerLocaleExample({
  featureId: 'DIVI-A07-F10',
  title: 'Locale-aware sorting and labels',
  description:
    'Sort names using locale collation and report the locale-specific order.',
  controls: [
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'sv',
      options: [
        { value: 'sv', label: 'sv' },
        { value: 'en', label: 'en' },
        { value: 'es', label: 'es' },
        { value: 'de', label: 'de' },
      ],
    },
  ],
  apiName: 'collator / sortLabels()',
  label(v) {
    return 'Names';
  },
  attributes(v) {
    return [['locale', String(v.locale)]];
  },
  sourceLabel: 'Names',
  sourceAttributes: [['locale', 'sv']],
  readout(el, v) {
    return [
      `locale: ${(el as HTMLElement & { effectiveLocale?: string }).effectiveLocale ?? el.lang}`,
      `direction: ${(el as HTMLElement & { resolvedDirection?: string }).resolvedDirection ?? getComputedStyle(el).direction}`,
      `order: ${(el as HTMLElement & { sortLabels?: (names: readonly string[]) => string[] }).sortLabels?.(['Örebro', 'Zebra', 'Åland', 'Ängelholm']).join(', ')}`,
      `abbreviation: ${(el as HTMLElement & { abbreviateLabel?: (value: string, max: number) => string }).abbreviateLabel?.('International Development', 8)}`,
    ];
  },
  setup(el, v) {},
});
