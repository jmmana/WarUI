import { dividerLocaleExample } from '../../lib/divider-locale-example.js';

export default dividerLocaleExample({
  featureId: 'DIVI-A07-F06',
  title: 'Numbering systems and digits',
  description:
    'Display native digits while leaving the source count as a plain value.',
  controls: [
    {
      name: 'system',
      label: 'Numbering system',
      type: 'select',
      default: 'arab',
      options: [
        { value: 'latn', label: 'latn' },
        { value: 'arab', label: 'arab' },
        { value: 'deva', label: 'deva' },
      ],
    },
  ],
  apiName: 'numberingSystem',
  label(v) {
    return 'Count';
  },
  attributes(v) {
    return [
      ['locale', 'ar-EG'],
      ['numbering-system', String(v.system)],
      ['count', '12345'],
    ];
  },
  sourceLabel: 'Count',
  sourceAttributes: [
    ['locale', 'ar-EG'],
    ['numbering-system', 'arab'],
    ['count', '12345'],
  ],
  readout(el, v) {
    return [
      `locale: ${(el as HTMLElement & { effectiveLocale?: string }).effectiveLocale ?? el.lang}`,
      `direction: ${(el as HTMLElement & { resolvedDirection?: string }).resolvedDirection ?? getComputedStyle(el).direction}`,
      `source count: ${(el as HTMLElement & { count?: string }).count}; display: ${el.shadowRoot?.querySelector('[part="text"]')?.textContent?.trim()}`,
    ];
  },
  setup(el, v) {},
});
