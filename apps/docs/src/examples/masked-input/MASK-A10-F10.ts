import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A10-F10',
  'Portals and micro-frontends',
  'A copy of the element is registered under another prefix for a second application on the page.',
  {
    fields: [[['mask', '999']]],
    buttons: [
      [
        'Register app-masked-input',
        async (_, lib) =>
          `registered ${await lib.registerMaskedInputAs('app')}`,
      ],
    ],
    check: {
      run: async (_, lib) => await lib.registerMaskedInputAs('app'),
      expect: 'app-masked-input',
    },
  },
);
