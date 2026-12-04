import { dividerLocaleExample } from '../../lib/divider-locale-example.js';

export default dividerLocaleExample({
  featureId: 'DIVI-A07-F07',
  title: 'Plural-aware messages',
  description:
    'Select locale plural categories and format count-bearing messages with fallbacks.',
  controls: [
    {
      name: 'count',
      label: 'Count',
      type: 'select',
      default: '5',
      options: [
        { value: '0', label: '0' },
        { value: '1', label: '1' },
        { value: '2', label: '2' },
        { value: '5', label: '5' },
        { value: '21', label: '21' },
      ],
    },
  ],
  apiName: 'pluralCategory / formatMessage()',
  label(v) {
    return 'Items';
  },
  attributes(v) {
    return [
      ['locale', 'pl'],
      ['count', String(v.count)],
    ];
  },
  sourceLabel: 'Items',
  sourceAttributes: [
    ['locale', 'pl'],
    ['count', '5'],
  ],
  readout(el, v) {
    return [
      `locale: ${(el as HTMLElement & { effectiveLocale?: string }).effectiveLocale ?? el.lang}`,
      `direction: ${(el as HTMLElement & { resolvedDirection?: string }).resolvedDirection ?? getComputedStyle(el).direction}`,
      `category: ${(el as HTMLElement & { pluralCategory?: (n: number) => string }).pluralCategory?.(Number(v.count))}; ${(el as HTMLElement & { formatMessage?: (k: string, x: Record<string, string | number>) => string }).formatMessage?.('dividerMoreChanges', { count: Number(v.count) })}`,
    ];
  },
  setup(el, v) {},
});
