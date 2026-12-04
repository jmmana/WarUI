import { dividerLocaleExample } from '../../lib/divider-locale-example.js';

export default dividerLocaleExample({
  featureId: 'DIVI-A07-F11',
  title: 'Pseudo-locale and layout testing',
  description:
    'Expand and mark pseudo-localized text so clipping and overflow are visible during QA.',
  controls: [
    {
      name: 'mode',
      label: 'Pseudo mode',
      type: 'select',
      default: 'expand',
      options: [
        { value: 'off', label: 'off' },
        { value: 'expand', label: 'expand' },
        { value: 'mirror', label: 'mirror' },
        { value: 'full', label: 'full' },
      ],
    },
  ],
  apiName: 'pseudoLocale',
  label(v) {
    return 'Long product heading';
  },
  attributes(v) {
    return [
      ['pseudo-locale', String(v.mode)],
      ['dir', 'auto'],
    ];
  },
  sourceLabel: 'Long product heading',
  sourceAttributes: [
    ['pseudo-locale', 'expand'],
    ['dir', 'auto'],
  ],
  readout(el, v) {
    return [
      `locale: ${(el as HTMLElement & { effectiveLocale?: string }).effectiveLocale ?? el.lang}`,
      `direction: ${(el as HTMLElement & { resolvedDirection?: string }).resolvedDirection ?? getComputedStyle(el).direction}`,
      `visual stress mode: ${String(v.mode)}; untranslated text is marked; accessible name stays the original`,
    ];
  },
  setup(el, v) {},
});
