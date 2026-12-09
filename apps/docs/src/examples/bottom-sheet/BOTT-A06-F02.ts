import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A06-F02',
  title: 'Awaitable sheet results',
  expected:
    'Await the sheet: choosing resolves with the value, dismissing resolves as cancelled.',
  outside: [
    [
      'Ask for a size',
      async (s, k) => {
        const result = await s.openForResult();
        k.log(JSON.stringify(result));
      },
    ],
  ],
  inside: [
    ['Small', (s) => s.completeWith('S')],
    ['Large', (s) => s.completeWith('L')],
    [
      'Stale session',
      (s, k) => k.log(`accepted: ${s.completeWith('X', s.sessionId - 1)}`),
    ],
  ],
});
