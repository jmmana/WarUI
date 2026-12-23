import {
  keyState,
  warMultiSelectExample,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F16',
  'Focus First Invalid and Error Summary',
  'On a failed submit the first invalid field of the form takes focus with its popup closed, or the element named by error-summary-id does.',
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
