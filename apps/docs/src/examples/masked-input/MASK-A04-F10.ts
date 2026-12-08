import { maskedDemo, part, root } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A04-F10',
  'Error recovery and suggestions',
  'When two digits were swapped, a correction is offered and applied only if you press it.',
  {
    fields: [[['preset', 'card']]],
    readout: ([f]) => `value=${f!.value} ${part(f!, 'suggestion')}`,
    check: {
      type: '1411111111111111',
      run: async ([f]) => {
        f!.touched = true;
        f!.requestUpdate();
        await f!.updateComplete;
        root(f!)
          .querySelector<HTMLButtonElement>('[part~="suggestion"]')!
          .click();
        return f!.value;
      },
      expect: '4111 1111 1111 1111',
    },
  },
);
