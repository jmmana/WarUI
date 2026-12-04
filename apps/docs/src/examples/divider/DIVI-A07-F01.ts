import { dividerLocaleExample } from '../../lib/divider-locale-example.js';

export default dividerLocaleExample({
  featureId: 'DIVI-A07-F01',
  title: 'Right-to-left mirroring',
  description:
    'Mirror label layout and keyboard direction using explicit, inherited, or automatic text direction.',
  controls: [
    {
      name: 'direction',
      label: 'Direction',
      type: 'select',
      default: 'ltr',
      options: [
        { value: 'ltr', label: 'ltr' },
        { value: 'rtl', label: 'rtl' },
        { value: 'auto', label: 'auto' },
      ],
    },
  ],
  apiName: 'dir',
  label(v) {
    return 'Chapter';
  },
  attributes(v) {
    return [
      ['dir', String(v.direction)],
      ['resizable', true],
    ];
  },
  sourceLabel: 'Chapter',
  sourceAttributes: [
    ['dir', 'ltr'],
    ['resizable', true],
  ],
  readout(el, v) {
    return [
      `locale: ${(el as HTMLElement & { effectiveLocale?: string }).effectiveLocale ?? el.lang}`,
      `direction: ${(el as HTMLElement & { resolvedDirection?: string }).resolvedDirection ?? getComputedStyle(el).direction}`,
      `arrow: ${String(v.direction)}; reading order follows the rendered label`,
    ];
  },
  setup(el, v) {},
});
