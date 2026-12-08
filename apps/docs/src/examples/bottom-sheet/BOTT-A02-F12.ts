import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A02-F12',
  title: 'Disabled and conditional detents',
  expected:
    'Keys skip the disabled detent, direct requests explain why, and disabling the active one moves to a neighbor.',
  props: {
    snapPoints: [
      { id: 'low', size: 200 },
      { id: 'mid', size: 280, disabled: true },
      { id: 'high', size: 360 },
    ],
  },
  inside: [
    ['Request mid', (s, k) => k.log(JSON.stringify(s.snapTo('mid')))],
    [
      'Disable active',
      (s) => {
        s.snapPoints = [
          { id: 'low', size: 200, disabled: s.snapPoint === 'low' },
          { id: 'mid', size: 280 },
          { id: 'high', size: 360, disabled: s.snapPoint === 'high' },
        ];
      },
    ],
  ],
});
