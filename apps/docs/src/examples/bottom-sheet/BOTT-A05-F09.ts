import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A05-F09',
  title: 'Scroll position persistence',
  expected:
    'Scroll, close and reopen: the offset for this key returns; the other key has its own.',
  props: { snapPoints: 'half:60%', scrollKey: 'bott-a05-f09-inbox' },
  body: (k) => k.rows(40),
  outside: [
    [
      'Switch key',
      (s, k) => {
        s.scrollKey = s.scrollKey.endsWith('inbox')
          ? 'bott-a05-f09-archive'
          : 'bott-a05-f09-inbox';
        k.log(s.scrollKey);
      },
    ],
  ],
});
