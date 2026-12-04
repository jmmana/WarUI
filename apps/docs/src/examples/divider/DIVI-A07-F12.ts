import { dividerLocaleExample } from '../../lib/divider-locale-example.js';

export default dividerLocaleExample({
  featureId: 'DIVI-A07-F12',
  title: 'Vertical and complex scripts',
  description:
    'Apply vertical writing modes and a tall-script locale without clipping label content.',
  controls: [
    {
      name: 'mode',
      label: 'Writing mode',
      type: 'select',
      default: 'vertical-rl',
      options: [
        { value: 'horizontal-tb', label: 'horizontal-tb' },
        { value: 'vertical-rl', label: 'vertical-rl' },
        { value: 'vertical-lr', label: 'vertical-lr' },
      ],
    },
  ],
  apiName: 'writingMode / lineHeight',
  label(v) {
    return '日本語の見出し';
  },
  attributes(v) {
    return [
      ['locale', 'ja-JP'],
      ['writing-mode', String(v.mode)],
      ['label-orientation', 'upright'],
    ];
  },
  sourceLabel: '日本語の見出し',
  sourceAttributes: [
    ['locale', 'ja-JP'],
    ['writing-mode', 'vertical-rl'],
    ['label-orientation', 'upright'],
  ],
  readout(el, v) {
    return [
      `locale: ${(el as HTMLElement & { effectiveLocale?: string }).effectiveLocale ?? el.lang}`,
      `direction: ${(el as HTMLElement & { resolvedDirection?: string }).resolvedDirection ?? getComputedStyle(el).direction}`,
      `writing mode: ${(el.shadowRoot?.querySelector('[part="text"]') as HTMLElement | null)?.style.writingMode}; full text is retained`,
    ];
  },
  setup(el, v) {},
});
