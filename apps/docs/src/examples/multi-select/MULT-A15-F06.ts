import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F06',
  'Validation Trigger Timing',
  'validate-on blur keeps errors hidden until the field is left; revalidate-on change then updates them live.',
  [
    ['required', true],
    ['validate-on', 'blur'],
    ['revalidate-on', 'change'],
  ],
  {
    setup: (f) => {},
    actions: [
      [
        'Blur field',
        async (f) => {
          f.markAsTouched();
          await f.updateComplete;
          return { shown: !!f.shadowRoot?.querySelector('[part=error]') };
        },
      ],
    ],
  },
);
