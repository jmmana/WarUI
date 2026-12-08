import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A06-F05',
  title: 'Error and retry state',
  expected:
    'The first attempt fails and keeps your input; Retry sends it once more and clears the error.',
  body: (k) => {
    const input = k.field('Coupon', { value: 'SAVE10' });
    let attempts = 0;
    const send = () =>
      void k.sheet.run(async () => {
        k.log(`request ${++attempts}: ${input.querySelector('input')?.value}`);
        if (attempts === 1) throw new Error('The server did not answer.');
      });
    k.sheet.addEventListener('war-retry', send);
    return [input, k.button('Apply', send)];
  },
});
