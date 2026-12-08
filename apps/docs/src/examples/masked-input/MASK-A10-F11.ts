import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A10-F11',
  'Lazy loading and bundlers',
  'Load the element on demand with a dynamic import.',
  {
    fields: [[['mask', '999']]],
    buttons: [
      [
        'loadMaskedInput()',
        async (_, lib) => `loaded ${(await lib.loadMaskedInput()).name}`,
      ],
    ],
    check: {
      run: async (_, lib) => (await lib.loadMaskedInput()).name,
      expect: 'WarMaskedInput',
    },
  },
);
