import {
  keyState,
  warMultiSelectExample,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F16',
  'Focus First Invalid and Error Summary',
  'On a failed submit the invalid event closes the popup and focuses the combobox input.',
  [['required', true]],
  {
    setup: (f) => {},
    actions: [
      [
        'Report validity',
        async (f) => {
          f.reportValidity();
          await f.updateComplete;
          return {
            open: keyState(f).open,
            invalid: f.hasAttribute('data-invalid'),
          };
        },
      ],
    ],
  },
);
