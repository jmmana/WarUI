import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A11-F06',
  title:
    'Fault-tolerant handling of invalid snapPoints, extreme viewports & rapid toggles',
  expected:
    'Unsorted, duplicate and invalid detents are cleaned, and rapid toggling settles once.',
  props: {
    snapPoints: 'big:5000px,a:50%,again:50%,bad:oops,neg:-20,small:150px',
  },
  inside: [
    [
      'List detents',
      (s, k) => k.log(s.detents.map((d) => `${d.id}:${d.height}`).join(' ')),
    ],
  ],
  outside: [
    [
      'Toggle 10 times',
      async (s, k) => {
        for (let i = 0; i < 9; i++) void s.toggleSheet();
        await s.toggleSheet();
        k.log(`final state ${s.state}`);
      },
    ],
  ],
});
