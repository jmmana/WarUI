import { maskedDemo, root } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A07-F03',
  'Focus management',
  'Focus moves to the input from code, stays in the field after clearing and is always visibly ringed.',
  {
    fields: [
      [
        ['mask', '999'],
        ['clearable', true],
        ['default-value', '12'],
      ],
    ],
    buttons: [['Focus field', ([f]) => f!.focus()]],
    readout: ([f]) => `focused=${f!.matches(':focus-within')}`,
    check: {
      run: ([f]) => {
        root(f!)
          .querySelector<HTMLButtonElement>('[part~="action-clear"]')!
          .click();
        return `focused=${root(f!).activeElement?.localName}`;
      },
      expect: 'focused=input',
    },
  },
);
