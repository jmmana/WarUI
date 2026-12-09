import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A07-F01',
  'Role and accessible name',
  'The input is named by its label or aria-label and described by the format explanation.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['describe', true],
        ['helper-text', 'Six digits'],
      ],
    ],
    readout: ([f]) =>
      `${f!.inputElement?.getAttribute('aria-description')} described=${Boolean(f!.inputElement?.getAttribute('aria-describedby'))}`,
    check: { expect: /3 digits.*described=true/ },
  },
);
