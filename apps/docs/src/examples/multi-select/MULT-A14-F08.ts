import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F08',
  'Accessible tag removal',
  'Every chip remove button is labelled Remove plus the value name.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan', 'Brazil'];
    },
    actions: [
      [
        'Button labels',
        (f) =>
          [
            ...(f.shadowRoot?.querySelectorAll('[part~=chip-remove]') ?? []),
          ].map((b) => b.getAttribute('aria-label')),
      ],
    ],
  },
);
