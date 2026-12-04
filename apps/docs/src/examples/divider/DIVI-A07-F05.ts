import { dividerLocaleExample } from '../../lib/divider-locale-example.js';

export default dividerLocaleExample({
  featureId: 'DIVI-A07-F05',
  title: 'Bidirectional text',
  description:
    'Isolate mixed Arabic, Latin, digits, and punctuation while detecting label direction.',
  controls: [
    {
      name: 'sample',
      label: 'Mixed-direction sample',
      type: 'select',
      default: 'نسخة Product (42)',
      options: [
        { value: 'نسخة Product (42)', label: 'نسخة Product (42)' },
        { value: 'Invoice #١٢', label: 'Invoice #١٢' },
        { value: 'Product (42) — نسخة', label: 'Product (42) — نسخة' },
      ],
    },
  ],
  apiName: 'bidi / dir=auto',
  label(v) {
    return String(v.sample);
  },
  attributes(v) {
    return [['dir', 'auto']];
  },
  sourceLabel: 'Example',
  sourceAttributes: [['dir', 'auto']],
  readout(el, v) {
    return [
      `locale: ${(el as HTMLElement & { effectiveLocale?: string }).effectiveLocale ?? el.lang}`,
      `direction: ${(el as HTMLElement & { resolvedDirection?: string }).resolvedDirection ?? getComputedStyle(el).direction}`,
      `direction: ${(el as HTMLElement & { resolvedDirection?: string }).resolvedDirection}; label text remains unchanged`,
    ];
  },
  setup(el, v) {},
});
