import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A11-F03',
  'Incremental updates and animation',
  'Only the changed text is written; updates can be coalesced to one per frame.',
  {
    fields: [
      [
        ['mask', '999999'],
        ['coalesce', true],
      ],
    ],
    buttons: [
      [
        'Push 100 updates',
        async ([f]) => {
          for (let i = 0; i < 100; i++) f!.value = String(i);
          await new Promise(requestAnimationFrame);
          return `input=${f!.inputElement!.value}`;
        },
      ],
    ],
    check: {
      run: async ([f]) => {
        for (let i = 0; i < 100; i++) f!.value = String(i);
        await new Promise((r) => setTimeout(r, 50));
        return `input=${f!.inputElement!.value}`;
      },
      expect: 'input=99',
    },
  },
);
