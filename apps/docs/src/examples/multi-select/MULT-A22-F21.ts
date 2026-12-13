import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F21',
  'Dev-only performance advisories',
  'dev-warnings lists advisories such as missing virtualization for a long list.',
  [['dev-warnings', true]],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 3000 },
        (_, i) => `Item ${String(i).padStart(6, '0')}`,
      );
    },
    actions: [
      ['Advisories', (f) => ({ advisories: f.advisories() })],
      [
        'Enable virtual',
        (f) => {
          f.virtualScroll = true;
          return { advisories: f.advisories() };
        },
      ],
    ],
  },
);
