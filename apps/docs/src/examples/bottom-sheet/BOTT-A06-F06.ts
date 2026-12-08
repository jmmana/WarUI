import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A06-F06',
  title: 'Session data and snapshots',
  expected:
    'Every opening gets a new session id and snapshots do not change with later edits.',
  outside: [
    ['Open record A', (s) => s.openForResult({ record: 'A', draft: '' })],
    ['Open record B', (s) => s.openForResult({ record: 'B', draft: '' })],
  ],
  inside: [
    [
      'Edit and snapshot',
      (s, k) => {
        const copy = s.snapshot();
        (s.sessionData as { draft: string }).draft += 'x';
        k.log(
          `snapshot ${JSON.stringify(copy)} live ${JSON.stringify(s.sessionData)}`,
        );
      },
    ],
  ],
});
